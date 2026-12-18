const mongoose = require('mongoose');

// Which kinds of visitor may open a page from data/pages.js. A page without a record is open to all its choices.
const pageAccessSchema = new mongoose.Schema({
  path:  { type: String, required: true, unique: true },
  roles: [{ type: String, enum: ['Guest', 'Tourist', 'Admin'] }],
});

module.exports = mongoose.model('PageAccess', pageAccessSchema);
