const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    bookingNumber: {
      type: String,
      unique: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User is required'],
    },
    userEmail: {
      type: String,
      required: [true, 'User email is required'],
    },
    packageId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Package',
    },
    serviceId:   { type: mongoose.Schema.Types.ObjectId, ref: 'Service' },
    itineraryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Itinerary' },
    // The day-by-day plan of a custom trip as it was when booked.
    tripPlan: [{ _id: false, date: String, place: String, hotel: String, activities: [String], notes: String }],
    packageName: {
      type: String,
      required: [true, 'Package name is required'],
    },
    packageType: {
      type: String,
      enum: ['day', 'week', 'single', 'custom', 'hotel', 'activity'],
      default: 'day',
    },
    date: {
      type: String,
      default: '',
    },
    startDate: { type: Date },
    endDate:   { type: Date },
    travelers: {
      type: Number,
      required: [true, 'Number of travelers is required'],
      min: [1, 'At least 1 traveler is required'],
      max: [15, 'Maximum 15 travelers allowed'],
    },
    tier: {
      type: String,
      enum: ['standard', 'deluxe', 'full', 'Architect Custom', ''],
      default: 'standard',
    },
    totalPrice: {
      type: Number,
      required: [true, 'Total price is required'],
    },
    basePrice: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ['draft', 'confirmed', 'cancelled', 'checked-in', 'checked-out'],
      default: 'draft',
    },
    paymentStatus: {
      type: String,
      enum: ['verifying', 'half paid', 'verifying payment 2', 'fully paid'],
      default: 'verifying',
    },
    paymentMethod:      { type: String, enum: ['instapay', 'vodafone-cash', ''], default: '' },
    paymentPlan:        { type: String, enum: ['deposit', 'full', ''], default: '' },
    depositPercent:     { type: Number, default: null },
    paymentScreenshot:  { type: String, default: '' },
    paymentScreenshot2: { type: String, default: '' },
    promoCode:          { type: String, default: '' },
    promoDiscount:      { type: Number, default: null },
    isCustom: {
      type: Boolean,
      default: false,
    },
    location: {
      type: String,
      default: '',
    },
    travellerDetails: [
      {
        name:           { type: String },
        phone:          { type: String },
        gender:         { type: String, enum: ['male', 'female'] },
        idNumber:       { type: String },
        idPhoto:        { type: String },
        emergencyName:  { type: String },
        emergencyPhone: { type: String },
        knownDisease:   { type: String, default: '' },
      },
    ],
    specialRequests: {
      type: String,
      default: '',
    },
    cancellationReason: {
      type: String,
      default: '',
    },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

// The behaviour of a booking. loadClass() adds these members to the schema.
class BookingMethods {
  get depositAmount() {
    return Math.round((this.totalPrice || 0) * (this.depositPercent || 0) / 100);
  }

  // Money actually received: the deposit once "half paid", everything once "fully paid".
  get collectedAmount() {
    if (this.status === 'cancelled' || this.status === 'draft') return 0;
    if (this.paymentStatus === 'fully paid') return this.totalPrice || 0;
    if (this.paymentStatus === 'half paid' || this.paymentStatus === 'verifying payment 2') return this.depositAmount;
    return 0;
  }

  // What travellers and admins see: before, on or after the day of travel.
  get computedStatus() {
    if (this.status === 'cancelled' || !this.date || String(this.date).includes(' to ')) return this.status;
    const today = new Date().setHours(0, 0, 0, 0);
    const start = new Date(this.date).setHours(0, 0, 0, 0);
    if (isNaN(start)) return this.status;
    if (today < start) return 'confirmed';
    return today === start ? 'checked-in' : 'checked-out';
  }

  isOwnedBy(user) {
    const owner = this.userId && (this.userId._id || this.userId);
    return !!owner && String(owner) === String(user._id);
  }

  canBeSeenBy(user) {
    return this.isOwnedBy(user) || user.role === 'Admin';
  }

  static async totalRevenue() {
    const bookings = await this.find({ status: { $nin: ['draft', 'cancelled'] } })
      .select('status paymentStatus totalPrice depositPercent');
    return bookings.reduce((sum, b) => sum + b.collectedAmount, 0);
  }

  // Ids of the packages, hotels and activities a user may review: booked, not cancelled, and at least the deposit confirmed.
  static async canReview(userId) {
    const paid = { userId, status: { $nin: ['draft', 'cancelled'] }, paymentStatus: { $ne: 'verifying' } };
    const ids = await Promise.all([this.distinct('packageId', paid), this.distinct('serviceId', paid)]);
    return ids.flat().filter(Boolean).map(String);
  }
}

bookingSchema.loadClass(BookingMethods);

bookingSchema.pre('save', async function (next) {
  if (!this.bookingNumber) {
    const year   = new Date().getFullYear();
    const random = Math.floor(10000 + Math.random() * 90000);
    this.bookingNumber = `EG-${year}-${random}`;
  }
  next();
});

bookingSchema.index({ userId: 1 });
bookingSchema.index({ status: 1 });
bookingSchema.index({ bookingNumber: 1 });

module.exports = mongoose.model('Booking', bookingSchema);
