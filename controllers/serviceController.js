const Service = require('../models/Service');
const Destination = require('../models/Destination');
const { AppError } = require('../utils/AppError');
const CrudController = require('./CrudController');

class ServiceController extends CrudController {
  constructor() {
    super(Service, 'Service');
  }

  fields(body) {
    return {
      type: body.type,
      name: body.name,
      city: body.city,
      description: body.description,
      price: body.price,
      stars: body.type === 'hotel' ? body.stars || null : null,
      duration: body.type === 'activity' ? body.duration || null : null,
      status: body.status,
    };
  }

  async beforeSave(service) {
    if (!await Destination.exists({ name: String(service.city) })) throw new AppError('Please choose a destination.', 400);
  }
}

module.exports = new ServiceController();
