const menuService = require('../domain/menu/MenuService');
const accessRules = require('../domain/access');
const { roleOf } = require('./access');

// Gives every page menuFor('top' | 'side' | 'admin'): the items the current visitor may see.
const loadMenu = async (req, res, next) => {
  try {
    const [tree, rules] = await Promise.all([menuService.get(), accessRules.get()]);
    const role = roleOf(req);
    res.locals.menuFor = (menu) => tree.build(menu, role, (url) => rules.allows(role, url));
    next();
  } catch (err) {
    next(err);
  }
};

module.exports = { loadMenu };
