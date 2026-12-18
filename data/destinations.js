// Starting destinations, hotels and activities, loaded by scripts/seedInitial.js. Admins edit the live ones on the site.
const { guides } = require('./guides');

const img = (file) => '/images/' + encodeURI(file);

// Custom trip price per traveller.
const tripPrices = { cairo: 3500, giza: 3500, luxor: 4200, aswan: 3800, alexandria: 3000, hurghada: 2800, dahab: 2600, fayoum: 2200 };

const destinations = [
  ...guides.map((g) => ({
    name: g.name, slug: g.slug, image: g.cover, description: g.lead, tripPrice: tripPrices[g.slug],
    guide: { tagline: g.tagline, lead: g.lead, facts: g.facts.map(([label, value]) => ({ label, value })), pages: g.pages },
  })),
  {
    name: 'Sharm El Sheikh', slug: 'sharm-el-sheikh', image: img('Sharm El Sheikh Marine Explorer.jpeg'), tripPrice: 3200,
    description: 'A resort town at the southern tip of Sinai, known for coral reefs, calm beaches and boat trips to Ras Mohammed National Park.',
  },
  {
    name: 'Siwa', slug: 'siwa', image: img('Oracle Temple of Siwa.jpg'), tripPrice: 5200,
    description: 'A remote oasis near the Libyan border with salt lakes, palm groves, hot springs and the temple where Alexander the Great met the oracle.',
  },
];

// Hotel names are real; every price is a sample. Photo credits are in public/images/places/credits.html.
const hotel = (city, name, stars, price, description, photo) => ({ type: 'hotel', city, name, stars, price, description, image: '/images/places/' + photo });
const activity = (city, name, duration, price, description, photo) => ({ type: 'activity', city, name, duration, price, description, image: '/images/places/' + photo });

const services = [
  hotel('Cairo', 'The Nile Ritz-Carlton', 5, 6200, 'On the Nile beside Tahrir Square, a short walk from the Egyptian Museum.', 'the-nile-ritz-carlton.jpg'),
  hotel('Cairo', 'Cairo Marriott Hotel', 5, 5500, 'A 19th-century palace on Zamalek island, with gardens and a pool.', 'cairo-marriott-hotel.jpg'),
  hotel('Giza', 'Le Méridien Pyramids', 5, 3400, 'A large hotel with a pool, a short drive from the Giza plateau.', 'le-meridien-pyramids.jpg'),
  hotel('Giza', 'Marriott Mena House', 5, 6800, 'A historic hotel with wide gardens, right at the foot of the pyramids.', 'marriott-mena-house.jpg'),
  hotel('Luxor', 'Steigenberger Nile Palace', 5, 3200, 'Riverside rooms on the East Bank, looking across to the Theban hills.', 'steigenberger-nile-palace.jpg'),
  hotel('Luxor', 'Sofitel Winter Palace', 5, 4800, 'The grand 1907 hotel on the Corniche, with royal gardens and Nile views.', 'sofitel-winter-palace.jpg'),
  hotel('Aswan', 'Mövenpick Resort Aswan', 5, 3600, 'A garden resort on Elephantine Island, reached by boat.', 'movenpick-resort-aswan.jpg'),
  hotel('Aswan', 'Sofitel Legend Old Cataract', 5, 7200, 'The Victorian hotel above the Nile where Agatha Christie stayed.', 'sofitel-legend-old-cataract.jpg'),
  hotel('Alexandria', 'Cecil Hotel', 4, 2100, 'The classic 1929 hotel on Saad Zaghloul Square, facing the Corniche.', 'cecil-hotel.jpg'),
  hotel('Hurghada', 'Long Beach Resort Hurghada', 4, 2400, 'A large Red Sea resort with palm gardens and a private beach.', 'long-beach-resort-hurghada.jpg'),
  hotel('Dahab', 'INMO Diver\'s Home', 3, 1200, 'A relaxed divers\' hotel on the seafront promenade.', 'inmo-diver-s-home.jpg'),
  hotel('Fayoum', 'Lazib Inn', 5, 2900, 'A boutique resort in Tunis, the pottery village above Lake Qarun.', 'lazib-inn.jpg'),
  hotel('Sharm El Sheikh', 'Sharm Dreams Resort', 5, 3900, 'Lagoon pools and palm gardens, close to Naama Bay.', 'sharm-dreams-resort.jpg'),
  hotel('Siwa', 'Adrère Amellal', 5, 5100, 'A desert ecolodge of salt and mud brick, lit by candles instead of electricity.', 'adrere-amellal.jpg'),

  activity('Cairo', 'Nile Felucca at Sunset', 2, 450, 'A quiet sail on a traditional boat with tea on board.', 'nile-felucca-at-sunset.jpg'),
  activity('Cairo', 'Khan el-Khalili Food Walk', 3, 700, 'Taste koshary, ta\'ameya and sweets in the old market with a local guide.', 'khan-el-khalili-food-walk.jpg'),
  activity('Giza', 'Camel Ride by the Pyramids', 1, 600, 'A guided ride to the panorama point behind the three pyramids.', 'camel-ride-by-the-pyramids.jpg'),
  activity('Giza', 'Sound and Light Show', 1, 550, 'The story of the pharaohs told at night in front of the Sphinx.', 'sound-and-light-show.jpg'),
  activity('Luxor', 'Hot Air Balloon at Sunrise', 3, 2600, 'Float above the West Bank temples, with hotel pickup before dawn.', 'hot-air-balloon-at-sunrise.jpg'),
  activity('Luxor', 'Valley of the Kings Visit', 4, 950, 'Three royal tombs with an Egyptologist and entry tickets.', 'valley-of-the-kings-visit.jpg'),
  activity('Aswan', 'Nubian Village Boat Trip', 3, 650, 'A motorboat past the islands to a Nubian home for tea and henna.', 'nubian-village-boat-trip.jpg'),
  activity('Aswan', 'Philae Temple by Night', 2, 750, 'Boat transfer and the evening light show on the temple island.', 'philae-temple-by-night.jpg'),
  activity('Alexandria', 'Catacombs and Library Tour', 4, 800, 'Kom el Shoqafa and the Bibliotheca with tickets and a guide.', 'catacombs-and-library-tour.jpg'),
  activity('Hurghada', 'Giftun Island Snorkelling', 6, 1300, 'A boat day with two reef stops, lunch and equipment.', 'giftun-island-snorkelling.jpg'),
  activity('Hurghada', 'Desert Quad Safari', 4, 1100, 'Quad bikes, a Bedouin camp and dinner under the stars.', 'desert-quad-safari.jpg'),
  activity('Dahab', 'Blue Hole Snorkelling', 4, 900, 'Guided snorkelling at the famous reef, with transport and gear.', 'blue-hole-snorkelling.jpg'),
  activity('Dahab', 'Mount Sinai Night Hike', 9, 1200, 'Climb with a Bedouin guide for sunrise, then visit St Catherine\'s.', 'mount-sinai-night-hike.jpg'),
  activity('Fayoum', 'Wadi El Rayan Sandboarding', 4, 850, 'A 4x4 trip to the dunes and waterfalls, with boards.', 'wadi-el-rayan-sandboarding.jpg'),
  activity('Sharm El Sheikh', 'Ras Mohammed Boat Day', 7, 1500, 'Three snorkel stops in the national park, with lunch on board.', 'ras-mohammed-boat-day.jpg'),
  activity('Siwa', 'Great Sand Sea Safari', 5, 1400, 'Dune driving, a hot spring swim and sunset tea in the desert.', 'great-sand-sea-safari.jpg'),
];

module.exports = { destinations, services };
