const mongoose = require('mongoose');

const ref = (model) => ({ type: mongoose.Schema.Types.ObjectId, ref: model });

// A trip plan saved from the custom trip wizard. It only becomes a booking when the user books it.
const itinerarySchema = new mongoose.Schema(
  {
    userId:          { ...ref('User'), required: true },
    title:           { type: String, required: true, maxlength: 80 },
    destinations:    [ref('Destination')],
    startDate:       { type: String, default: '' },
    endDate:         { type: String, default: '' },
    travelers:       { type: Number, default: 1, min: 1, max: 15 },
    days:            [{ _id: false, destinationId: ref('Destination'), activities: [ref('Service')], notes: String }],
    stays:           [{ _id: false, destinationId: ref('Destination'), hotelId: ref('Service'), room: String }],
    specialRequests: { type: String, default: '' },
  },
  { timestamps: true }
);

itinerarySchema.index({ userId: 1 });

module.exports = mongoose.model('Itinerary', itinerarySchema);
