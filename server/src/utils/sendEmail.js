let nodemailer = null;
try {
  nodemailer = require('nodemailer');
} catch (err) {
  console.warn('⚠️ [EMAIL] Nodemailer module unavailable:', err.message);
}

let cachedTransporter = null;

/**
 * Initialize or get cached Nodemailer transporter.
 * Supports Gmail App Passwords (strips formatting spaces automatically)
 * and standard custom SMTP servers.
 */
function getTransporter() {
  try {
    const host = (process.env.EMAIL_HOST || process.env.SMTP_HOST || 'smtp.gmail.com').trim();
    const port = parseInt(process.env.EMAIL_PORT || process.env.SMTP_PORT || '587', 10);
    const user = (
      process.env.EMAIL_USER ||
      process.env.SMTP_USER ||
      ''
    ).trim();
    const rawPass = (process.env.EMAIL_PASS || process.env.SMTP_PASS || '').trim();
    // Strip any accidental spaces from Google 16-character App Passwords
    const pass = rawPass.replace(/\s+/g, '');

    if (!user || !pass || typeof nodemailer?.createTransport !== 'function') {
      return null;
    }

    const isGmail = host.toLowerCase().includes('gmail') || user.toLowerCase().includes('@gmail.com');

    if (isGmail && !process.env.EMAIL_HOST && (!process.env.SMTP_HOST || host === 'smtp.gmail.com')) {
      cachedTransporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user,
          pass,
        },
      });
    } else {
      cachedTransporter = nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: {
          user,
          pass,
        },
        tls: {
          rejectUnauthorized: process.env.NODE_ENV === 'production',
        },
      });
    }
  } catch (err) {
    console.warn('⚠️ [EMAIL] Failed to initialize Nodemailer transporter:', err.message);
    cachedTransporter = null;
  }

  return cachedTransporter;
}

/**
 * Send arbitrary email via Nodemailer
 */
async function sendEmail({ to, subject, text, html }) {
  const cleanEmail = (to || '').trim().toLowerCase();
  const transporter = getTransporter();

  if (!transporter) {
    console.warn(`ℹ️ [EMAIL] EMAIL_PASS / SMTP_PASS not configured. Email to ${cleanEmail} logged to console only.`);
    console.log(`[Subject]: ${subject}`);
    console.log(`[Body]: ${text || html}`);
    return {
      success: process.env.NODE_ENV !== 'production',
      mode: 'console_fallback',
      message: 'EMAIL_USER / EMAIL_PASS not configured on server.',
    };
  }

  const fromUser = (
    process.env.EMAIL_USER ||
    process.env.SMTP_USER ||
    process.env.ADMIN_EMAIL ||
    'web.naveedkhan@gmail.com'
  ).trim();
  const fromEmail = process.env.EMAIL_FROM || process.env.SMTP_FROM || `"NaveedPOS Security" <${fromUser}>`;

  const mailOptions = {
    from: fromEmail,
    to: cleanEmail,
    subject,
    text,
    html,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(`📧 [EMAIL] Email sent successfully to ${cleanEmail} (MessageId: ${info.messageId})`);
    return {
      success: true,
      mode: 'smtp',
      messageId: info.messageId,
    };
  } catch (err) {
    console.error(`⚠️ [EMAIL] SMTP send error to ${cleanEmail}:`, err.message);
    return {
      success: false,
      mode: 'error',
      error: err.message,
    };
  }
}

/**
 * Send 6-Digit OTP Verification Email for Super Admin Login
 * Dispatches directly to web.naveedkhan@gmail.com
 */
