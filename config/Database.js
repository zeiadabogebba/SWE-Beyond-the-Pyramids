const mongoose = require('mongoose');

// Singleton pattern: the whole app shares one database connection.
class Database {
  static #instance = null;
  #connection = null;

  constructor() {
    if (Database.#instance) throw new Error('Use Database.getInstance() instead of new Database().');
    Database.#instance = this;
  }

  static getInstance() {
    return Database.#instance || new Database();
  }

  connect(url) {
    if (!this.#connection) {
      this.#connection = mongoose.connect(url).catch((err) => {
        this.#connection = null; // let the next call try again
        throw err;
      });
    }
    return this.#connection;
  }
}

module.exports = Database;
