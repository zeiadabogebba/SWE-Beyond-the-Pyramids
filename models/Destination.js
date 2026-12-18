const mongoose = require('mongoose');

// A place we sell trips to. Packages, hotels and activities point to it by name (their `city` field).
const destinationSchema = new mongoose.Schema(
  {
    name:        { type: String, required: [true, 'Destination name is required'], trim: true, unique: true },
    slug:        { type: String, unique: true },
    description: { type: String, default: '' },
    image:       { type: String, default: '' },
    // Price per traveller for adding this place to a custom trip.
    tripPrice:   { type: Number, default: 0, min: [0, 'Price cannot be negative'] },
    status:      { type: String, enum: ['active', 'inactive'], default: 'active' },
    guide: {
      tagline: { type: String, default: '' },
      lead:    { type: String, default: '' },
      facts:   [{ _id: false, label: String, value: String }],
      pages:   [{ _id: false, icon: String, title: String, lead: String, items: [{ _id: false, h: String, p: String }] }],
    },
  },
  { timestamps: true }
);

destinationSchema.pre('validate', function (next) {
  if (!this.slug) {
    const slug = String(this.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    this.slug = slug || String(this._id);
  }
  next();
});

// Overview + topic pages + Egypt essentials + our packages.
destinationSchema.methods.guideCard = function () {
  return { slug: this.slug, name: this.name, cover: this.image, pageCount: this.guide.pages.length + 3 };
};

// Destinations that have a travel guide.
destinationSchema.statics.withGuides = function () {
  return this.find({ status: 'active', 'guide.pages.0': { $exists: true } }).sort('createdAt');
};

module.exports = mongoose.model('Destination', destinationSchema);
