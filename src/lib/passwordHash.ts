import crypto from 'node:crypto';

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt$${salt}$${hash}`;
}

export function verifyPassword(
  password: string,
  storedHash?: string | null
): boolean {
  if (!storedHash || !storedHash.startsWith('scrypt$')) return false;
  const parts = storedHash.split('$');
  if (parts.length !== 3) return false;
  const [, salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  const actual = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (actual.length !== expected.length) return false;
  return crypto.timingSafeEqual(actual, expected);
}

export function hashInviteToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

export function stripEmployeeSecrets<
  T extends { passwordHash?: string; inviteTokenHash?: string }
>(employees: T[]): Omit<T, 'passwordHash' | 'inviteTokenHash'>[] {
  return employees.map(
    ({ passwordHash: _p, inviteTokenHash: _t, ...rest }) => rest
  );
}

export function stripTenantSecrets<
  T extends { ownerActivationTokenHash?: string }
>(tenants: T[]): Omit<T, 'ownerActivationTokenHash'>[] {
  return tenants.map(({ ownerActivationTokenHash: _tok, ...rest }) => rest);
}
