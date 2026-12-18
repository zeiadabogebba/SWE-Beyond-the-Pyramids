const { AppError } = require('../utils/AppError');
const { catchAsync } = require('../utils/catchAsync');

const WEATHER_URL = 'https://api.openweathermap.org/data/2.5/weather';
const RATES_URL = 'https://open.exchangerate-api.com/v6/latest/';

// Live weather for a city in Egypt, from OpenWeatherMap.
const getWeather = catchAsync(async (req, res) => {
  const { city } = req.query;
  if (!city) throw new AppError('city is required', 400);
  const apiKey = process.env.OPENWEATHER_API_KEY;
  if (!apiKey) throw new AppError('Weather service not configured', 503);

  const response = await fetch(`${WEATHER_URL}?q=${encodeURIComponent(city)},EG&units=metric&appid=${apiKey}`);
  const data = await response.json();
  if (!response.ok) throw new AppError('Weather data unavailable', 502);

  const [weather] = data.weather;
  res.json({ status: 'success', data: { city: data.name, temp: Math.round(data.main.temp), description: weather.description, icon: weather.icon } });
});

// A price in US dollars, euros and pounds, from exchangerate-api.com.
const getCurrency = catchAsync(async (req, res) => {
  const amount = parseFloat(req.query.amount);
  const from = /^[A-Z]{3}$/.test(req.query.from) ? req.query.from : 'EGP';
  if (!amount) throw new AppError('Valid amount is required', 400);

  const response = await fetch(RATES_URL + from);
  const data = await response.json();
  if (!response.ok || data.result !== 'success') throw new AppError('Currency data unavailable', 502);

  const convert = (code) => Math.round(amount * data.rates[code]);
  res.json({ status: 'success', data: { from, amount, USD: convert('USD'), EUR: convert('EUR'), GBP: convert('GBP') } });
});

module.exports = { getWeather, getCurrency };
