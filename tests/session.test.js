process.env.JWT_SECRET = 'test secret';

const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const LoginSession = require('../domain/auth/LoginSession');
const AccessRules = require('../domain/access/AccessRules');
const MenuTree = require('../domain/menu/MenuTree');

const response = () => ({ cookie(name, value) { this.value = value; } });
const seconds = () => Math.floor(Date.now() / 1000);
const tokenUsed = (secondsAgo, exp = seconds() + 9999) => jwt.sign({ id: 'u1', iat: seconds() - secondsAgo, exp }, process.env.JWT_SECRET);

describe('Login session', () => {
  test('remembers the user', () => {
    const res = response();
    LoginSession.start({ _id: 'u1', email: 'mona@example.com', role: 'Tourist' }).saveTo(res);
    assert.equal(LoginSession.fromToken(res.value).userId, 'u1');
  });

  test('ends after too long without activity', () => {
    assert.throws(() => LoginSession.fromToken(tokenUsed(LoginSession.idleSeconds + 60)), { name: 'TokenExpiredError' });
    assert.doesNotThrow(() => LoginSession.fromToken(tokenUsed(LoginSession.idleSeconds - 60)));
  });

  test('activity renews it, but not past its end date', () => {
    const exp = seconds() + 5000;
    const session = LoginSession.fromToken(tokenUsed(600, exp));
    assert.equal(session.needsRenewal, true);

    const res = response();
    session.saveTo(res);
    assert.equal(LoginSession.fromToken(res.value).needsRenewal, false);
    assert.equal(jwt.decode(res.value).exp, exp);
  });

  test('refuses a forged token', () => {
    assert.throws(() => LoginSession.fromToken(jwt.sign({ id: 'u1' }, 'another secret')), { name: 'JsonWebTokenError' });
  });
});

describe('Page access', () => {
  const rules = new AccessRules([{ path: '/search', roles: ['Admin'] }, { path: '/destinations', roles: ['Tourist', 'Admin'] }]);

  test('follows the choices of the admin', () => {
    assert.equal(rules.allows('Admin', '/search'), true);
    assert.equal(rules.allows('Tourist', '/search?q=temple'), false);
    assert.equal(rules.allows('Guest', '/Destinations/luxor'), false);
    assert.equal(rules.allows('Tourist', '/destinations/luxor'), true);
  });

  test('is open when the admin has not changed it', () => {
    ['/', '/faq', '/packages/day', '/login'].forEach((url) => assert.equal(rules.allows('Guest', url), true, url));
  });

  test('does not mix up pages with similar addresses', () => assert.equal(rules.allows('Guest', '/searching'), true));

  test('closed pages leave the menu', () => {
    const item = (name, url) => ({ _id: name, name, url, parent: null, menu: 'top', roles: ['Tourist'], order: 0, status: 'active' });
    const tree = new MenuTree([item('Home', '/'), item('Search', '/search')]);
    const shown = tree.build('top', 'Tourist', (url) => rules.allows('Tourist', url));
    assert.deepEqual(shown.map((i) => i.name), ['Home']);
  });
});
