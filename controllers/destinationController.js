const Destination = require('../models/Destination');
const Package = require('../models/Package');
const Service = require('../models/Service');
const { AppError } = require('../utils/AppError');
const CrudController = require('./CrudController');

const list = (value) => (Array.isArray(value) ? value : []);

class DestinationController extends CrudController {
  constructor() {
    super(Destination, 'Destination');
  }

  fields(body) {
    const guide = body.guide || {};
    return {
      name: body.name,
      description: body.description,
      tripPrice: Number(body.tripPrice) || 0,
      status: body.status,
      guide: { tagline: guide.tagline, lead: guide.lead, facts: list(guide.facts), pages: list(guide.pages) },
    };
  }

  // Packages, hotels and activities point here by name.
  async afterUpdate(destination, before) {
    if (destination.name === before.name) return;
    await Package.updateMany({ city: before.name }, { city: destination.name });
    await Service.updateMany({ city: before.name }, { city: destination.name });
  }

  async beforeRemove({ name }) {
    const used = await Package.countDocuments({ city: name }) + await Service.countDocuments({ city: name });
    if (used) throw new AppError(`${name} still has ${used} package(s), hotel(s) or activities. Remove them first, or set it to inactive.`, 400);
  }
}

module.exports = new DestinationController();
