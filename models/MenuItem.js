const mongoose = require('mongoose');

// One link or heading in a menu. Self reference: parent is another menu item, so menus can be nested.
const menuItemSchema = new mongoose.Schema(
  {
    name:   { type: String, required: [true, 'Name is required'], trim: true, maxlength: 40 },
    menu:   { type: String, enum: ['top', 'side', 'admin'], required: [true, 'Menu is required'] },
    parent: { type: mongoose.Schema.Types.ObjectId, ref: 'MenuItem', default: null },
    // Empty for a heading that only holds other items. Only pages of this site.
    url:    { type: String, default: '', match: [/^(\/(?![/\\]).*)?$/, 'The link must start with one /'] },
    icon:   { type: String, default: '', match: [/^[a-z0-9 -]*$/, 'The icon must be a Font Awesome class such as fas fa-star'] },
    roles:  { type: [{ type: String, enum: ['Guest', 'Tourist', 'Admin'] }], default: ['Guest', 'Tourist', 'Admin'] },
    order:  { type: Number, default: 0 },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('MenuItem', menuItemSchema);
