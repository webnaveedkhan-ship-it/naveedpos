const crypto = require('crypto');
const mongoose = require('mongoose');
const Otp = require('../models/Otp');

const DEFAULT_OTP_TTL_MS = 10 * 60 * 1000; // 10 minutes
const DEFAULT_MAX_ATTEMPTS = 5;
const RESEND_COOLDOWN_MS = 60 * 1000; // 60 seconds

const isMongoReady = () =>
  !global.useMemoryStore && mongoose.connection && mongoose.connection.readyState === 1;

const getOtpSecret = () =>
  process.env.OTP_SECRET ||
  process.env.JWT_SECRET ||
  'naveedpos_super_secret_jwt_key_2026_production';

const hashOtp = (email, code, purpose = 'SUPERADMIN_OTP') => {
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanCode = String(code || '').trim();
  return crypto
    .createHmac('sha256', getOtpSecret())
    .update(`${purpose}:${cleanEmail}:${cleanCode}`)
    .digest('hex');
};

const timingSafeEqualHex = (hexA, hexB) => {
  if (!hexA || !hexB || hexA.length !== hexB.length) return false;
  try {
    return crypto.timingSafeEqual(Buffer.from(hexA, 'hex'), Buffer.from(hexB, 'hex'));
  } catch {
    return false;
  }
};

// Hashed OTP manager backed by MongoDB when connected, with in-memory fallback
class OtpStore {
  constructor() {
    this.store = new Map();
    const interval = setInterval(() => this.cleanup(), 5 * 60 * 1000);
    if (interval && interval.unref) {
      interval.unref();
    }
  }

  generateCode() {
    return crypto.randomInt(100000, 1000000).toString();
  }

  set(email, metadata = {}) {
    const key = (email || '').trim().toLowerCase();
    const purpose = metadata.purpose || 'SUPERADMIN_OTP';
    const code = metadata.code || this.generateCode();
    const ttlMs = metadata.ttlMs || DEFAULT_OTP_TTL_MS;
    const expiresAt = Date.now() + ttlMs;
    const otpHash = hashOtp(key, code, purpose);

    const record = {
      otpHash,
      purpose,
      expiresAt,
      attempts: 0,
      maxAttempts: metadata.maxAttempts || DEFAULT_MAX_ATTEMPTS,
      userId: metadata.userId || null,
      userRole: metadata.userRole || 'SUPER_ADMIN',
      lastSentAt: Date.now(),
      createdAt: Date.now(),
    };

    this.store.set(`${purpose}:${key}`, record);
    return { code, expiresAt };
  }

  async createAsync(email, metadata = {}) {
    const key = (email || '').trim().toLowerCase();
    const purpose = metadata.purpose || 'SUPERADMIN_OTP';
    const code = metadata.code || this.generateCode();
    const ttlMs = metadata.ttlMs || DEFAULT_OTP_TTL_MS;
    const expiresAt = new Date(Date.now() + ttlMs);
    const otpHash = hashOtp(key, code, purpose);

    if (isMongoReady()) {
      await Otp.deleteMany({ email: key, purpose });
      await Otp.create({
        email: key,
        purpose,
        otpHash,
        userId: metadata.userId || null,
        userRole: metadata.userRole || 'SUPER_ADMIN',
        attempts: 0,
        maxAttempts: metadata.maxAttempts || DEFAULT_MAX_ATTEMPTS,
        lastSentAt: new Date(),
        expiresAt,
      });
    } else {
      this.set(key, { ...metadata, code, ttlMs, purpose });
    }

    return { code, expiresAt: expiresAt.getTime() };
  }

