const mongoose = require('mongoose');

// A hotel or an activity. It can be booked on its own or added to a custom trip.
const serviceSchema = new mongoose.Schema(
  {
    type:        { type: String, enum: ['hotel', 'activity'], required: [true, 'Type is required'] },
    name:        { type: String, required: [true, 'Name is required'], trim: true },
    city:        { type: String, required: [true, 'Destination is required'] },
    description: { type: String, default: '' },
    image:       { type: String, default: '' },
    // Per person: per night for hotels, per visit for activities.
    price:       { type: Number, required: [true, 'Price is required'], min: [1, 'Price must be a positive number'] },
    stars:       { type: Number, min: 1, max: 5, default: null },
    duration:    { type: Number, min: 0, default: null },
    rating:      { type: Number, min: 0, max: 5, default: 0 },
    reviewCount: { type: Number, default: 0 },
    status:      { type: String, enum: ['active', 'inactive'], default: 'active' },
  },
  { timestamps: true }
);

serviceSchema.index({ city: 1 });

module.exports = mongoose.model('Service', serviceSchema);
