export function normalizeMobile(raw) {
  return (raw || '').replace(/[\s\-+]/g, '').replace(/^88/, '');
}

export function validateStudentName(rawName) {
  const name = (rawName || '').trim();
  if (name.length < 3) {
    return { valid: false, message: 'নাম কমপক্ষে ৩ অক্ষরের হতে হবে।' };
  }
  if (/^\d+$/.test(name)) {
    return { valid: false, message: 'নামে শুধু সংখ্যা দেওয়া যাবে না। সঠিক নাম লিখুন।' };
  }
  if (/^(.)\1{2,}$/.test(name.replace(/\s+/g, ''))) {
    return { valid: false, message: 'অনুগ্রহ করে আপনার সঠিক নাম লিখুন।' };
  }
  const hasLetter = /[a-zA-Z\u0980-\u09FF]/.test(name);
  if (!hasLetter) {
    return { valid: false, message: 'সঠিক বাংলা বা ইংরেজি নাম লিখুন।' };
  }
  return { valid: true, value: name };
}

export function validateBDMobile(rawMobile) {
  const mobile = normalizeMobile(rawMobile);
  if (!/^01[3-9]\d{8}$/.test(mobile)) {
    return {
      valid: false,
      message: 'সঠিক ১১ সংখ্যার বাংলাদেশি মোবাইল নম্বর দিন (যেমন: 017XXXXXXXX)।',
    };
  }
  return { valid: true, value: mobile };
}

export function validateEmail(rawEmail) {
  const email = (rawEmail || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return {
      valid: false,
      message: 'সঠিক ইমেইল / জিমেইল ঠিকানা লিখুন (যেমন: name@gmail.com)।',
    };
  }
  return { valid: true, value: email };
}

const OTP_COOLDOWN_KEY = 'cp_otp_cooldown_until';
export const OTP_COOLDOWN_SECONDS = 120;

export function getRemainingOtpCooldown() {
  try {
    const until = Number(localStorage.getItem(OTP_COOLDOWN_KEY) || '0');
    return Math.max(0, Math.ceil((until - Date.now()) / 1000));
  } catch {
    return 0;
  }
}

export function startOtpCooldown(seconds = OTP_COOLDOWN_SECONDS) {
  try {
    localStorage.setItem(OTP_COOLDOWN_KEY, String(Date.now() + seconds * 1000));
  } catch {
    // Ignore storage quota errors
  }
  return seconds;
}
