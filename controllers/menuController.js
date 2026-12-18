const MenuItem = require('../models/MenuItem');
const PageAccess = require('../models/PageAccess');
const pages = require('../data/pages');
const accessRules = require('../domain/access');
const menuService = require('../domain/menu/MenuService');
const MenuTree = require('../domain/menu/MenuTree');
const { AppError } = require('../utils/AppError');
const { catchAsync } = require('../utils/catchAsync');
const CrudController = require('./CrudController');

class MenuController extends CrudController {
  constructor() {
    super(MenuItem, 'Menu item');
  }

  fields(body) {
    return {
      name: body.name,
      menu: body.menu,
      parent: body.parent || null,
      url: body.url,
      icon: body.icon,
      roles: [].concat(body.roles || []),
      order: Number(body.order) || 0,
      status: body.status,
    };
  }

  async beforeSave(item) {
    if (!item.roles.length) throw new AppError('Choose at least one kind of visitor who can see this item.', 400);
    const items = await MenuItem.find().lean();
    if (!new MenuTree(items).canMove(item._id, item.parent)) throw new AppError('An item cannot be placed under itself.', 400);

    const parent = items.find((x) => String(x._id) === String(item.parent));
    if (item.parent && (!parent || parent.menu !== item.menu)) throw new AppError('The parent must be in the same menu.', 400);
    if (items.some((x) => String(x.parent) === String(item._id) && x.menu !== item.menu)) {
      throw new AppError('This item has other items under it, so it cannot change menu.', 400);
    }
  }

  async beforeRemove(item) {
    if (await MenuItem.exists({ parent: item._id })) throw new AppError(`${item.name} has other items under it. Move or delete those first.`, 400);
  }

  afterChange() {
    menuService.clear();
  }

  getAdminPage = catchAsync(async (req, res) => {
    const [items, rules] = await Promise.all([MenuItem.find().sort('menu order').lean(), accessRules.get()]);
    const tree = new MenuTree(items);
    res.render('adminMenu', {
      user: req.user,
      items,
      pathOf: (item) => tree.pathOf(item).join(' › '),
      access: pages.map((page) => ({ ...page, roles: rules.rolesFor(page) })),
    });
  });

  // body.access: { '/search': ['Guest', 'Tourist'], ... }
  saveAccess = catchAsync(async (req, res) => {
    const wanted = req.body.access || {};
    const changed = pages.filter((page) => Array.isArray(wanted[page.path]));
    if (!changed.length) throw new AppError('Nothing to save.', 400);

    await Promise.all(changed.map(({ path, choices }) => (
      PageAccess.updateOne({ path }, { roles: choices.filter((role) => wanted[path].includes(role)) }, { upsert: true })
    )));
    accessRules.clear();
    res.status(200).json({ status: 'success', data: null });
  });
}

module.exports = new MenuController();
