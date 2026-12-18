// JavaScript has no interfaces, so this class does their job: a list of methods that an object must have.
class Interface {
  #name;
  #methods;

  constructor(name, ...methods) {
    this.#name = name;
    this.#methods = methods;
  }

  isImplementedBy(object) {
    return !!object && this.#methods.every((method) => typeof object[method] === 'function');
  }

  // Returns the object, or throws when a method is missing.
  require(object) {
    if (this.isImplementedBy(object)) return object;
    const missing = this.#methods.filter((method) => !object || typeof object[method] !== 'function');
    throw new TypeError(`${this.#name} needs ${missing.join('(), ')}().`);
  }
}

module.exports = Interface;
