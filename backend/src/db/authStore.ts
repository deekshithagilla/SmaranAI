import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { v4 as uuidv4 } from 'uuid';
import { config } from '../config.js';

export interface StoredUserRecord {
  id: string;
  name: string;
  email: string;
  role: string;
  team: string;
  passwordSalt: string;
  passwordHash: string;
  createdAt: string;
  updatedAt: string;
}

export interface PublicUserProfile {
  id: string;
  name: string;
  email: string;
  role: string;
  team: string;
}

export class AuthError extends Error {
  public readonly statusCode: number;
  constructor(message: string, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
  }
}

function resolveUsersFile(): string {
  const backendDataDir = path.resolve(process.cwd(), 'backend/data');
  if (fs.existsSync(backendDataDir)) {
    return path.resolve(backendDataDir, 'users.json');
  }
  const localDataDir = path.resolve(process.cwd(), 'data');
  return path.resolve(localDataDir, 'users.json');
}

const USERS_FILE = resolveUsersFile();
const TOKEN_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

function getAuthSecret(): string {
  if (process.env.AUTH_SECRET && process.env.AUTH_SECRET.trim().length >= 16) {
    return process.env.AUTH_SECRET.trim();
  }
  return crypto
    .createHash('sha256')
    .update(`smaranai:${config.hindsightBankId}:${config.hindsightApiKey || 'local-secret'}`)
    .digest('hex');
}

function toPublicUser(record: StoredUserRecord): PublicUserProfile {
  return {
    id: record.id,
    name: record.name,
    email: record.email,
    role: record.role,
    team: record.team,
  };
}

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function verifyPasswordHash(password: string, salt: string, storedHex: string): boolean {
  const derived = crypto.scryptSync(password, salt, 64);
  const stored = Buffer.from(storedHex, 'hex');
  if (derived.length !== stored.length) return false;
  return crypto.timingSafeEqual(derived, stored);
}

export class AuthStore {
  private usersByEmail: Map<string, StoredUserRecord> = new Map();

  constructor() {
    this.load();
  }

  private load() {
    const dir = path.dirname(USERS_FILE);
    if (!fs.existsSync(dir)) {
      try {
        fs.mkdirSync(dir, { recursive: true });
      } catch (err) {
        console.error('[AuthStore] Failed to create data dir:', err);
      }
    }

    if (fs.existsSync(USERS_FILE)) {
      try {
        const raw = fs.readFileSync(USERS_FILE, 'utf-8');
        const list: StoredUserRecord[] = JSON.parse(raw);
        for (const u of list) {
          this.usersByEmail.set(u.email.toLowerCase(), u);
        }
      } catch {
        console.warn('[AuthStore] Failed to parse users.json, starting fresh.');
      }
    }
  }

  private persist() {
    try {
      const dir = path.dirname(USERS_FILE);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(
        USERS_FILE,
        JSON.stringify(Array.from(this.usersByEmail.values()), null, 2),
        'utf-8'
      );
    } catch (err) {
      console.error('[AuthStore] Failed to write users.json:', err);
    }
  }

  public issueToken(user: StoredUserRecord): string {
    const payload = Buffer.from(
      JSON.stringify({
        sub: user.id,
        email: user.email,
        exp: Date.now() + TOKEN_TTL_MS,
      })
    ).toString('base64url');
    const sig = crypto
      .createHmac('sha256', getAuthSecret())
      .update(payload)
      .digest('base64url');
    return `${payload}.${sig}`;
  }

  public verifyToken(token: string): PublicUserProfile | null {
    if (!token || !token.includes('.')) return null;
    const [payload, sig] = token.split('.');
    if (!payload || !sig) return null;

    const expectedSig = crypto
      .createHmac('sha256', getAuthSecret())
      .update(payload)
      .digest('base64url');

    const sigBuf = Buffer.from(sig);
    const expectedBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
      return null;
    }

    try {
      const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf-8'));
      if (!decoded?.email || !decoded?.exp || Date.now() > Number(decoded.exp)) {
        return null;
      }
      const user = this.usersByEmail.get(String(decoded.email).toLowerCase());
      if (!user || user.id !== decoded.sub) {
        return null;
      }
      return toPublicUser(user);
    } catch {
      return null;
    }
  }

  public signup(input: {
    name: string;
    email: string;
    password: string;
    role?: string;
    team?: string;
  }): { user: PublicUserProfile; token: string } {
    const normalizedEmail = (input.email || '').trim().toLowerCase();
    const cleanName = (input.name || '').trim();
    const rawPassword = input.password || '';

    if (cleanName.length < 2) {
      throw new AuthError('Please enter your full name (at least 2 characters).', 400);
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      throw new AuthError('Please enter a valid work email address.', 400);
    }
    if (rawPassword.length < 6) {
      throw new AuthError('Password must be at least 6 characters long.', 400);
    }
    if (this.usersByEmail.has(normalizedEmail)) {
      throw new AuthError(
        'An account with this email already exists. Please sign in instead.',
        409
      );
    }

    const now = new Date().toISOString();
    const salt = crypto.randomBytes(16).toString('hex');
    const record: StoredUserRecord = {
      id: `usr-${uuidv4().slice(0, 8)}`,
      name: cleanName,
      email: normalizedEmail,
      role: (input.role || '').trim() || 'Software Engineer',
      team: (input.team || '').trim() || 'Product Engineering',
      passwordSalt: salt,
      passwordHash: hashPassword(rawPassword, salt),
      createdAt: now,
      updatedAt: now,
    };

    this.usersByEmail.set(normalizedEmail, record);
    this.persist();

    return {
      user: toPublicUser(record),
      token: this.issueToken(record),
    };
  }

  public login(input: {
    email: string;
    password: string;
  }): { user: PublicUserProfile; token: string } {
    const normalizedEmail = (input.email || '').trim().toLowerCase();
    const rawPassword = input.password || '';

    if (!normalizedEmail || !rawPassword) {
      throw new AuthError('Please enter both your email and password.', 400);
    }

    const record = this.usersByEmail.get(normalizedEmail);
    if (!record || !verifyPasswordHash(rawPassword, record.passwordSalt, record.passwordHash)) {
      throw new AuthError(
        'Invalid email or password. Please check your credentials or create an account.',
        401
      );
    }

    return {
      user: toPublicUser(record),
      token: this.issueToken(record),
    };
  }

  public updateProfile(
    email: string,
    updates: { name?: string; role?: string; team?: string }
  ): PublicUserProfile {
    const record = this.usersByEmail.get(email.toLowerCase());
    if (!record) {
      throw new AuthError('User account not found.', 404);
    }

    if (updates.name && updates.name.trim().length >= 2) {
      record.name = updates.name.trim();
    }
    if (updates.role !== undefined) {
      record.role = updates.role.trim() || 'Team Member';
    }
    if (updates.team !== undefined) {
      record.team = updates.team.trim() || 'Engineering';
    }
    record.updatedAt = new Date().toISOString();

    this.usersByEmail.set(record.email, record);
    this.persist();
    return toPublicUser(record);
  }

  public removeByEmail(email: string): void {
    const normalized = email.trim().toLowerCase();
    if (this.usersByEmail.delete(normalized)) {
      this.persist();
    }
  }
}

export const authStore = new AuthStore();