  async checkResendCooldownAsync(email, purpose = 'SUPERADMIN_OTP') {
    const key = (email || '').trim().toLowerCase();
    let lastSentMs = 0;

    if (isMongoReady()) {
      const existing = await Otp.findOne({ email: key, purpose }).sort({ createdAt: -1 });
      if (existing && existing.lastSentAt) {
        lastSentMs = new Date(existing.lastSentAt).getTime();
      }
    } else {
      const existing = this.store.get(`${purpose}:${key}`);
      if (existing && existing.lastSentAt) {
        lastSentMs = existing.lastSentAt;
      }
    }

    if (lastSentMs > 0) {
      const elapsed = Date.now() - lastSentMs;
      if (elapsed < RESEND_COOLDOWN_MS) {
        return {
          allowed: false,
          retryAfterSeconds: Math.ceil((RESEND_COOLDOWN_MS - elapsed) / 1000),
        };
      }
    }

    return { allowed: true, retryAfterSeconds: 0 };
  }

  verify(email, enteredCode, purpose = 'SUPERADMIN_OTP') {
    const key = (email || '').trim().toLowerCase();
    const mapKey = `${purpose}:${key}`;
    const record = this.store.get(mapKey);

    if (!record) {
      return {
        valid: false,
        error: 'NO_OTP',
        message: 'No active OTP verification code found. Please request a new code.',
      };
    }

    if (Date.now() > record.expiresAt) {
      this.store.delete(mapKey);
      return {
        valid: false,
        error: 'EXPIRED',
        message: 'The verification code has expired. Please request a new code.',
      };
    }

    if (record.attempts >= record.maxAttempts) {
      this.store.delete(mapKey);
      return {
        valid: false,
        error: 'MAX_ATTEMPTS',
        message: 'Too many incorrect attempts. Please sign in again.',
      };
    }

    const candidateHash = hashOtp(key, enteredCode, purpose);
    if (!timingSafeEqualHex(candidateHash, record.otpHash)) {
      record.attempts += 1;
      const remaining = Math.max(0, record.maxAttempts - record.attempts);
      if (remaining === 0) {
        this.store.delete(mapKey);
        return {
          valid: false,
          error: 'MAX_ATTEMPTS',
          message: 'Too many incorrect attempts. Please sign in again.',
        };
      }
      return {
        valid: false,
        error: 'MISMATCH',
        message: `Incorrect verification code. ${remaining} attempt(s) remaining.`,
      };
    }

    this.store.delete(mapKey);
    return { valid: true, userId: record.userId, userRole: record.userRole };
  }

  async verifyAsync(email, enteredCode, purpose = 'SUPERADMIN_OTP') {
    const key = (email || '').trim().toLowerCase();

    if (!isMongoReady()) {
      return this.verify(key, enteredCode, purpose);
    }

    const record = await Otp.findOne({ email: key, purpose }).sort({ createdAt: -1 });
    if (!record) {
      return {
        valid: false,
        error: 'NO_OTP',
        message: 'No active OTP verification code found or code has expired. Please request a new code.',
      };
    }

    if (Date.now() > new Date(record.expiresAt).getTime()) {
      await Otp.deleteMany({ email: key, purpose });
      return {
        valid: false,
        error: 'EXPIRED',
        message: 'The verification code has expired. Please request a new code.',
      };
    }

    if (record.attempts >= record.maxAttempts) {
      await Otp.deleteMany({ email: key, purpose });
      return {
        valid: false,
        error: 'MAX_ATTEMPTS',
        message: 'Too many incorrect attempts. Please sign in again.',
      };
    }

    const candidateHash = hashOtp(key, enteredCode, purpose);
    if (!timingSafeEqualHex(candidateHash, record.otpHash)) {
      record.attempts += 1;
      const remaining = Math.max(0, record.maxAttempts - record.attempts);
      if (remaining === 0) {
        await Otp.deleteMany({ email: key, purpose });
        return {
          valid: false,
          error: 'MAX_ATTEMPTS',
          message: 'Too many incorrect attempts. Please sign in again.',
        };
      }
      await record.save();
      return {
        valid: false,
        error: 'MISMATCH',
        message: `Incorrect verification code. ${remaining} attempt(s) remaining.`,
      };
    }

    await Otp.deleteMany({ email: key, purpose });
    return { valid: true, userId: record.userId, userRole: record.userRole };
  }

  delete(email, purpose = 'SUPERADMIN_OTP') {
    const key = (email || '').trim().toLowerCase();
    return this.store.delete(`${purpose}:${key}`);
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
