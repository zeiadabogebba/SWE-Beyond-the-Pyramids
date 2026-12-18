const mongoose = require('mongoose');

const favouriteSchema = new mongoose.Schema(
  {
    userId:    { type: mongoose.Schema.Types.ObjectId, ref: 'User',    required: true },
    packageId: { type: mongoose.Schema.Types.ObjectId, ref: 'Package', required: true },
  },
  { timestamps: true }
);

favouriteSchema.index({ userId: 1, packageId: 1 }, { unique: true });

// Active packages a user saved, newest first.
favouriteSchema.statics.packagesOf = async function (userId) {
  const favourites = await this.find({ userId }).sort('-createdAt').populate('packageId');
  return favourites.map((f) => f.packageId).filter((p) => p && p.status !== 'inactive');
};

module.exports = mongoose.model('Favourite', favouriteSchema);
