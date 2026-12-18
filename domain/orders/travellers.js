// Tidies the traveller details sent by the browser.
const cleanTravellers = (list) => {
  const str = (v, max) => String(v || '').trim().slice(0, max);
  return (Array.isArray(list) ? list : []).slice(0, 15).map((item) => {
    const t = item || {};
    const photo = String(t.idPhoto || '');
    return {
      name:           str(t.name, 120),
      phone:          str(t.phone, 30),
      gender:         ['male', 'female'].includes(t.gender) ? t.gender : undefined,
      idNumber:       str(t.idNumber, 40),
      // Only photos from our own upload endpoint, because admins open these links.
      idPhoto:        photo.startsWith('https://res.cloudinary.com/') ? photo : '',
      emergencyName:  str(t.emergencyName, 120),
      emergencyPhone: str(t.emergencyPhone, 30),
      knownDisease:   str(t.knownDisease, 500),
    };
  });
};

module.exports = { cleanTravellers };
