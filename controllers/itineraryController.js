const Itinerary = require('../models/Itinerary');
const TripPlanner = require('../domain/trip/TripPlanner');
const { AppError } = require('../utils/AppError');
const { catchAsync } = require('../utils/catchAsync');

const planFrom = async (body) => {
  const plan = (await TripPlanner.load()).clean(body);
  if (!plan.destinations.length) throw new AppError('Choose at least one destination before saving.', 400);
  return plan;
};

const createItinerary = catchAsync(async (req, res, next) => {
  if (await Itinerary.countDocuments({ userId: req.user._id }) >= 20) {
    return next(new AppError('You can keep up to 20 saved plans. Please delete one first.', 400));
  }
  const itinerary = await Itinerary.create({ ...(await planFrom(req.body)), userId: req.user._id });
  res.status(201).json({ status: 'success', data: { itinerary } });
});

const updateItinerary = catchAsync(async (req, res, next) => {
  const itinerary = await Itinerary.findOne({ _id: req.params.id, userId: req.user._id });
  if (!itinerary) return next(new AppError('Saved plan not found.', 404));
  itinerary.set(await planFrom(req.body));
  await itinerary.save();
  res.status(200).json({ status: 'success', data: { itinerary } });
});

const deleteItinerary = catchAsync(async (req, res, next) => {
  const itinerary = await Itinerary.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
  if (!itinerary) return next(new AppError('Saved plan not found.', 404));
  res.status(200).json({ status: 'success', data: null });
});

module.exports = { createItinerary, updateItinerary, deleteItinerary };
