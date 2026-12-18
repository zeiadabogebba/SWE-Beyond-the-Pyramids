const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const MenuTree = require('../domain/menu/MenuTree');
const MenuItem = require('../models/MenuItem');

const all = ['Guest', 'Tourist', 'Admin'];
const item = (_id, parent, changes) => ({ _id, name: _id, parent, menu: 'top', url: '/' + _id, icon: '', roles: all, order: 0, status: 'active', ...changes });
const names = (items) => items.map((i) => i.name);

const tree = new MenuTree([
  item('home', null, { order: 2 }),
  item('tours', null, { order: 1, url: '' }),
  item('day', 'tours'),
  item('cairo', 'day'),
  item('panel', null, { order: 3, roles: ['Admin'] }),
  item('old', null, { status: 'inactive' }),
  item('empty', null, { url: '' }),
  item('faq', null, { menu: 'side' }),
]);

describe('Dynamic menu', () => {
  test('nests items under their parent, to any depth', () => {
    const tours = tree.build('top', 'Guest')[0];
    assert.equal(tours.name, 'tours');
    assert.deepEqual(names(tours.children), ['day']);
    assert.deepEqual(names(tours.children[0].children), ['cairo']);
  });

  test('follows the chosen order and shows only its own menu', () => {
    assert.deepEqual(names(tree.build('top', 'Guest')), ['tours', 'home']);
    assert.deepEqual(names(tree.build('side', 'Guest')), ['faq']);
  });

  test('shows items only to their roles', () => {
    assert.ok(names(tree.build('top', 'Admin')).includes('panel'));
    assert.ok(!names(tree.build('top', 'Tourist')).includes('panel'));
  });

  test('hides inactive items and headings with nothing under them', () => {
    const shown = names(tree.build('top', 'Admin'));
    assert.ok(!shown.includes('old') && !shown.includes('empty'));
  });

  test('an item cannot be moved under itself or its children', () => {
    assert.equal(tree.canMove('tours', 'tours'), false);
    assert.equal(tree.canMove('tours', 'cairo'), false);
    assert.equal(tree.canMove('cairo', 'home'), true);
    assert.equal(tree.canMove('cairo', null), true);
  });

  test('shows the full path of an item', () => {
    assert.deepEqual(tree.pathOf(item('cairo', 'day')), ['tours', 'day', 'cairo']);
  });

  test('links may only point to pages of this site', () => {
    const problem = (url) => new MenuItem({ name: 'x', menu: 'top', url }).validateSync();
    assert.equal(problem('/faq'), undefined);
    assert.equal(problem(''), undefined);
    ['javascript:alert(1)', '//evil.com', '/\\evil.com', 'https://evil.com'].forEach((url) => assert.ok(problem(url), url));
  });
});
