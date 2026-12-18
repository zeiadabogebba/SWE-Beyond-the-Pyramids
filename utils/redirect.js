// A path on this site the visitor may be sent back to after logging in, or null if it is not safe.
const safeRedirect = (value) => {
  if (typeof value !== 'string' || !/^\/(?![/\\])[^\\\s]*$/.test(value)) return null;
  if (/^\/(login|register|api)(\/|\?|#|$)/i.test(value)) return null;
  return value;
};

module.exports = { safeRedirect };
