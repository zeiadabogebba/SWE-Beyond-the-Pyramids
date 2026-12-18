// Travel guides, one per destination our packages visit (`city` matches the city field of a package).
// Each guide becomes a booklet: an overview page, topic pages, the shared essentials page and our packages there.
const img = (file) => '/images/' + encodeURI(file);

// Appended to every guide as its second-to-last page.
const essentials = {
  icon: 'fa-suitcase-rolling',
  title: 'Egypt essentials',
  lead: 'A few habits that make every stop in this guide easier.',
  items: [
    { h: 'Money', p: 'The currency is the Egyptian pound (EGP). Carry small notes for tips, taxis and snacks, and use ATMs inside banks or hotels where possible.' },
    { h: 'Tipping', p: 'A small tip (baksheesh) is normal for guides, drivers and anyone who helps you. In restaurants add around 10% if no service charge is on the bill.' },
    { h: 'Dress and respect', p: 'Cover shoulders and knees at mosques, churches and in small towns. Remove your shoes before entering a mosque.' },
    { h: 'Sun and water', p: 'Drink bottled water, wear a hat and sunscreen, and plan outdoor sightseeing for early morning or late afternoon.' },
    { h: 'Photos', p: 'Ask before photographing people. Some sites charge a camera ticket or limit flash and tripods, so check at the entrance.' },
    { h: 'Bargaining', p: 'Prices in bazaars are negotiable. Stay friendly, decide your price first, and be ready to walk away politely.' },
    { h: 'Official guides', p: 'Use licensed guides and buy tickets at the official ticket offices. Our packages already include both.' },
  ],
};

