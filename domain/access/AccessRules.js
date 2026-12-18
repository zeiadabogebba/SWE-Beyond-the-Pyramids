const pages = require('../../data/pages');

// Decides who may open which page.
class AccessRules {
  #roles;

  // records: [{ path, roles }] saved by an admin
  constructor(records) {
    this.#roles = new Map(records.map((r) => [r.path, r.roles]));
  }

  rolesFor(page) {
    return this.#roles.get(page.path) || page.choices;
  }

  // Pages that are not in the list, or never open to this role, are left to the routes.
  allows(role, url) {
    const path = String(url).split(/[?#]/)[0].toLowerCase();
    const page = pages.find((p) => path === p.path || path.startsWith(p.path + '/'));
    return !page || !page.choices.includes(role) || this.rolesFor(page).includes(role);
  }
}

module.exports = AccessRules;
