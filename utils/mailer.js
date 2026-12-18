const nodemailer = require('nodemailer');

class Mailer {
  isConfigured() {
    return !!(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
  }

  // Without SMTP settings the code is shown on screen instead, in development only.
  showsCodeOnScreen() {
    return !this.isConfigured() && process.env.NODE_ENV === 'development';
  }

  send(to, subject, text) {
    const port = Number(process.env.SMTP_PORT) || 587;
    const transport = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
    return transport.sendMail({ from: process.env.SMTP_FROM || process.env.SMTP_USER, to, subject, text });
  }

  sendOtp(to, code) {
    return this.send(to, 'Your Beyond the Pyramids verification code', `Your verification code is ${code}. It expires in 10 minutes.`);
  }
}

module.exports = new Mailer();