const guides = [
  {
    slug: 'cairo', name: 'Cairo', city: 'Cairo', cover: img('Cairo Highlights Day Tour.jpg'),
    tagline: 'The loud, generous capital: museums, markets and a thousand years of minarets.',
    facts: [['Best time', 'October to April'], ['Suggested stay', '2 to 3 days'], ['Getting there', 'Cairo International Airport, trains from Alexandria and Luxor']],
    lead: 'Cairo is Egypt\'s capital and its biggest city. Give it time: the sights are spread out, the traffic is slow, and the best moments are often the unplanned ones, like tea in a side street or a view from a rooftop.',
    pages: [
      { icon: 'fa-landmark', title: 'Do not miss', lead: 'Five places that show Cairo\'s range.', items: [
        { h: 'Khan el-Khalili', p: 'The old bazaar: spices, lamps, perfume and jewellery. Go in the evening when the lanes fill with locals.' },
        { h: 'Al-Muizz Street', p: 'A long street of medieval mosques, gates and palaces in Islamic Cairo. It is lit and especially atmospheric after sunset.' },
        { h: 'The Citadel of Saladin', p: 'A hilltop fortress with the Muhammad Ali Mosque and wide views over the city.' },
        { h: 'Coptic Cairo', p: 'Ancient churches and a quiet atmosphere in the oldest Christian quarter of the city.' },
        { h: 'A Nile felucca ride', p: 'A short sail on a traditional boat is a calm break from the noise, best around sunset.' },
      ] },
      { icon: 'fa-van-shuttle', title: 'Getting around', lead: 'Cairo traffic is heavy, so choose your transport by distance and time of day.', items: [
        { h: 'Metro', p: 'Fast, cheap and avoids traffic. The first carriages are reserved for women.' },
        { h: 'Ride-hailing apps', p: 'Apps such as Uber and Careem show the price in advance, which avoids taxi arguments.' },
        { h: 'Walking', p: 'Downtown and Islamic Cairo are best on foot, but crossing roads takes confidence: walk steadily and let cars adjust.' },
        { h: 'Avoid rush hour', p: 'Traffic is worst in the morning and early evening. Plan long cross-city trips for midday or after dark.' },
      ] },
      { icon: 'fa-utensils', title: 'Eat and drink', lead: 'Cairo food is cheap, filling and mostly vegetarian-friendly.', items: [
        { h: 'Koshary', p: 'Rice, lentils, pasta and fried onions under spicy tomato sauce. The national street dish.' },
        { h: 'Ful and ta\'ameya', p: 'Fava beans and Egyptian falafel for breakfast, usually in bread with salad.' },
        { h: 'Molokhia and grilled meat', p: 'A green soup served with rice and chicken or rabbit, and grills at traditional restaurants.' },
        { h: 'Fiteer and sweets', p: 'Flaky layered pastry, sweet or savoury, and Egyptian desserts such as basbousa and kunafa.' },
      ] },
      { icon: 'fa-lightbulb', title: 'Local tips', lead: 'Small things that save time and money.', items: [
        { h: 'Book museum time slots', p: 'The big museums get busy by late morning. Arrive early, or let your tour handle entry.' },
        { h: 'Friday is quieter', p: 'Friday mornings are calm because of the weekly prayer, but some places open later in the day.' },
        { h: 'Plan around prayer times', p: 'Mosques may close to visitors during prayers. Ask your guide for the best time to enter.' },
        { h: 'Pair it with Giza', p: 'The pyramids are about 30 minutes away, so most visitors combine both in one trip.' },
      ] },
    ],
  },
  {
    slug: 'giza', name: 'Giza', city: 'Giza', cover: img('Great Pyramid of Giza.jpg'),
    tagline: 'The last surviving wonder of the ancient world, and the desert around it.',
    facts: [['Best time', 'October to April, early morning'], ['Suggested stay', 'Half to a full day'], ['Getting there', 'About 30 minutes from central Cairo by road']],
    lead: 'The Giza plateau holds the pyramids of Khufu, Khafre and Menkaure and the Great Sphinx. Seen up close, the blocks and the scale are far bigger than photographs suggest.',
    pages: [
      { icon: 'fa-landmark', title: 'Do not miss', lead: 'The plateau has more than the three famous pyramids.', items: [
        { h: 'The Great Pyramid of Khufu', p: 'The largest of the three. Go inside only if you are comfortable with narrow, low passages.' },
        { h: 'The Great Sphinx', p: 'Carved from a single outcrop of rock. The valley temple beside it is worth a few minutes.' },
        { h: 'The panorama point', p: 'A viewpoint in the desert where all three pyramids fit in one frame. The best spot for photographs.' },
        { h: 'Grand Egyptian Museum', p: 'Right next to the plateau, with the Tutankhamun collection. Book enough time to see it properly.' },
        { h: 'Saqqara and Dahshur', p: 'Older pyramids, including the Step Pyramid, are nearby and far less crowded.' },
      ] },
      { icon: 'fa-clock', title: 'When to go', lead: 'Timing matters more here than at almost any other site.', items: [
        { h: 'Arrive early', p: 'The plateau is open all day, but the first hours are cooler and much quieter.' },
        { h: 'Avoid midday in summer', p: 'There is almost no shade, and temperatures climb quickly from late morning.' },
        { h: 'Sunset', p: 'Late afternoon light turns the stone golden and the crowds thin out.' },
        { h: 'Light and sound show', p: 'In the evening the pyramids are lit up with a narrated show, held on selected nights.' },
      ] },
      { icon: 'fa-shield-halved', title: 'Stay comfortable', lead: 'The plateau is busy with people offering rides and souvenirs.', items: [
        { h: 'Agree prices first', p: 'If you want a camel or horse ride, agree the price and duration before you get on.' },
        { h: 'A polite no works', p: 'Say "la, shukran" (no, thank you) once, calmly, and keep walking.' },
        { h: 'Go with a guide', p: 'A licensed guide helps with tickets, shade stops and the history, and keeps unwanted offers away.' },
        { h: 'Carry water', p: 'Take more than you think you need. Shops on the plateau charge extra for it.' },
      ] },
      { icon: 'fa-utensils', title: 'Eat and drink', lead: 'Eat in the Giza district rather than on the plateau.', items: [
        { h: 'Local grills', p: 'Simple restaurants near the plateau serve grilled meat, salads and fresh bread.' },
        { h: 'Rooftop cafés', p: 'Several cafés have terraces with a pyramid view. Order tea and enjoy the scene.' },
        { h: 'Fresh juice', p: 'Sugar cane, orange and mango juice stands are everywhere and cheap. Choose busy ones.' },
      ] },
    ],
  },
  {
    slug: 'luxor', name: 'Luxor', city: 'Luxor', cover: img('Karnak Temple Complex.webp'),
    tagline: 'The world\'s largest open-air museum, split by the Nile.',
    facts: [['Best time', 'October to April'], ['Suggested stay', '3 days'], ['Getting there', 'Luxor Airport, overnight train or a Nile cruise from Aswan']],
    lead: 'Ancient Thebes sat on both banks of the Nile. The east bank has the living temples; the west bank holds the royal tombs. Plan one day for each.',
    pages: [
      { icon: 'fa-landmark', title: 'East bank', lead: 'The temples of the living.', items: [
        { h: 'Karnak Temple Complex', p: 'A vast site built over about 2,000 years. The Hypostyle Hall, with its giant columns, is the highlight.' },
        { h: 'Luxor Temple', p: 'Smaller and closer to the river, and beautifully lit in the evening.' },
        { h: 'Luxor Museum', p: 'A compact museum with well-displayed statues and objects from the area.' },
      ] },
      { icon: 'fa-monument', title: 'West bank', lead: 'The land of the dead, on the side where the sun sets.', items: [
        { h: 'Valley of the Kings', p: 'Rock-cut royal tombs with painted walls. Cameras are restricted inside, so check the rules at the entrance.' },
        { h: 'Valley of the Queens', p: 'Tombs of queens and princes, including the richly painted tomb of Nefertari when open.' },
        { h: 'Temple of Hatshepsut', p: 'A terraced temple against sheer cliffs, one of the most striking buildings in Egypt.' },
        { h: 'Colossi of Memnon', p: 'Two giant statues on the road to the valleys, a quick stop on the way.' },
      ] },
      { icon: 'fa-sun', title: 'Beating the heat', lead: 'Luxor is one of the hottest places in Egypt in summer.', items: [
        { h: 'Start at dawn', p: 'Do the tombs and temples early. By noon, rest at the hotel or by the pool.' },
        { h: 'Hot-air balloon', p: 'Sunrise balloon flights over the west bank are popular. Book ahead and expect a very early pick-up.' },
        { h: 'Evening felucca', p: 'A sail on the Nile at sunset is the best way to cool down and watch the light change.' },
      ] },
      { icon: 'fa-utensils', title: 'Eat and drink', lead: 'Upper Egypt has its own flavours.', items: [
        { h: 'Pigeon and stuffed vegetables', p: 'Stuffed pigeon (hamam mahshi) and mahshi (stuffed vegetables) are local favourites.' },
        { h: 'Sweet hibiscus', p: 'Karkadeh, a cold or hot hibiscus drink, is the classic way to cool down.' },
        { h: 'Riverside restaurants', p: 'The Corniche has cafés and restaurants with Nile views, with prices that vary a lot. Check the menu first.' },
      ] },
    ],
  },
  {
    slug: 'aswan', name: 'Aswan', city: 'Aswan', cover: img('Philae Temple.jpg'),
    tagline: 'Granite, islands and Nubian colour at the edge of the desert.',
    facts: [['Best time', 'October to April'], ['Suggested stay', '2 to 3 days'], ['Getting there', 'Aswan Airport, train from Luxor, or a Nile cruise']],
    lead: 'Aswan is Egypt\'s most relaxed Nile city. The river is at its prettiest here, flowing around granite rocks and small islands, and the Nubian culture gives the city its own character.',
    pages: [
      { icon: 'fa-landmark', title: 'Do not miss', lead: 'Temples, islands and a Nubian village.', items: [
        { h: 'Philae Temple', p: 'A temple to Isis, moved to Agilkia Island by boat to save it from flooding. The boat ride is part of the charm.' },
        { h: 'Abu Simbel', p: 'The colossal temples of Ramesses II, a long drive south of Aswan. Leave very early and bring water.' },
        { h: 'Elephantine Island', p: 'A small island with ruins, a museum and a Nubian village, reached by short ferry.' },
        { h: 'Nubian village visit', p: 'Colourful houses, tea with a local family and, if you like, a henna tattoo.' },
        { h: 'The Unfinished Obelisk', p: 'A giant obelisk still in its quarry, showing how the ancient Egyptians cut granite.' },
      ] },
      { icon: 'fa-sailboat', title: 'On the river', lead: 'Aswan is best experienced from the water.', items: [
        { h: 'Felucca at sunset', p: 'A traditional sailing boat around Elephantine Island and Kitchener\'s Island is a highlight of any trip.' },
        { h: 'Nile cruises', p: 'Many multi-day cruises run between Aswan and Luxor, with stops at Kom Ombo and Edfu.' },
        { h: 'Agree boat prices first', p: 'Boat owners quote per boat, not per person. Confirm the price and duration before you board.' },
      ] },
      { icon: 'fa-van-shuttle', title: 'Getting around', lead: 'Aswan is small and easy.', items: [
        { h: 'Taxis and tuk-tuks', p: 'Short rides are cheap. Agree the price before you set off.' },
        { h: 'Corniche walk', p: 'The riverside promenade is pleasant in the evening, when it fills with families.' },
        { h: 'Day trips', p: 'For Abu Simbel and other distant sites, book through your tour so transport and timing are sorted.' },
      ] },
      { icon: 'fa-utensils', title: 'Eat and drink', lead: 'Nubian cooking is gentle, spiced and generous.', items: [
        { h: 'Nubian dishes', p: 'Try stews, grilled fish from the Nile and fresh bread served in family-run restaurants.' },
        { h: 'Hibiscus and karkadeh', p: 'A staple of southern Egypt. Aswan\'s hot weather makes it even more welcome.' },
        { h: 'Spice market', p: 'The souq sells hibiscus, saffron-like spices, henna and dates. Bargain with a smile.' },
      ] },
    ],
  },
  {
    slug: 'alexandria', name: 'Alexandria', city: 'Alexandria', cover: img('Alexandria Royal Library.jpg'),
    tagline: 'A Mediterranean port with Greek, Roman and Arab layers.',
    facts: [['Best time', 'April to June and September to November'], ['Suggested stay', '1 to 2 days'], ['Getting there', 'About 3 hours from Cairo by train or road']],
    lead: 'Alexandria was founded by Alexander the Great and was once home to the ancient world\'s greatest library. Today it is a breezy seaside city with old cafés and a long corniche.',
    pages: [
      { icon: 'fa-landmark', title: 'Do not miss', lead: 'History on the sea.', items: [
        { h: 'Bibliotheca Alexandrina', p: 'A modern library and cultural centre on the waterfront, inspired by the ancient one. Its architecture is worth the visit alone.' },
        { h: 'Qaitbay Citadel', p: 'A 15th-century sea fort built on the site of the ancient Lighthouse of Alexandria.' },
        { h: 'Catacombs of Kom el-Shoqafa', p: 'A burial complex that mixes Egyptian, Greek and Roman styles.' },
        { h: 'Pompey\'s Pillar and Serapeum', p: 'A tall granite column on a hill, with the remains of an ancient temple area around it.' },
        { h: 'Montaza Gardens', p: 'A royal palace estate with gardens and beaches, a pleasant place to relax.' },
      ] },
      { icon: 'fa-water', title: 'By the sea', lead: 'The corniche is the heart of the city.', items: [
        { h: 'Corniche stroll', p: 'Walk or take a taxi along the waterfront at sunset, when it is full of life.' },
        { h: 'Beaches', p: 'Summer weekends bring crowds from Cairo. Weekdays and shoulder months are calmer.' },
        { h: 'Weather', p: 'Winter can be windy and rainy, so bring a light jacket from November to February.' },
      ] },
      { icon: 'fa-utensils', title: 'Eat and drink', lead: 'Alexandria is Egypt\'s seafood capital.', items: [
        { h: 'Fresh fish', p: 'Pick your fish at the counter, pay by weight and have it grilled or fried. Ask for the price first.' },
        { h: 'Old cafés', p: 'Traditional cafés serve coffee and pastries in a European style, left from the city\'s cosmopolitan past.' },
        { h: 'Street snacks', p: 'Try hawawshi (spiced meat in bread) and local sweets from the corner shops.' },
      ] },
      { icon: 'fa-van-shuttle', title: 'Getting around', lead: 'The city is long and thin, running along the coast.', items: [
        { h: 'Tram', p: 'The old blue and yellow trams are slow but atmospheric for short trips.' },
        { h: 'Taxis and apps', p: 'Ride-hailing is the easiest way to cover distances without negotiating.' },
        { h: 'Day trip from Cairo', p: 'It is possible in one day, but staying overnight lets you enjoy the evening on the corniche.' },
      ] },
    ],
  },
  {
    slug: 'hurghada', name: 'Hurghada', city: 'Hurghada', cover: img('Red Sea Snorkelling Adventure.jpeg'),
    tagline: 'Red Sea reefs, boat days and desert safaris.',
    facts: [['Best time', 'Year-round; spring and autumn are mildest'], ['Suggested stay', '3 to 5 days'], ['Getting there', 'Hurghada International Airport']],
    lead: 'Hurghada is Egypt\'s Red Sea resort hub. It is a base for snorkelling and diving trips, and for desert excursions inland, with the ancient temples of Luxor within reach on a long day trip.',
    pages: [
      { icon: 'fa-fish', title: 'On and under the water', lead: 'The reefs are the reason to come.', items: [
        { h: 'Snorkelling trips', p: 'Boats leave from the marina in the morning to reefs and islands. Beginners are welcome and equipment is provided.' },
        { h: 'Diving', p: 'Dive centres offer courses and guided dives. Always use a certified centre and respect your limits.' },
        { h: 'Glass-bottom boats', p: 'A relaxed way to see the reef without getting wet, popular with families.' },
        { h: 'Reef etiquette', p: 'Never touch or stand on coral, and do not feed the fish. Use reef-safe sunscreen.' },
      ] },
      { icon: 'fa-mountain-sun', title: 'On land', lead: 'The desert starts right behind the hotels.', items: [
        { h: 'Desert safari', p: 'Quad bikes or jeeps into the dunes, often with a Bedouin dinner and stargazing.' },
        { h: 'Marina and old town', p: 'The marina has restaurants and shops. Sakkala, the old town, is more local and has street food.' },
        { h: 'Day trip to Luxor', p: 'A long but rewarding day out for those who want temples and tombs in addition to the beach.' },
      ] },
      { icon: 'fa-sun', title: 'Sun and safety', lead: 'The sun is stronger than it feels.', items: [
        { h: 'Cover up on the boat', p: 'Wind and spray hide sunburn. Wear a rash guard or T-shirt and reapply sunscreen.' },
        { h: 'Drink often', p: 'Dehydration sneaks up on you. Bring water on every trip.' },
        { h: 'Check conditions', p: 'Boat trips can be cancelled in strong winds. Your operator will tell you if that happens.' },
      ] },
      { icon: 'fa-utensils', title: 'Eat and drink', lead: 'Fresh fish and international food.', items: [
        { h: 'Seafood restaurants', p: 'Choose fresh fish or shrimp and have it grilled. Ask the price per kilogram before ordering.' },
        { h: 'Resort dining', p: 'Most visitors eat at their hotel; for variety, try one local restaurant in town.' },
        { h: 'Fresh juices', p: 'Fresh mango, guava and sugar cane juices are available at street stands.' },
      ] },
    ],
  },
  {
    slug: 'dahab', name: 'Dahab', city: 'Dahab', cover: img('Dahab & Sinai Explorer.webp'),
    tagline: 'A barefoot Sinai beach town between the mountains and the Red Sea.',
    facts: [['Best time', 'March to May and September to November'], ['Suggested stay', '3 to 4 days'], ['Getting there', 'Sharm El Sheikh Airport, then about an hour by road']],
    lead: 'Dahab is the relaxed side of Sinai: seafront cafés, cheap guesthouses, steady winds and mountains right behind the town. People come for a weekend and stay a month.',
    pages: [
      { icon: 'fa-water', title: 'Sea and sport', lead: 'Dahab is a diving and wind-sports centre.', items: [
        { h: 'Snorkelling from the shore', p: 'Reefs are reachable from the beach, so you do not need a boat.' },
        { h: 'Freediving and scuba', p: 'Many schools offer courses. The Blue Hole is a famous but dangerous dive site, so go only with a qualified guide and the right training.' },
        { h: 'Windsurf and kitesurf', p: 'Steady winds make Dahab one of the best places in Egypt to learn.' },
        { h: 'Yoga and wellness', p: 'Studios and retreats on the waterfront are a big part of the town\'s culture.' },
      ] },
      { icon: 'fa-mountain', title: 'Mountains and desert', lead: 'Sinai is as beautiful as its coast.', items: [
        { h: 'Mount Sinai', p: 'Many visitors climb at night to see the sunrise. Bring warm clothes and a headlamp.' },
        { h: 'Saint Catherine\'s Monastery', p: 'A very old monastery at the foot of Mount Sinai, usually visited together with the climb.' },
        { h: 'Colored Canyon and safaris', p: 'Jeep and camel trips take you through canyons and Bedouin camps.' },
        { h: 'Protectorates', p: 'Ras Abu Gallum and other protected areas have strict rules on camping and reefs. Respect them.' },
      ] },
      { icon: 'fa-utensils', title: 'Eat and drink', lead: 'Seafront cafés and Bedouin cooking.', items: [
        { h: 'The Lighthouse strip', p: 'The main waterfront area has dozens of restaurants with low tables and cushions, perfect for sunset.' },
        { h: 'Bedouin tea', p: 'Sweet tea with herbs, served around a fire. Accept it as a sign of welcome.' },
        { h: 'Fresh fish and vegetarian food', p: 'Dahab has good vegetarian and vegan options in addition to the fresh catch.' },
      ] },
      { icon: 'fa-lightbulb', title: 'Local tips', lead: 'A few reminders for Sinai travel.', items: [
        { h: 'Bring cash', p: 'ATMs are limited and sometimes out of order. Withdraw before you arrive.' },
        { h: 'Dress code', p: 'Dahab is relaxed, but cover up away from the beach and in nearby villages.' },
        { h: 'Check road conditions', p: 'Ask your hotel or tour about the current situation before you head out on long drives.' },
      ] },
    ],
  },
  {
    slug: 'fayoum', name: 'Fayoum', city: 'Fayoum', cover: img('Fayoum Oasis & Wadi El Rayan.jpg'),
    tagline: 'Lakes, waterfalls and whale fossils, a short drive from Cairo.',
    facts: [['Best time', 'October to April'], ['Suggested stay', '1 to 2 days'], ['Getting there', 'About 1.5 to 2 hours by road from Cairo']],
    lead: 'The Fayoum oasis is a green bowl in the desert, fed by the Nile. It is an easy escape from Cairo with lakes, desert dunes, ancient sites and a fossil valley recognised by UNESCO.',
    pages: [
      { icon: 'fa-droplet', title: 'Do not miss', lead: 'Water, dunes and fossils.', items: [
        { h: 'Wadi El Rayan', p: 'Two lakes joined by what is often called Egypt\'s largest natural waterfall, surrounded by sand dunes.' },
        { h: 'Lake Qarun', p: 'A big, quiet lake with birdlife. Sunset here is peaceful.' },
        { h: 'Wadi El Hitan', p: 'The "Valley of the Whales", a UNESCO World Heritage site, where fossils of early whales lie in the desert.' },
        { h: 'Tunis Village', p: 'A small village known for its potters and artists, with workshops you can visit.' },
      ] },
      { icon: 'fa-person-hiking', title: 'Activities', lead: 'Easy outdoor fun.', items: [
        { h: 'Sandboarding', p: 'The dunes near the lakes are ideal for sliding down on a board.' },
        { h: 'Bird watching', p: 'Many migratory birds stop at the lakes, especially in winter.' },
        { h: 'Desert camping', p: 'Overnight desert camps offer clear starry skies away from city light.' },
      ] },
      { icon: 'fa-utensils', title: 'Eat and drink', lead: 'Rural flavours and fresh produce.', items: [
        { h: 'Farm food', p: 'Fayoum is known for its fruit, olives and fish from Lake Qarun.' },
        { h: 'Picnic stops', p: 'Lakeside picnics are common. Take your rubbish with you.' },
      ] },
      { icon: 'fa-lightbulb', title: 'Local tips', lead: 'Make the most of a short trip.', items: [
        { h: 'Start early', p: 'It is a full day from Cairo, so leave in the morning to catch sunset by the lake.' },
        { h: 'Go with a 4x4', p: 'Desert tracks are best done with an experienced driver in a suitable vehicle.' },
        { h: 'Bring layers', p: 'Desert evenings turn cool, even after a hot day.' },
      ] },
    ],
  },
];

module.exports = { guides, essentials };
