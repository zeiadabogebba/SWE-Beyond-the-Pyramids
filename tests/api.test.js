// System tests: real HTTP requests go through the whole Express app (security, routes,
// login checks, validation, error handler). The database is never reached: every request
// here is answered before a query, or the one query it needs (finding the user) is replaced.
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret';

const { test, describe, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const app = require('../app');
const User = require('../models/User');
const LoginSession = require('../domain/auth/LoginSession');
const accessRules = require('../domain/access');
const AccessRules = require('../domain/access/AccessRules');
const menuService = require('../domain/menu/MenuService');
const MenuTree = require('../domain/menu/MenuTree');

let server;
let baseUrl;
const realFindById = User.findById;

const send = async (method, path, { body, token } = {}) => {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(baseUrl + path, { method, headers, body: body && JSON.stringify(body) });
  const text = await res.text();
  return { status: res.status, body: text ? JSON.parse(text) : null };
};

// A logged-in user of the given role, found without the database.
const loginAs = (role) => {
  const user = { _id: '64b000000000000000000001', email: `${role}@example.com`, role, status: 'active', changedPasswordAfter: () => false };
  User.findById = async () => user;
  const claims = LoginSession.start(user);
  const res = { cookie: () => {} };
  return claims.saveTo(res);
};

before(async () => {
  // Page access as it is before an admin changes anything, without reading it from the database.
  accessRules.get = async () => new AccessRules([]);
  menuService.get = async () => new MenuTree([]);
  server = app.listen(0);
  await new Promise((done) => server.once('listening', done));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(() => server.close());

beforeEach(() => { User.findById = realFindById; });

describe('Routing and errors', () => {
  test('an unknown API address answers 404 in JSON', async () => {
    const res = await send('GET', '/api/nothing-here');
    assert.equal(res.status, 404);
    assert.equal(res.body.status, 'fail');
  });
});

describe('Authentication', () => {
  test('a visitor cannot add a package', async () => {
    const res = await send('POST', '/api/packages', { body: { name: 'Test' } });
    assert.equal(res.status, 401);
    assert.match(res.body.message, /not logged in/);
  });

  test('a forged token is refused', async () => {
    const token = jwt.sign({ id: 'x', role: 'Admin' }, 'not-our-secret');
    const res = await send('GET', '/api/admin/stats', { token });
    assert.equal(res.status, 401);
  });

  test('a login unused for longer than the idle limit has ended', async () => {
    const old = Math.floor(Date.now() / 1000) - LoginSession.idleSeconds - 60;
    const token = jwt.sign({ id: 'x', role: 'Tourist', iat: old, exp: old + 7 * 86400 }, process.env.JWT_SECRET);
    const res = await send('GET', '/api/bookings', { token });
    assert.equal(res.status, 401);
    assert.match(res.body.message, /session has ended/);
  });

  test('a suspended account is refused', async () => {
    const token = loginAs('Tourist');
    const user = await User.findById();
    user.status = 'suspended';
    const res = await send('GET', '/api/auth/session', { token });
    assert.equal(res.status, 204); // optional login: the page still opens, as a visitor
    const me = await send('GET', '/api/auth/me', { token });
    assert.equal(me.status, 403);
  });
});

describe('User roles (authorization)', () => {
  test('a tourist cannot open the admin statistics', async () => {
    const res = await send('GET', '/api/admin/stats', { token: loginAs('Tourist') });
    assert.equal(res.status, 403);
  });

  test('a tourist cannot delete a user', async () => {
    const res = await send('DELETE', '/api/users/64b000000000000000000009', { token: loginAs('Tourist') });
    assert.equal(res.status, 403);
  });

  test('an admin gets past the role check to the form rules', async () => {
    const res = await send('PUT', '/api/packages/64b000000000000000000002', { token: loginAs('Admin'), body: { name: 'X' } });
    assert.equal(res.status, 400); // refused by validation, not by the role check
    assert.match(res.body.message, /Package name must be 3 to 120 characters/);
  });
});

describe('Validation on the server', () => {
  test('registration with a weak password is refused', async () => {
    const res = await send('POST', '/api/auth/register', { body: { name: 'Mona', email: 'mona@example.com', password: 'abc' } });
    assert.equal(res.status, 400);
    assert.match(res.body.message, /Password must be at least 6 characters/);
  });

  test('login with a database operator instead of an e-mail is refused', async () => {
    const res = await send('POST', '/api/auth/login', { body: { email: { $gt: '' }, password: 'x' } });
    assert.equal(res.status, 400);
  });

  test('a contact message that is too short is refused', async () => {
    const res = await send('POST', '/api/contact', { body: { email: 'a@b.com', subject: 'Hello', message: 'short' } });
    assert.equal(res.status, 400);
    assert.match(res.body.message, /Message must be 10 to 5000 characters/);
  });

  test('a review needs a rating from 1 to 5', async () => {
    const body = { packageId: '64b000000000000000000002', rating: 9, title: 'Great', text: 'A very good day out.' };
    const res = await send('POST', '/api/reviews', { token: loginAs('Tourist'), body });
    assert.equal(res.status, 400);
    assert.match(res.body.message, /Rating must be between 1 and 5/);
  });

  test('the weather service needs a city', async () => {
    const res = await send('GET', '/api/external/weather');
    assert.equal(res.status, 400);
  });
});
