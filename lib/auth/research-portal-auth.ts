/**
 * SECURE RESEARCH PORTAL AUTHENTICATION
 * =====================================
 *
 * DARPA-grade authentication system for Agile Defense Systems research portal.
 * Implements role-based access control with classification levels.
 *
 * Organization: Agile Defense Systems LLC
 * Contact: research@dnalang.dev
 */

import crypto from 'crypto';
import { ClassificationLevel, UserRole, CLASSIFICATION_HIERARCHY, DEFAULT_PERMISSIONS } from '../mesh/sovereign-mesh-protocol';

// ═══════════════════════════════════════════════════════════════════════════════
// AUTH CONSTANTS
// ═══════════════════════════════════════════════════════════════════════════════

export const AUTH_CONSTANTS = {
  // Password hashing
  SALT_ROUNDS: 12,
  HASH_ALGORITHM: 'sha3-512',
  KEY_LENGTH: 64,

  // JWT-like tokens (stateless)
  TOKEN_EXPIRY: 86400000,      // 24 hours
  REFRESH_EXPIRY: 604800000,   // 7 days
  TOKEN_ALGORITHM: 'HS256',

  // Session
  SESSION_TIMEOUT: 3600000,    // 1 hour
  MAX_FAILED_LOGINS: 5,
  LOCKOUT_DURATION: 900000,    // 15 minutes

  // MFA
  MFA_CODE_LENGTH: 6,
  MFA_WINDOW: 30000,           // 30 seconds
} as const;

// ═══════════════════════════════════════════════════════════════════════════════
// USER TYPES
// ═══════════════════════════════════════════════════════════════════════════════

export interface PortalUser {
  user_id: string;
  email: string;
  password_hash: string;
  salt: string;

  // Profile
  profile: {
    first_name: string;
    last_name: string;
    organization: string;
    title?: string;
    phone?: string;
  };

  // Access control
  role: UserRole;
  clearance: ClassificationLevel;
  permissions: string[];

  // Defense contractor info
  defense_contractor?: {
    cage_code?: string;
    uei?: string;
    dfars_compliant: boolean;
    last_verification: number;
  };

  // Status
  status: 'ACTIVE' | 'INACTIVE' | 'LOCKED' | 'PENDING_VERIFICATION';
  email_verified: boolean;
  mfa_enabled: boolean;
  mfa_secret?: string;

  // Tracking
  created: number;
  updated: number;
  last_login?: number;
  failed_logins: number;
  lockout_until?: number;

  // API access
  api_keys: APIKey[];
}

export interface APIKey {
  key_id: string;
  key_hash: string;
  name: string;
  permissions: string[];
  created: number;
  expires?: number;
  last_used?: number;
}

export interface Session {
  session_id: string;
  user_id: string;
  created: number;
  expires: number;
  ip_address?: string;
  user_agent?: string;
  coherence?: {
    lambda: number;
    phi: number;
    gamma: number;
  };
}

export interface AuthToken {
  token: string;
  type: 'access' | 'refresh';
  expires: number;
  user_id: string;
  role: UserRole;
  clearance: ClassificationLevel;
}

// ═══════════════════════════════════════════════════════════════════════════════
// IN-MEMORY STORE (Production would use database)
// ═══════════════════════════════════════════════════════════════════════════════

const users: Map<string, PortalUser> = new Map();
const sessions: Map<string, Session> = new Map();
const emailIndex: Map<string, string> = new Map();

// Initialize with master admin
function initializeMasterAdmin() {
  const masterId = 'user_master_admin';
  if (!users.has(masterId)) {
    const salt = crypto.randomBytes(32).toString('hex');
    const passwordHash = hashPassword('CHANGE_ME_IMMEDIATELY', salt);

    const masterAdmin: PortalUser = {
      user_id: masterId,
      email: 'research@dnalang.dev',
      password_hash: passwordHash,
      salt,
      profile: {
        first_name: 'Devin',
        last_name: 'Davis',
        organization: 'Agile Defense Systems LLC',
        title: 'Principal Researcher',
      },
      role: 'MASTER_ADMIN',
      clearance: 'TS_SCI',
      permissions: [
        'manage_users',
        'view_all_research',
        'upload_research',
        'manage_classifications',
        'access_darpa_portal',
        'mine_qbyte',
        'trade_quantum_coin',
        'manage_mesh_nodes',
        'view_audit_logs',
        'system_admin',
      ],
      defense_contractor: {
        dfars_compliant: true,
        last_verification: Date.now(),
      },
      status: 'ACTIVE',
      email_verified: true,
      mfa_enabled: false,
      created: Date.now(),
      updated: Date.now(),
      failed_logins: 0,
      api_keys: [],
    };

    users.set(masterId, masterAdmin);
    emailIndex.set('research@dnalang.dev', masterId);
  }
}

// Initialize on module load
initializeMasterAdmin();

// ═══════════════════════════════════════════════════════════════════════════════
// PASSWORD FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════════

