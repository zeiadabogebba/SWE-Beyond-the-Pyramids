// Keeps a value that every page needs in memory, and loads it again after a minute or when cleared.
class Cached {
  #load;
  #value = null;
  #expires = 0;

  constructor(load, ms = 60 * 1000) {
    this.#load = load;
    this.ms = ms;
  }

  async get() {
    if (!this.#value || Date.now() > this.#expires) {
      this.#value = await this.#load();
      this.#expires = Date.now() + this.ms;
    }
    return this.#value;
  }

  clear() {
    this.#value = null;
  }
}

module.exports = Cached;
