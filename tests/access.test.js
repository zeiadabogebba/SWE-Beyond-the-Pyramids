const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const { authorize } = require('../middleware/auth');
const { validateRegister } = require('../middleware/validate');
const CrudController = require('../controllers/CrudController');
const { safeRedirect } = require('../utils/redirect');
const { isIsoDay, nightsBetween, addDays } = require('../utils/dates');

const errorFrom = (middleware, req) => {
  let error;
  middleware(req, {}, (err) => { error = err; });
  return error;
};

describe('User roles', () => {
  const adminOnly = authorize('Admin');

  test('let the right role in', () => assert.equal(errorFrom(adminOnly, { user: { role: 'Admin' } }), undefined));
  test('keep other roles out', () => assert.equal(errorFrom(adminOnly, { user: { role: 'Tourist' } }).statusCode, 403));
  test('ask visitors to log in', () => assert.equal(errorFrom(adminOnly, {}).statusCode, 401));
});

describe('Registration rules', () => {
  const register = async (body) => {
    const req = { body };
    let error;
    for (const step of validateRegister) await new Promise((done) => { step(req, {}, (err) => { error = err; done(); }); });
    return error;
  };
  const valid = { name: 'Mona', email: 'mona@example.com', password: 'Secret1!' };

  test('accept valid details', async () => assert.equal(await register(valid), undefined));
  test('refuse a bad e-mail', async () => assert.match((await register({ ...valid, email: 'mona' })).message, /email/));
  test('refuse a weak password', async () => assert.match((await register({ ...valid, password: 'secret' })).message, /number.*special/));
  test('refuse anyone under 18', async () => {
    const dob = new Date(Date.now() - 17 * 365 * 864e5).toISOString().slice(0, 10);
    assert.match((await register({ ...valid, dob })).message, /18/);
  });
});

describe('CRUD controller', () => {
  class Notes extends CrudController {
    constructor() { super({ findById: async () => null }, 'Note'); }
  }

  test('answers 404 for a missing item', async () => {
    let error;
    await new Notes().update({ params: { id: '1' }, body: {} }, {}, (err) => { error = err; });
    assert.equal(error.statusCode, 404);
    assert.equal(error.message, 'Note not found.');
  });
});

describe('Helpers', () => {
  test('redirects stay on this site', () => {
    assert.equal(safeRedirect('/my-bookings'), '/my-bookings');
    ['https://evil.com', '//evil.com'].forEach((url) => assert.ok(!safeRedirect(url), url));
  });

  test('dates', () => {
    assert.equal(isIsoDay('2026-12-09'), true);
    assert.equal(isIsoDay('09/12/2026'), false);
    assert.equal(nightsBetween('2026-12-30', '2027-01-02'), 3);
    assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  });
});