async function sendOtpEmail({ to, otp, userName = 'Naveed Khan' }) {
  const cleanEmail = (to || process.env.ADMIN_EMAIL || 'web.naveedkhan@gmail.com').trim().toLowerCase();
  const expiresMinutes = 10;

  // Always log to terminal console for local debugging
  console.log('\n' + '='.repeat(68));
  console.log('🔐 [NAVEEDPOS SAAS MASTER SECURITY] SUPER ADMIN LOGIN OTP CODE');
  console.log('='.repeat(68));
  console.log(`  Target Account: ${cleanEmail}`);
  console.log(`  One-Time Code:  >>  ${otp}  <<`);
  console.log(`  Validity:       ${expiresMinutes} minutes`);
  console.log(`  Timestamp:      ${new Date().toISOString()}`);
  console.log('='.repeat(68) + '\n');

  const transporter = getTransporter();
  if (!transporter) {
    const isProd = process.env.NODE_ENV === 'production';
    console.log(
      `ℹ️ [EMAIL] EMAIL_PASS / SMTP_PASS not set. ${isProd ? 'Cannot dispatch email in production.' : `Local dev OTP: ${otp}`}`
    );
    return {
      success: !isProd,
      mode: isProd ? 'not_configured' : 'console_fallback',
      message: isProd
        ? 'Email OTP delivery is not configured on the server (set EMAIL_USER and EMAIL_PASS in Railway).'
        : `A 6-digit verification code has been sent to ${cleanEmail}.`,
    };
  }

  const fromUser = (
    process.env.EMAIL_USER ||
    process.env.SMTP_USER ||
    process.env.ADMIN_EMAIL ||
    'web.naveedkhan@gmail.com'
  ).trim();
  const fromEmail = process.env.EMAIL_FROM || process.env.SMTP_FROM || `"NaveedPOS Security" <${fromUser}>`;

  const mailOptions = {
    from: fromEmail,
    to: cleanEmail,
    subject: `🔐 Your NaveedPOS Super Admin Verification Code: ${otp}`,
    text: `Your NaveedPOS Super Admin 6-digit verification code is: ${otp}. It expires in ${expiresMinutes} minutes. If you did not request this code, secure your master account immediately.`,
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 540px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);">
        <div style="background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%); padding: 24px; text-align: center; color: #ffffff;">
          <h1 style="margin: 0; font-size: 20px; font-weight: 800; letter-spacing: 0.5px;">NAVEEDPOS SAAS PLATFORM</h1>
          <p style="margin: 6px 0 0 0; font-size: 13px; opacity: 0.9;">Super Admin Master Authentication</p>
        </div>
        <div style="padding: 32px 24px; text-align: center;">
          <p style="margin: 0 0 16px 0; font-size: 14px; color: #475569;">Hello <strong>${userName}</strong>,</p>
          <p style="margin: 0 0 24px 0; font-size: 14px; color: #475569; line-height: 1.5;">
            Use the following 6-digit One-Time Password (OTP) to securely sign in to your Principal Super Admin platform console:
          </p>
          <div style="display: inline-block; background: #f8fafc; border: 2px dashed #4f46e5; border-radius: 12px; padding: 14px 28px; margin: 0 auto 24px auto;">
            <span style="font-family: 'Courier New', Courier, monospace; font-size: 32px; font-weight: 900; letter-spacing: 6px; color: #1e1b4b;">${otp}</span>
          </div>
          <p style="margin: 0 0 8px 0; font-size: 12px; color: #64748b;">
            ⏱️ This verification code is valid for <strong>${expiresMinutes} minutes</strong>.
          </p>
          <p style="margin: 0; font-size: 12px; color: #ef4444; font-weight: 600;">
            Never share this OTP code with anyone. Platform engineers will never ask for your code.
          </p>
        </div>
        <div style="background: #f1f5f9; padding: 16px 24px; text-align: center; font-size: 11px; color: #94a3b8; border-top: 1px solid #e2e8f0;">
          NaveedPOS Multi-Tenant Retail Cloud • Master Gateway: ${cleanEmail}
        </div>
      </div>
    `,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(`📧 [EMAIL] Verification OTP dispatched successfully via Nodemailer to ${cleanEmail} (MessageId: ${info.messageId})`);
    return {
      success: true,
      mode: 'smtp',
      messageId: info.messageId,
    };
  } catch (err) {
    const isProd = process.env.NODE_ENV === 'production';
    console.warn(`⚠️ [EMAIL] SMTP send error: ${err.message}`);
    return {
      success: !isProd,
      mode: isProd ? 'error' : 'console_fallback',
      error: err.message,
      message: isProd
        ? `Failed to send verification email (${err.message}). Verify EMAIL_USER and EMAIL_PASS on Railway.`
        : `SMTP delivery failed; check server logs for local dev OTP.`,
    };
  }
}

module.exports = {
  sendEmail,
  sendOtpEmail,
  getTransporter,
};