function hashPassword(password: string, salt: string): string {
  return crypto.pbkdf2Sync(
    password,
    salt,
    100000,
    AUTH_CONSTANTS.KEY_LENGTH,
    'sha512'
  ).toString('hex');
}

function verifyPassword(password: string, hash: string, salt: string): boolean {
  const computed = hashPassword(password, salt);
  return crypto.timingSafeEqual(Buffer.from(computed), Buffer.from(hash));
}

function generateSecureToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

// ═══════════════════════════════════════════════════════════════════════════════
// AUTH FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════════

export async function registerUser(data: {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  organization: string;
  role?: UserRole;
}): Promise<{ success: boolean; user_id?: string; error?: string }> {
  // Check if email exists
  if (emailIndex.has(data.email.toLowerCase())) {
    return { success: false, error: 'Email already registered' };
  }

  // Validate password strength
  if (data.password.length < 12) {
    return { success: false, error: 'Password must be at least 12 characters' };
  }

  const user_id = `user_${crypto.randomBytes(16).toString('hex')}`;
  const salt = crypto.randomBytes(32).toString('hex');
  const password_hash = hashPassword(data.password, salt);

  const user: PortalUser = {
    user_id,
    email: data.email.toLowerCase(),
    password_hash,
    salt,
    profile: {
      first_name: data.first_name,
      last_name: data.last_name,
      organization: data.organization,
    },
    role: data.role || 'PUBLIC',
    clearance: 'UNCLASSIFIED',
    permissions: [...(DEFAULT_PERMISSIONS[data.role || 'PUBLIC'] ? Object.entries(DEFAULT_PERMISSIONS[data.role || 'PUBLIC']).filter(([_, v]) => v).map(([k]) => k) : [])],
    status: 'PENDING_VERIFICATION',
    email_verified: false,
    mfa_enabled: false,
    created: Date.now(),
    updated: Date.now(),
    failed_logins: 0,
    api_keys: [],
  };

  users.set(user_id, user);
  emailIndex.set(data.email.toLowerCase(), user_id);

  return { success: true, user_id };
}

export async function login(email: string, password: string): Promise<{
  success: boolean;
  token?: AuthToken;
  session?: Session;
  user?: Partial<PortalUser>;
  error?: string;
}> {
  const userId = emailIndex.get(email.toLowerCase());
  if (!userId) {
    return { success: false, error: 'Invalid credentials' };
  }

  const user = users.get(userId);
  if (!user) {
    return { success: false, error: 'Invalid credentials' };
  }

  // Check lockout
  if (user.lockout_until && Date.now() < user.lockout_until) {
    const remaining = Math.ceil((user.lockout_until - Date.now()) / 60000);
    return { success: false, error: `Account locked. Try again in ${remaining} minutes` };
  }

  // Verify password
  if (!verifyPassword(password, user.password_hash, user.salt)) {
    user.failed_logins++;
    if (user.failed_logins >= AUTH_CONSTANTS.MAX_FAILED_LOGINS) {
      user.lockout_until = Date.now() + AUTH_CONSTANTS.LOCKOUT_DURATION;
    }
    user.updated = Date.now();
    return { success: false, error: 'Invalid credentials' };
  }

  // Check status
  if (user.status === 'LOCKED') {
    return { success: false, error: 'Account is locked. Contact administrator.' };
  }

  if (user.status === 'INACTIVE') {
    return { success: false, error: 'Account is inactive' };
  }

  // Reset failed logins
  user.failed_logins = 0;
  user.lockout_until = undefined;
  user.last_login = Date.now();
  user.updated = Date.now();

  // Create session
  const session: Session = {
    session_id: `session_${generateSecureToken()}`,
    user_id: userId,
    created: Date.now(),
    expires: Date.now() + AUTH_CONSTANTS.SESSION_TIMEOUT,
  };
  sessions.set(session.session_id, session);

  // Create token
  const token: AuthToken = {
    token: generateSecureToken(),
    type: 'access',
    expires: Date.now() + AUTH_CONSTANTS.TOKEN_EXPIRY,
    user_id: userId,
    role: user.role,
    clearance: user.clearance,
  };

  return {
    success: true,
    token,
    session,
    user: {
      user_id: user.user_id,
      email: user.email,
      profile: user.profile,
      role: user.role,
      clearance: user.clearance,
      permissions: user.permissions,
    },
  };
}

export async function validateSession(sessionId: string): Promise<{
  valid: boolean;
  user?: PortalUser;
  error?: string;
}> {
  const session = sessions.get(sessionId);
  if (!session) {
    return { valid: false, error: 'Session not found' };
  }

  if (Date.now() > session.expires) {
    sessions.delete(sessionId);
    return { valid: false, error: 'Session expired' };
  }

  const user = users.get(session.user_id);
  if (!user || user.status !== 'ACTIVE') {
    return { valid: false, error: 'User not active' };
  }

  // Extend session
  session.expires = Date.now() + AUTH_CONSTANTS.SESSION_TIMEOUT;

  return { valid: true, user };
}

