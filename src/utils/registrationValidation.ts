export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PERSON_NAME_REGEX = /^[A-Za-z][A-Za-z\s.'-]{1,79}$/;
// Indian 10-digit mobile (optional +91 prefix)
export const INDIAN_PHONE_REGEX = /^(?:\+91[\s-]?)?[6-9][0-9]{9}$/;
// Indian 15-character GSTIN (e.g. 36ABCDE1234F1Z5)
export const GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
// Indian 10-character PAN (e.g. ABCDE1234F)
export const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;

export interface RegistrationStep1Values {
  businessName: string;
  ownerName: string;
  ownerEmail: string;
  ownerPhone: string;
  businessAddress: string;
  password: string;
  confirmPassword: string;
  registrationNumber: string;
  panNumber: string;
}

function maskPan(raw: string): string {
  const clean = raw.toUpperCase().replace(/[^A-Z0-9]/g, '');
  let out = '';
  for (const ch of clean) {
    const i = out.length;
    if (i >= 10) break;
    if (i < 5 && /[A-Z]/.test(ch)) out += ch;
    else if (i >= 5 && i < 9 && /[0-9]/.test(ch)) out += ch;
    else if (i === 9 && /[A-Z]/.test(ch)) out += ch;
  }
  return out;
}

function maskGstin(raw: string): string {
  const clean = raw.toUpperCase().replace(/[^A-Z0-9]/g, '');
  let out = '';
  for (const ch of clean) {
    const i = out.length;
    if (i >= 15) break;
    if (i < 2 && /[0-9]/.test(ch)) out += ch;
    else if (i >= 2 && i < 7 && /[A-Z]/.test(ch)) out += ch;
    else if (i >= 7 && i < 11 && /[0-9]/.test(ch)) out += ch;
    else if (i === 11 && /[A-Z]/.test(ch)) out += ch;
    else if (i === 12 && /[1-9A-Z]/.test(ch)) out += ch;
    else if (i === 13 && ch === 'Z') out += ch;
    else if (i === 14 && /[0-9A-Z]/.test(ch)) out += ch;
  }
  return out;
}

export function sanitizeRegistrationField(
  key: keyof RegistrationStep1Values,
  raw: string
): string {
  switch (key) {
    case 'ownerPhone':
      return raw.replace(/[^0-9+\s-]/g, '').slice(0, 14);
    case 'registrationNumber':
      return maskGstin(raw);
    case 'panNumber':
      return maskPan(raw);
    case 'ownerName':
      return raw.replace(/[^A-Za-z\s.'-]/g, '').slice(0, 80);
    case 'password':
    case 'confirmPassword':
      return raw.slice(0, 72);
    default:
      return raw.slice(0, 150);
  }
}

export function validateRegistrationStep1(
  v: RegistrationStep1Values
): string | null {
  if (v.businessName.trim().length < 2) {
    return 'Business / Company Name is required (min 2 characters).';
  }
  if (!PERSON_NAME_REGEX.test(v.ownerName.trim())) {
    return 'Owner Full Name must contain letters only (min 2 characters).';
  }
  if (!EMAIL_REGEX.test(v.ownerEmail.trim())) {
    return 'Please enter a valid work email address (e.g. name@company.com).';
  }
  if (!INDIAN_PHONE_REGEX.test(v.ownerPhone.trim().replace(/\s+/g, ''))) {
    return 'Mobile Number must be a valid 10-digit number starting with 6–9 (optional +91).';
  }
  if (v.businessAddress.trim().length < 6) {
    return 'Business Address is required (min 6 characters).';
  }
  if (v.password.length < 8) {
    return 'Password must be at least 8 characters.';
  }
  if (v.password !== v.confirmPassword) {
    return 'Passwords do not match.';
  }

  const gstin = v.registrationNumber.trim().toUpperCase();
  const pan = v.panNumber.trim().toUpperCase();

  if (gstin && !GSTIN_REGEX.test(gstin)) {
    return 'Invalid GSTIN format. Expected 15 characters (e.g. 36ABCDE1234F1Z5).';
  }
  if (pan && !PAN_REGEX.test(pan)) {
    return 'Invalid PAN format. Expected 10 characters (e.g. ABCDE1234F).';
  }
  if (gstin && pan && gstin.slice(2, 12) !== pan) {
    return 'GSTIN characters 3–12 must match your PAN number.';
  }
  return null;
}
