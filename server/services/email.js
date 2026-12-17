const config = require('./config.js');

let transporter;

function getTransporter() {
  if (transporter) return transporter;
  if (!config.smtp.host || !config.smtp.user || !config.smtp.pass) {
    throw new Error('SMTP is not configured');
  }

  const nodemailer = require('nodemailer');
  transporter = nodemailer.createTransport({
    host: config.smtp.host,
    port: config.smtp.port,
    secure: config.smtp.port === 465,
    auth: {
      user: config.smtp.user,
      pass: config.smtp.pass
    }
  });
  return transporter;
}

async function sendPasswordReset(email, token) {
  const resetBase = config.passwordResetUrl || `${String(config.clientUrl || '').replace(/\/$/, '')}/auth`;
  const resetUrl = `${resetBase}${resetBase.includes('?') ? '&' : '?'}token=${encodeURIComponent(token)}`;
  await getTransporter().sendMail({
    from: config.smtp.from,
    to: email,
    subject: 'Reset your TechHQ password',
    text: `Use this link to reset your password: ${resetUrl}\n\nThis link expires in one hour.`,
    html: `<p>Use the link below to reset your TechHQ password.</p><p><a href="${resetUrl}">Reset password</a></p><p>This link expires in one hour.</p>`
  });
}

async function sendContactMessage(message) {
  await getTransporter().sendMail({
    from: config.smtp.from,
    to: config.smtp.from,
    replyTo: message.email,
    subject: `[TechHQ contact] ${message.subject}`,
    text: [
      `Name: ${message.name}`,
      `Email: ${message.email}`,
      `Request type: ${message.requestType}`,
      `Organization: ${message.organization || 'Not provided'}`,
      '',
      message.message
    ].join('\n')
  });
}

module.exports = { sendPasswordReset, sendContactMessage };