export async function logout(sessionId: string): Promise<{ success: boolean }> {
  sessions.delete(sessionId);
  return { success: true };
}

// ═══════════════════════════════════════════════════════════════════════════════
// USER MANAGEMENT
// ═══════════════════════════════════════════════════════════════════════════════

export async function getUser(userId: string): Promise<PortalUser | undefined> {
  return users.get(userId);
}

export async function getUserByEmail(email: string): Promise<PortalUser | undefined> {
  const userId = emailIndex.get(email.toLowerCase());
  return userId ? users.get(userId) : undefined;
}

export async function updateUser(
  userId: string,
  updates: Partial<Pick<PortalUser, 'profile' | 'role' | 'clearance' | 'permissions' | 'status' | 'mfa_enabled'>>
): Promise<{ success: boolean; error?: string }> {
  const user = users.get(userId);
  if (!user) {
    return { success: false, error: 'User not found' };
  }

  if (updates.profile) user.profile = { ...user.profile, ...updates.profile };
  if (updates.role) user.role = updates.role;
  if (updates.clearance) user.clearance = updates.clearance;
  if (updates.permissions) user.permissions = updates.permissions;
  if (updates.status) user.status = updates.status;
  if (updates.mfa_enabled !== undefined) user.mfa_enabled = updates.mfa_enabled;

  user.updated = Date.now();

  return { success: true };
}

export async function listUsers(filter?: {
  role?: UserRole;
  clearance?: ClassificationLevel;
  status?: PortalUser['status'];
}): Promise<Partial<PortalUser>[]> {
  let result = Array.from(users.values());

  if (filter?.role) {
    result = result.filter(u => u.role === filter.role);
  }
  if (filter?.clearance) {
    result = result.filter(u => CLASSIFICATION_HIERARCHY[u.clearance] >= CLASSIFICATION_HIERARCHY[filter.clearance!]);
  }
  if (filter?.status) {
    result = result.filter(u => u.status === filter.status);
  }

  return result.map(u => ({
    user_id: u.user_id,
    email: u.email,
    profile: u.profile,
    role: u.role,
    clearance: u.clearance,
    status: u.status,
    last_login: u.last_login,
    created: u.created,
  }));
}

// ═══════════════════════════════════════════════════════════════════════════════
// API KEY MANAGEMENT
// ═══════════════════════════════════════════════════════════════════════════════

export async function createAPIKey(
  userId: string,
  name: string,
  permissions: string[],
  expiresInDays?: number
): Promise<{ success: boolean; key?: string; key_id?: string; error?: string }> {
  const user = users.get(userId);
  if (!user) {
    return { success: false, error: 'User not found' };
  }

  const rawKey = `ads_${generateSecureToken()}`;
  const keyHash = crypto.createHash('sha256').update(rawKey).digest('hex');
  const key_id = `key_${crypto.randomBytes(8).toString('hex')}`;

  const apiKey: APIKey = {
    key_id,
    key_hash: keyHash,
    name,
    permissions,
    created: Date.now(),
    expires: expiresInDays ? Date.now() + (expiresInDays * 86400000) : undefined,
  };

  user.api_keys.push(apiKey);
  user.updated = Date.now();

  // Return the raw key only once
  return { success: true, key: rawKey, key_id };
}

export async function validateAPIKey(apiKey: string): Promise<{
  valid: boolean;
  user?: PortalUser;
  permissions?: string[];
  error?: string;
}> {
  const keyHash = crypto.createHash('sha256').update(apiKey).digest('hex');

  for (const user of users.values()) {
    const key = user.api_keys.find(k => k.key_hash === keyHash);
    if (key) {
      if (key.expires && Date.now() > key.expires) {
        return { valid: false, error: 'API key expired' };
      }
      key.last_used = Date.now();
      return { valid: true, user, permissions: key.permissions };
    }
  }

  return { valid: false, error: 'Invalid API key' };
}

// ═══════════════════════════════════════════════════════════════════════════════
// CLASSIFICATION ACCESS CHECK
// ═══════════════════════════════════════════════════════════════════════════════

export function canAccessClassification(
  userClearance: ClassificationLevel,
  resourceClassification: ClassificationLevel
): boolean {
  return CLASSIFICATION_HIERARCHY[userClearance] >= CLASSIFICATION_HIERARCHY[resourceClassification];
}

export function hasPermission(user: PortalUser, permission: string): boolean {
  return user.permissions.includes(permission) || user.role === 'MASTER_ADMIN';
}

// ═══════════════════════════════════════════════════════════════════════════════
// EXPORT
// ═══════════════════════════════════════════════════════════════════════════════

export default {
  AUTH_CONSTANTS,
  registerUser,
  login,
  validateSession,
  logout,
  getUser,
  getUserByEmail,
  updateUser,
  listUsers,
  createAPIKey,
  validateAPIKey,
  canAccessClassification,
  hasPermission,
};
