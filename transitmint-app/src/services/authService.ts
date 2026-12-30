import { UserRole } from '../utils/permissions';
import { sanitizeEmail, sanitizePhone } from '../utils/validation';
import { recordActivity } from './activityLogger';

export interface AuthUser {
  id: string;
  fullName: string;
  firstName: string;
  email: string;
  phone: string;
  role: UserRole;
}

export interface AuthSession {
  token: string;
  user: AuthUser;
  issuedAt: number;
  expiresAt: number;
}

interface StoredAccount {
  user: AuthUser;
  salt: string;
  passwordHash: string;
}

const SESSION_TTL_MS = 60 * 60 * 1000; // 1 hour
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MS = 30 * 1000; // 30 seconds

// Demo-only salted digest helper. Production must verify passwords server-side with Argon2/bcrypt over HTTPS.
function hashPassword(password: string, salt: string): string {
  const input = `${salt}:${password}:transitmint`;
  let h1 = 0x811c9dc5;
  let h2 = 0xdeadbeef;
  for (let i = 0; i < input.length; i += 1) {
    const code = input.charCodeAt(i);
    h1 ^= code;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= code + i;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  return `${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`;
}

function generateRandomHex(length: number): string {
  let out = '';
  for (let i = 0; i < length; i += 1) {
    out += Math.floor(Math.random() * 16).toString(16);
  }
  return out;
}

const accounts = new Map<string, StoredAccount>();
let activeSession: AuthSession | null = null;
let failedAttempts = 0;
let lockedUntil = 0;

function seedDemoAccount(): void {
  const adminEmail = 'aarav@transitmint.app';
  const adminSalt = 'demo-salt-8842';
  accounts.set(adminEmail, {
    user: {
      id: 'usr-admin-01',
      fullName: 'Aarav Nair',
      firstName: 'Aarav',
      email: adminEmail,
      phone: '+919876543210',
      role: 'admin',
    },
    salt: adminSalt,
    passwordHash: hashPassword('Mint@2026', adminSalt),
  });

  const userEmail = 'priya@transitmint.app';
  const userSalt = 'demo-salt-4410';
  accounts.set(userEmail, {
    user: {
      id: 'usr-staff-02',
      fullName: 'Priya Menon',
      firstName: 'Priya',
      email: userEmail,
      phone: '+919876501234',
      role: 'user',
    },
    salt: userSalt,
    passwordHash: hashPassword('User@2026', userSalt),
  });
}

seedDemoAccount();

function createSession(user: AuthUser): AuthSession {
  const now = Date.now();
  const session: AuthSession = {
    token: `tm_sess_${generateRandomHex(24)}`,
    user,
    issuedAt: now,
    expiresAt: now + SESSION_TTL_MS,
  };
  activeSession = session;
  return session;
}

export function getActiveSession(): AuthSession | null {
  if (!activeSession) return null;
  if (Date.now() > activeSession.expiresAt) {
    activeSession = null;
    return null;
  }
  return activeSession;
}

export function getRemainingLockoutSeconds(): number {
  const remaining = lockedUntil - Date.now();
  return remaining > 0 ? Math.ceil(remaining / 1000) : 0;
}

export function registerAccount(input: {
  fullName: string;
  email: string;
  phone: string;
  password: string;
}): { ok: true; session: AuthSession } | { ok: false; error: string } {
  const email = sanitizeEmail(input.email);
  if (accounts.has(email)) {
    return { ok: false, error: 'An account with this email already exists.' };
  }

  const fullName = input.fullName.trim();
  const user: AuthUser = {
    id: `usr-${generateRandomHex(8)}`,
    fullName,
    firstName: fullName.split(' ')[0] ?? fullName,
    email,
    phone: sanitizePhone(input.phone),
    role: 'user',
  };

  const salt = generateRandomHex(12);
  accounts.set(email, {
    user,
    salt,
    passwordHash: hashPassword(input.password, salt),
  });

  failedAttempts = 0;
  lockedUntil = 0;
  recordActivity({
    category: 'auth',
    action: 'User Registered',
    details: `Created account for ${user.fullName} (${user.email}).`,
    actor: user.fullName,
  });
  return { ok: true, session: createSession(user) };
}

export function loginAccount(
  emailInput: string,
  password: string
): { ok: true; session: AuthSession } | { ok: false; error: string; lockoutSeconds?: number } {
  const lockSec = getRemainingLockoutSeconds();
  if (lockSec > 0) {
    return {
      ok: false,
      error: `Too many failed attempts. Try again in ${lockSec}s.`,
      lockoutSeconds: lockSec,
    };
  }

  const email = sanitizeEmail(emailInput);
  const record = accounts.get(email);

  if (!record || hashPassword(password, record.salt) !== record.passwordHash) {
    failedAttempts += 1;
    if (failedAttempts >= MAX_FAILED_ATTEMPTS) {
      lockedUntil = Date.now() + LOCKOUT_MS;
      failedAttempts = 0;
      return {
        ok: false,
        error: 'Too many failed attempts. Account temporarily locked for 30s.',
        lockoutSeconds: 30,
      };
    }
    return {
      ok: false,
      error: 'Invalid email or password.',
    };
  }

  failedAttempts = 0;
  lockedUntil = 0;
  recordActivity({
    category: 'auth',
    action: 'User Signed In',
    details: `Authenticated session started for ${record.user.email}.`,
    actor: record.user.fullName,
  });
  return { ok: true, session: createSession(record.user) };
}

export function logoutSession(): void {
  const actor = activeSession?.user.fullName ?? 'User';
  const email = activeSession?.user.email ?? 'unknown';
  activeSession = null;
  recordActivity({
    category: 'auth',
    action: 'User Signed Out',
    details: `Ended session for ${email}.`,
    actor,
  });
}
