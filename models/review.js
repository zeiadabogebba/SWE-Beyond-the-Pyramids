const mongoose = require('mongoose');
require('./Package');
require('./Service');

const reviewSchema = new mongoose.Schema(
  {
    // What is reviewed: a package, or a hotel or activity when itemModel is 'Service'.
    packageId: {
      type: mongoose.Schema.Types.ObjectId,
      refPath: 'itemModel',
      required: [true, 'Choose what to review'],
    },
    itemModel: { type: String, enum: ['Package', 'Service'], default: 'Package' },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User is required'],
    },
    email:  { type: String, default: '' },
    rating: {
      type: Number,
      required: [true, 'Rating is required'],
      min: [1, 'Rating must be at least 1'],
      max: [5, 'Rating cannot exceed 5'],
    },
    title: {
      type: String,
      required: [true, 'Review title is required'],
      maxlength: [100, 'Title cannot exceed 100 characters'],
      trim: true,
    },
    text: {
      type: String,
      required: [true, 'Review text is required'],
      maxlength: [2000, 'Review cannot exceed 2000 characters'],
      minlength: [10, 'Review must be at least 10 characters'],
    },
    photos:      [{ type: String }],
    photosCount: { type: Number, default: 0 },
    date:        { type: Date, default: Date.now },
    hidden:       { type: Boolean, default: false },
    adminReply:   { type: String, default: '', maxlength: [1000, 'A reply can be at most 1000 characters'] },
    adminReplyAt: { type: Date, default: null },
  },
  { timestamps: true }
);

reviewSchema.index({ packageId: 1, userId: 1 }, { unique: true });

// Keeps the rating and review count of the package, hotel or activity up to date.
reviewSchema.statics.calcAverageRating = async function ({ packageId, itemModel }) {
  const [stats] = await this.aggregate([
    { $match: { packageId: packageId._id || packageId, hidden: { $ne: true } } },
    { $group: { _id: '$packageId', rating: { $avg: '$rating' }, reviewCount: { $sum: 1 } } },
  ]);
  const { rating, reviewCount } = stats || { rating: 0, reviewCount: 0 };
  await mongoose.model(itemModel).findByIdAndUpdate(packageId._id || packageId, { rating: Math.round(rating * 10) / 10, reviewCount });
};

reviewSchema.post('save', (review) => review.constructor.calcAverageRating(review));
reviewSchema.post('findOneAndDelete', (review) => review && review.constructor.calcAverageRating(review));

module.exports = mongoose.model('Review', reviewSchema);
