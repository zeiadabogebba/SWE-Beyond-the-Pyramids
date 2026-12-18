// One-time update: gives the hotels and activities already in the database their real names and photos.
// Usage: node scripts/updateServices.js   (safe to run more than once; keeps ids and photos uploaded by an admin)
require('dotenv').config();
const mongoose = require('mongoose');
const Service = require('../models/Service');
const { services } = require('../data/destinations');

// New hotel name -> the placeholder name it replaces.
const oldNames = {
  'The Nile Ritz-Carlton': 'Downtown Lotus Hotel',
  'Cairo Marriott Hotel': 'Corniche Nile View Hotel',
  'Le Méridien Pyramids': 'Pyramid Gate Guesthouse',
  'Marriott Mena House': 'Desert Horizon Hotel',
  'Steigenberger Nile Palace': 'East Bank Garden Hotel',
  'Sofitel Winter Palace': 'Nile Lotus Cruise Cabin',
  'Mövenpick Resort Aswan': 'Nubian Colours Guesthouse',
  'Sofitel Legend Old Cataract': 'Cataract Island Hotel',
  'Cecil Hotel': 'Eastern Harbour Hotel',
  'Long Beach Resort Hurghada': 'Coral Bay Beach Hotel',
  'INMO Diver\'s Home': 'Lighthouse Reef Lodge',
  'Lazib Inn': 'Tunis Village Eco-lodge',
  'Sharm Dreams Resort': 'Naama Sands Hotel',
  'Adrère Amellal': 'Salt Lake Eco-lodge',
};

async function update() {
  await mongoose.connect(process.env.MONGO_URL);
  let changed = 0;
  for (const item of services) {
    const { name, type, city, image } = item;
    const old = oldNames[name] && await Service.findOne({ type, city, name: oldNames[name] });
    const doc = old || await Service.findOne({ type, city, name });
    if (!doc) { console.log(`Not found, skipped: ${name}`); continue; }
    if (old) doc.set({ name, stars: item.stars, price: item.price, description: item.description });
    if (!doc.image) doc.image = image;
    if (doc.isModified()) { await doc.save(); changed += 1; }
  }
  console.log(`Updated ${changed} of ${services.length} hotels and activities.`);
}

update()
  .catch((err) => { console.error('Update failed:', err.message); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());
