// Fills an empty database with destinations, hotels, activities, room types, an admin account and a demo traveller. Safe to run more than once.
// Usage: node scripts/seedInitial.js   (account emails and passwords come from ADMIN_* and DEMO_* in .env)
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const TripOption = require('../models/TripOption');
const Destination = require('../models/Destination');
const Service = require('../models/Service');
const MenuItem = require('../models/MenuItem');
const menus = require('../data/menu');
const { destinations, services } = require('../data/destinations');

const rooms = [
  ['single', 'Single Room', 1], ['double', 'Double Room', 1.4], ['suite', 'Suite', 2.2],
].map(([optId, name, mult]) => ({ type: 'room', optId, name, mult }));

async function seed() {
  const { MONGO_URL, ADMIN_EMAIL, ADMIN_PASSWORD, DEMO_EMAIL, DEMO_PASSWORD } = process.env;
  if (!MONGO_URL) throw new Error('MONGO_URL is not set in .env');
  await mongoose.connect(MONGO_URL);

  // Each collection is only filled while it is empty, so admin edits and deletions are kept.
  const fill = async (label, model, filter, docs) => {
    if (await model.countDocuments(filter)) return console.log(`${label} already exist, skipped.`);
    for (const doc of docs) await model.create(doc);
    console.log(`${label} added: ${docs.length}`);
  };
  await fill('Room types', TripOption, { type: 'room' }, rooms);
  await fill('Destinations', Destination, {}, destinations);
  await fill('Hotels and activities', Service, {}, services);

  const addMenu = async (menu, items, parent = null) => {
    for (const [order, { children, ...item }] of items.entries()) {
      const saved = await MenuItem.create({ ...item, menu, parent, order });
      await addMenu(menu, children, saved._id);
    }
  };
  if (await MenuItem.countDocuments()) {
    console.log('Menus already exist, skipped.');
  } else {
    for (const [menu, items] of Object.entries(menus)) await addMenu(menu, items);
    console.log('Menus added.');
  }

  const addAccount = async (label, email, password, details) => {
    if (!email || !password) return console.log(`${label} email / password not set in .env, skipped.`);
    if (await User.findOne({ email: email.toLowerCase() })) return console.log(`${label} account already exists, skipped.`);
    await User.create({ ...details, email, password, emailVerified: true });
    console.log(`${label} account added.`);
  };
  await addAccount('Admin', ADMIN_EMAIL, ADMIN_PASSWORD, { name: 'Site Admin', role: 'Admin' });
  await addAccount('Demo traveller', DEMO_EMAIL, DEMO_PASSWORD, { name: 'Demo Traveller', role: 'Tourist' });
}

seed()
  .catch((err) => { console.error('Seeding failed:', err.message); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());
