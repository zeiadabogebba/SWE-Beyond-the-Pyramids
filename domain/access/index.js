const PageAccess = require('../../models/PageAccess');
const Cached = require('../../utils/Cached');
const AccessRules = require('./AccessRules');

module.exports = new Cached(async () => new AccessRules(await PageAccess.find().lean()));
