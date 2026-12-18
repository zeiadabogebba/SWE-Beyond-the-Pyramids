const idOf = (value) => (value ? String(value) : '');

// Turns the flat list of menu items into nested menus.
class MenuTree {
  #items;

  constructor(items) {
    this.#items = [...items].sort((a, b) => a.order - b.order);
  }

  // The nested items of one menu that this role may see. canOpen(url) leaves out pages the visitor may not open.
  build(menu, role, canOpen = () => true) {
    return this.#childrenOf('', (item) => item.menu === menu && item.status === 'active' && item.roles.includes(role) && canOpen(item.url));
  }

  // Every id below this item, however deep.
  descendantsOf(id) {
    return this.#items
      .filter((item) => idOf(item.parent) === idOf(id))
      .flatMap((item) => [idOf(item._id), ...this.descendantsOf(item._id)]);
  }

  // The names from the top of the menu down to this item.
  pathOf(item) {
    const parent = this.#items.find((x) => idOf(x._id) === idOf(item.parent));
    return parent ? [...this.pathOf(parent), item.name] : [item.name];
  }

  // Moving an item under itself or its own children would make an endless loop.
  canMove(id, parentId) {
    return !parentId || (idOf(id) !== idOf(parentId) && !this.descendantsOf(id).includes(idOf(parentId)));
  }

  #childrenOf(parentId, isVisible) {
    return this.#items
      .filter((item) => idOf(item.parent) === parentId && isVisible(item))
      .map(({ _id, name, url, icon }) => ({ name, url, icon, children: this.#childrenOf(idOf(_id), isVisible) }))
      .filter((item) => item.url || item.children.length);
  }
}

module.exports = MenuTree;
