const jwt = require('jsonwebtoken');

const MAX_AGE = 7 * 24 * 60 * 60;
const RENEW_AFTER = 60;
const now = () => Math.floor(Date.now() / 1000);

// A login kept in a signed cookie. It ends after a while without activity, and after 7 days in any case.
class LoginSession {
  #claims;

  constructor(claims) {
    this.#claims = claims;
  }

  static start(user) {
    return new LoginSession({ id: user._id, email: user.email, role: user.role, exp: now() + MAX_AGE });
  }

  // Throws when the token is forged, too old or unused for too long.
  static fromToken(token) {
    const claims = jwt.verify(token, process.env.JWT_SECRET);
    if (now() - claims.iat > LoginSession.idleSeconds) throw new jwt.TokenExpiredError('Session unused for too long', new Date());
    return new LoginSession(claims);
  }

  static get idleSeconds() {
    return (Number(process.env.SESSION_IDLE_MINUTES) || 30) * 60;
  }

  get userId() {
    return this.#claims.id;
  }

  get lastActive() {
    return this.#claims.iat;
  }

  get needsRenewal() {
    return now() - this.#claims.iat > RENEW_AFTER;
  }

  // A fresh token counts as activity. It keeps the original end date.
  saveTo(res) {
    const { id, email, role, exp } = this.#claims;
    const token = jwt.sign({ id, email, role, exp }, process.env.JWT_SECRET);
    res.cookie('jwt', token, { httpOnly: true, sameSite: 'lax', maxAge: (exp - now()) * 1000 });
    return token;
  }
}

module.exports = LoginSession;
