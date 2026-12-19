require('dotenv').config();

const express       = require('express');
const path          = require('path');
const helmet        = require('helmet');
const mongoSanitize = require('express-mongo-sanitize');
const rateLimit     = require('express-rate-limit');
const cookieParser  = require('cookie-parser');
const Database      = require('./config/Database');
const { AppError }  = require('./utils/AppError');
const { errorHandler } = require('./middleware/errorHandler');

const authRoutes    = require('./routes/authRoutes');
const userRoutes    = require('./routes/userRoutes');
const packageRoutes = require('./routes/packageRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const reviewRoutes  = require('./routes/reviewRoutes');
const contactRoutes = require('./routes/contactRoutes');
const adminRoutes   = require('./routes/adminRoutes');
const favouriteRoutes = require('./routes/favouriteRoutes');
const destinationRoutes = require('./routes/destinationRoutes');
const serviceRoutes     = require('./routes/serviceRoutes');
const itineraryRoutes   = require('./routes/itineraryRoutes');
const menuRoutes        = require('./routes/menuRoutes');
const externalRoutes    = require('./routes/externalRoutes');
const pageRoutes    = require('./routes/pageRoutes');

const app = express().set('trust proxy', 1); // Render's proxy: use the visitor's own IP

app.set('view engine', 'ejs');
// JSON that is safe to print inside a <script> tag.
app.locals.json = (value) => JSON.stringify(value === undefined ? null : value).replace(/</g, '\\u003c');
app.set('views', path.join(__dirname, 'views'));

app.use((req, res, next) => { res.setHeader('Cache-Control', 'no-store'); next(); });
app.use(helmet({ contentSecurityPolicy: false, crossOriginEmbedderPolicy: false }));
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, max: 1000, message: { status: 'fail', message: 'Too many requests.' } }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
// After the body is read, so that operators such as $gt are removed from it.
app.use(mongoSanitize());
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/api/auth',     authRoutes);
app.use('/api/users',    userRoutes);
app.use('/api/packages', packageRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/reviews',  reviewRoutes);
app.use('/api/contact',  contactRoutes);
app.use('/api/admin',    adminRoutes);
app.use('/api/favourites', favouriteRoutes);
app.use('/api/destinations', destinationRoutes);
app.use('/api/services',     serviceRoutes);
app.use('/api/itineraries',  itineraryRoutes);
app.use('/api/menu',         menuRoutes);
app.use('/api/external',     externalRoutes);
app.use('/',             pageRoutes);

app.use((req, res, next) => next(new AppError(`Route ${req.originalUrl} not found`, 404)));
app.use(errorHandler);

// Started with "node app.js". Tests require the app without connecting to the database.
const start = () => Database.getInstance()
  .connect(process.env.MONGO_URL)
  .then(() => {
    console.log('Connected to MongoDB successfully');
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, '0.0.0.0', () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => { console.error('MongoDB connection error:', err.message); process.exit(1); });

if (require.main === module) start();

module.exports = app;
