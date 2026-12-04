// In-memory thread-safe OTP storage for Super Admin authentication
class OtpStore {
  constructor() {
    this.store = new Map();
    // Auto cleanup expired OTPs every 5 minutes (unref prevents hanging test runners and scripts)
    const interval = setInterval(() => this.cleanup(), 5 * 60 * 1000);
    if (interval && interval.unref) {
      interval.unref();
    }
  }

  generateCode() {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  set(email, metadata = {}) {
    const key = (email || '').trim().toLowerCase();
    const code = metadata.code || this.generateCode();
    const ttlMs = metadata.ttlMs || 10 * 60 * 1000; // 10 minutes default
    const expiresAt = Date.now() + ttlMs;

    const record = {
      code,
      expiresAt,
      attempts: 0,
      maxAttempts: 5,
      userId: metadata.userId,
      userRole: metadata.userRole,
      createdAt: Date.now(),
    };

    this.store.set(key, record);
    return { code, expiresAt };
  }

  get(email) {
    const key = (email || '').trim().toLowerCase();
    const record = this.store.get(key);
    if (!record) return null;

    if (Date.now() > record.expiresAt) {
      this.store.delete(key);
      return null;
    }

    return record;
  }

  verify(email, enteredCode) {
    const key = (email || '').trim().toLowerCase();
    const record = this.store.get(key);

    if (!record) {
      return { valid: false, error: 'NO_OTP', message: 'No active OTP verification code found. Please request a new code.' };
    }

    if (Date.now() > record.expiresAt) {
      this.store.delete(key);
      return { valid: false, error: 'EXPIRED', message: 'The verification code has expired. Please request a new code.' };
    }

    if (record.attempts >= record.maxAttempts) {
      this.store.delete(key);
      return { valid: false, error: 'MAX_ATTEMPTS', message: 'Too many incorrect attempts. Please sign in again.' };
    }

    const cleanEntered = (enteredCode || '').toString().trim();
    if (cleanEntered !== record.code) {
      record.attempts += 1;
      const remaining = record.maxAttempts - record.attempts;
      return {
        valid: false,
        error: 'MISMATCH',
        message: `Incorrect verification code. ${remaining} attempt(s) remaining.`,
      };
    }

    // Success! Consume code so it cannot be re-used
    this.store.delete(key);
    return { valid: true, userId: record.userId, userRole: record.userRole };
  }

  delete(email) {
    const key = (email || '').trim().toLowerCase();
    return this.store.delete(key);
  }

  cleanup() {
    const now = Date.now();
    for (const [key, value] of this.store.entries()) {
      if (now > value.expiresAt) {
        this.store.delete(key);
      }
    }
  }
}

const otpStore = new OtpStore();
module.exports = otpStore;
