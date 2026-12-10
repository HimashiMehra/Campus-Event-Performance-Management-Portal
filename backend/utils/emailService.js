const nodemailer = require('nodemailer');

// Create transporter if SMTP/EMAIL environment variables exist
const createTransporter = () => {
  const host = process.env.SMTP_HOST || process.env.EMAIL_HOST;
  const port = Number(process.env.SMTP_PORT || process.env.EMAIL_PORT || 587);
  const user = process.env.SMTP_USER || process.env.EMAIL_USER;
  const pass = process.env.SMTP_PASS || process.env.EMAIL_PASS;
  const secure = (process.env.SMTP_SECURE || process.env.EMAIL_SECURE) === 'true' || port === 465;

  if (host && user && pass) {
    return nodemailer.createTransport({
      host,
      port,
      secure,
      auth: { user, pass }
    });
  }
  return null;
};

/**
 * Send email helper function
 * @param {Object} options - { email, to, subject, message, html }
 */
const sendEmail = async (options) => {
  const recipient = options.email || options.to;
  try {
    const transporter = createTransporter();

    if (!transporter) {
      console.log(`[Email Service - Simulated] To: ${recipient} | Subject: ${options.subject}`);
      return true;
    }

    const fromName = process.env.FROM_NAME || process.env.EMAIL_FROM_NAME || 'Campus Event Portal';
    const fromEmail = process.env.FROM_EMAIL || process.env.EMAIL_FROM || 'noreply@campusevents.com';

    const mailOptions = {
      from: `"${fromName}" <${fromEmail}>`,
      to: recipient,
      subject: options.subject,
      text: options.message || options.subject,
      html: options.html || `<p>${options.message || ''}</p>`
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`[Email Service] Message sent: %s`, info.messageId);
    return true;
  } catch (error) {
    console.error('[Email Service Error]:', error.message);
    // Don't throw so main API flow continues smoothly even if mail server fails
    return false;
  }
};

module.exports = sendEmail;
