const MenuItem = require('../../models/MenuItem');
const Cached = require('../../utils/Cached');
const MenuTree = require('./MenuTree');

module.exports = new Cached(async () => new MenuTree(await MenuItem.find().lean()));
