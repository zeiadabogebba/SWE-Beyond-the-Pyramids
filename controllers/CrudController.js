const { AppError } = require('../utils/AppError');

// Create, update and delete for one model. Subclasses say which fields to accept and may add checks.
class CrudController {
  constructor(Model, noun) {
    if (new.target === CrudController) throw new TypeError('CrudController is abstract.');
    this.Model = Model;
    this.noun = noun;
    ['create', 'update', 'remove', 'uploadImage'].forEach((name) => { this[name] = this.#action(this[name]); });
  }

  // ---- what a subclass may override
  fields() {
    throw new Error(`${this.constructor.name} must implement fields().`);
  }

  async beforeSave() {}

  async afterUpdate() {}

  async beforeRemove() {}

  afterChange() {}

  // ---- actions
  async create(req, res) {
    const item = new this.Model(this.fields(req.body));
    await this.beforeSave(item);
    await item.save();
    this.afterChange();
    res.status(201).json({ status: 'success', data: { item } });
  }

  async update(req, res) {
    const item = await this.#find(req.params.id);
    const before = item.toObject();
    item.set(this.fields(req.body));
    await this.beforeSave(item);
    await item.save();
    await this.afterUpdate(item, before);
    this.afterChange();
    res.status(200).json({ status: 'success', data: { item } });
  }

  async remove(req, res) {
    const item = await this.#find(req.params.id);
    await this.beforeRemove(item);
    await item.deleteOne();
    this.afterChange();
    res.status(200).json({ status: 'success', data: null });
  }

  async uploadImage(req, res) {
    if (!req.file) throw new AppError('Please upload an image file.', 400);
    const item = await this.#find(req.params.id);
    item.image = req.file.path;
    await item.save();
    res.status(200).json({ status: 'success', data: { item } });
  }

  async #find(id) {
    const item = await this.Model.findById(id);
    if (!item) throw new AppError(`${this.noun} not found.`, 404);
    return item;
  }

  // Keeps "this" and sends errors to the error handler.
  #action(method) {
    return async (req, res, next) => {
      try {
        await method.call(this, req, res);
      } catch (err) {
        next(err);
      }
    };
  }
}

module.exports = CrudController;
