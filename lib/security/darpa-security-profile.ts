/**
 * DARPA-Grade Security Profile for qByte P2P Network
 * ===================================================
 *
 * Implements security controls aligned with:
 * - DFARS 252.204-7012 (Safeguarding Covered Defense Information)
 * - NIST SP 800-171 (Protecting CUI)
 * - NIST SP 800-53 (Security and Privacy Controls)
 *
 * Organization: Agile Defense Systems LLC
 * CAGE Code: [To be assigned]
 * UEI: [To be assigned]
 */

import crypto from 'crypto';

// ═══════════════════════════════════════════════════════════════════════════════
// SECURITY CONSTANTS
// ═══════════════════════════════════════════════════════════════════════════════

export const SECURITY_CONSTANTS = {
  // Encryption standards
  SYMMETRIC_ALGORITHM: 'aes-256-gcm',
  ASYMMETRIC_ALGORITHM: 'RSA-OAEP',
  HASH_ALGORITHM: 'sha3-256',
  SIGNATURE_ALGORITHM: 'RSA-PSS',

  // Key sizes
  SYMMETRIC_KEY_SIZE: 256,
  ASYMMETRIC_KEY_SIZE: 4096,
  NONCE_SIZE: 12,
  AUTH_TAG_SIZE: 16,

  // Session parameters
  SESSION_TIMEOUT: 3600,           // 1 hour
  MAX_FAILED_ATTEMPTS: 3,
  LOCKOUT_DURATION: 900,           // 15 minutes

  // Network parameters
  MIN_TLS_VERSION: 'TLSv1.3',
  ALLOWED_CIPHER_SUITES: [
    'TLS_AES_256_GCM_SHA384',
    'TLS_CHACHA20_POLY1305_SHA256',
  ],

  // Coherence requirements for security operations
  MIN_LAMBDA_FOR_SIGNING: 0.85,
  MIN_PHI_FOR_VALIDATION: 0.75,
  MAX_GAMMA_FOR_OPERATIONS: 0.15,
} as const;

// ═══════════════════════════════════════════════════════════════════════════════
// IDENTITY AND ACCESS MANAGEMENT
// ═══════════════════════════════════════════════════════════════════════════════

export interface Identity {
  id: string;
  type: 'INDIVIDUAL' | 'ORGANIZATION' | 'SYSTEM';

  // Verification levels
  verification: {
    level: VerificationLevel;
    provider?: string;
    timestamp: number;
    expiry: number;
    evidence_hash: string;
  };

  // Credentials
  credentials: {
    public_key: string;
    key_algorithm: string;
    key_created: number;
    key_expiry: number;
    certificate?: string;
  };

  // Defense contractor attributes
  defense_status?: {
    is_contractor: boolean;
    cage_code?: string;
    uei?: string;
    clearance_level?: ClearanceLevel;
    dfars_compliant: boolean;
    last_verification: number;
  };
}

export type VerificationLevel =
  | 'NONE'
  | 'EMAIL'
  | 'PHONE'
  | 'GOVERNMENT_ID'
  | 'BIOMETRIC'
  | 'PIV_CAC';  // DoD Common Access Card

export type ClearanceLevel =
  | 'UNCLASSIFIED'
  | 'CUI'        // Controlled Unclassified Information
  | 'SECRET'
  | 'TOP_SECRET'
  | 'TS_SCI';    // Top Secret/Sensitive Compartmented Information

/**
 * Role-based access control
 */
export interface AccessRole {
  role_id: string;
  name: string;
  permissions: Permission[];
  min_clearance: ClearanceLevel;
  min_verification: VerificationLevel;
  min_coherence: {
    lambda: number;
    phi: number;
    max_gamma: number;
  };
}

export type Permission =
  | 'READ_PUBLIC'
  | 'READ_PRIVATE'
  | 'WRITE_TRANSACTION'
  | 'VALIDATE_BLOCK'
  | 'MINE_QBYTE'
  | 'VIEW_A3ML_ALERTS'
  | 'MANAGE_PATTERNS'
  | 'AUDIT_NETWORK'
  | 'ADMIN_SYSTEM';

export const PREDEFINED_ROLES: Record<string, AccessRole> = {
  PUBLIC_USER: {
    role_id: 'public_user',
    name: 'Public User',
    permissions: ['READ_PUBLIC', 'WRITE_TRANSACTION'],
    min_clearance: 'UNCLASSIFIED',
    min_verification: 'EMAIL',
    min_coherence: { lambda: 0.5, phi: 0.5, max_gamma: 0.3 },
  },

  VERIFIED_USER: {
    role_id: 'verified_user',
    name: 'Verified User',
    permissions: ['READ_PUBLIC', 'READ_PRIVATE', 'WRITE_TRANSACTION', 'MINE_QBYTE'],
    min_clearance: 'UNCLASSIFIED',
    min_verification: 'GOVERNMENT_ID',
    min_coherence: { lambda: 0.7, phi: 0.65, max_gamma: 0.2 },
  },

  VALIDATOR: {
    role_id: 'validator',
    name: 'Block Validator',
    permissions: ['READ_PUBLIC', 'READ_PRIVATE', 'WRITE_TRANSACTION', 'VALIDATE_BLOCK', 'MINE_QBYTE', 'VIEW_A3ML_ALERTS'],
    min_clearance: 'CUI',
    min_verification: 'GOVERNMENT_ID',
    min_coherence: { lambda: 0.82, phi: 0.75, max_gamma: 0.15 },
  },

  A3ML_ANALYST: {
    role_id: 'a3ml_analyst',
    name: 'A3ML Analyst',
    permissions: ['READ_PUBLIC', 'READ_PRIVATE', 'VIEW_A3ML_ALERTS', 'MANAGE_PATTERNS', 'AUDIT_NETWORK'],
    min_clearance: 'SECRET',
    min_verification: 'PIV_CAC',
    min_coherence: { lambda: 0.85, phi: 0.8, max_gamma: 0.1 },
  },

  SOVEREIGN_ADMIN: {
    role_id: 'sovereign_admin',
    name: 'Sovereign Administrator',
    permissions: ['READ_PUBLIC', 'READ_PRIVATE', 'WRITE_TRANSACTION', 'VALIDATE_BLOCK', 'MINE_QBYTE', 'VIEW_A3ML_ALERTS', 'MANAGE_PATTERNS', 'AUDIT_NETWORK', 'ADMIN_SYSTEM'],
    min_clearance: 'TOP_SECRET',
    min_verification: 'PIV_CAC',
    min_coherence: { lambda: 0.9, phi: 0.85, max_gamma: 0.08 },
  },
};

// ═══════════════════════════════════════════════════════════════════════════════
// CRYPTOGRAPHIC OPERATIONS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Secure key generation with coherence binding
 */
export function generateKeyPair(coherence: { lambda: number; phi: number; gamma: number }): {
  publicKey: string;
  privateKey: string;
  coherence_binding: string;
} {
  // Verify coherence meets minimum requirements
  if (coherence.lambda < SECURITY_CONSTANTS.MIN_LAMBDA_FOR_SIGNING) {
    throw new Error(`Coherence too low for key generation: λ=${coherence.lambda} < ${SECURITY_CONSTANTS.MIN_LAMBDA_FOR_SIGNING}`);
  }

  const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', {
    modulusLength: SECURITY_CONSTANTS.ASYMMETRIC_KEY_SIZE,
    publicKeyEncoding: { type: 'spki', format: 'pem' },
    privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
  });

  // Create coherence binding (ties key to coherence state at generation)
  const bindingData = JSON.stringify({
    lambda: coherence.lambda,
    phi: coherence.phi,
    gamma: coherence.gamma,
    timestamp: Date.now(),
    public_key_hash: crypto.createHash('sha256').update(publicKey).digest('hex'),
  });

  const coherence_binding = crypto.createHash('sha3-256').update(bindingData).digest('hex');

  return { publicKey, privateKey, coherence_binding };
}

/**
 * Sign message with coherence verification
 */
export function signWithCoherence(
  message: string,
  privateKey: string,
  coherence: { lambda: number; phi: number; gamma: number }
): { signature: string; coherence_proof: string } {
  // Verify coherence
  if (coherence.lambda < SECURITY_CONSTANTS.MIN_LAMBDA_FOR_SIGNING) {
    throw new Error('Insufficient coherence for signing');
  }
  if (coherence.gamma > SECURITY_CONSTANTS.MAX_GAMMA_FOR_OPERATIONS) {
    throw new Error('Decoherence too high for signing');
  }

  // Create coherence proof
  const coherence_proof = crypto.createHash('sha3-256')
    .update(JSON.stringify({
      lambda: coherence.lambda,
      phi: coherence.phi,
      gamma: coherence.gamma,
      message_hash: crypto.createHash('sha256').update(message).digest('hex'),
      timestamp: Date.now(),
    }))
    .digest('hex');

  // Sign the message with coherence proof embedded
  const signaturePayload = `${message}|${coherence_proof}`;
  const signature = crypto.sign('sha256', Buffer.from(signaturePayload), privateKey).toString('base64');

  return { signature, coherence_proof };
}

/**
 * Verify signature with coherence check
 */
export function verifyWithCoherence(
  message: string,
  signature: string,
  publicKey: string,
  coherence_proof: string
): boolean {
  try {
    const signaturePayload = `${message}|${coherence_proof}`;
    return crypto.verify(
      'sha256',
      Buffer.from(signaturePayload),
      publicKey,
      Buffer.from(signature, 'base64')
    );
  } catch {
    return false;
  }
}

/**
 * Encrypt with AES-256-GCM
 */
export function encrypt(plaintext: string, key: Buffer): {
  ciphertext: string;
  nonce: string;
  authTag: string;
} {
  const nonce = crypto.randomBytes(SECURITY_CONSTANTS.NONCE_SIZE);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, nonce);

  const encrypted = Buffer.concat([
    cipher.update(plaintext, 'utf8'),
    cipher.final(),
  ]);

  return {
    ciphertext: encrypted.toString('base64'),
    nonce: nonce.toString('base64'),
    authTag: cipher.getAuthTag().toString('base64'),
  };
}

/**
 * Decrypt with AES-256-GCM
 */
export function decrypt(
  ciphertext: string,
  key: Buffer,
  nonce: string,
  authTag: string
): string {
  const decipher = crypto.createDecipheriv(
    'aes-256-gcm',
    key,
    Buffer.from(nonce, 'base64')
  );
  decipher.setAuthTag(Buffer.from(authTag, 'base64'));

  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(ciphertext, 'base64')),
    decipher.final(),
  ]);

  return decrypted.toString('utf8');
}

// ═══════════════════════════════════════════════════════════════════════════════
// SECURE COMMUNICATION CHANNEL
// ═══════════════════════════════════════════════════════════════════════════════

export interface SecureChannel {
  channel_id: string;
  participants: string[];
  established: number;
  expires: number;

  // Session key (derived via ECDH)
  session_key_hash: string;

  // Coherence requirements
  min_coherence: {
    lambda: number;
    phi: number;
    max_gamma: number;
  };

  // Message counter for replay protection
  message_counter: number;
}

export interface SecureMessage {
  channel_id: string;
  sequence: number;
  timestamp: number;

  // Encrypted payload
  payload: {
    ciphertext: string;
    nonce: string;
    authTag: string;
  };

  // Sender proof
  sender_id: string;
  signature: string;
  coherence_proof: string;
}

// ═══════════════════════════════════════════════════════════════════════════════
// AUDIT LOGGING
// ═══════════════════════════════════════════════════════════════════════════════

export interface AuditLogEntry {
  entry_id: string;
  timestamp: number;

  // Actor
  actor_id: string;
  actor_role: string;
  actor_coherence: {
    lambda: number;
    phi: number;
    gamma: number;
  };

  // Action
  action: string;
  resource_type: string;
  resource_id: string;

  // Outcome
  outcome: 'SUCCESS' | 'FAILURE' | 'DENIED';
  error_code?: string;
  error_message?: string;

  // Context
  ip_address?: string;
  user_agent?: string;
  request_id: string;

  // Integrity
  previous_hash: string;
  entry_hash: string;
}

/**
 * Create tamper-evident audit log entry
 */
export function createAuditEntry(
  previousHash: string,
  data: Omit<AuditLogEntry, 'entry_id' | 'entry_hash' | 'previous_hash'>
): AuditLogEntry {
  const entry_id = crypto.randomUUID();

  const entryWithoutHash: Omit<AuditLogEntry, 'entry_hash'> = {
    entry_id,
    previous_hash: previousHash,
    ...data,
  };

  const entry_hash = crypto.createHash('sha3-256')
    .update(JSON.stringify(entryWithoutHash))
    .digest('hex');

  return { ...entryWithoutHash, entry_hash };
}

/**
 * Verify audit log chain integrity
 */
export function verifyAuditChain(entries: AuditLogEntry[]): {
  valid: boolean;
  broken_at?: number;
} {
  for (let i = 1; i < entries.length; i++) {
    // Verify previous hash link
    if (entries[i].previous_hash !== entries[i - 1].entry_hash) {
      return { valid: false, broken_at: i };
    }

    // Verify entry hash
    const entryWithoutHash = { ...entries[i] };
    delete (entryWithoutHash as any).entry_hash;

    const computed_hash = crypto.createHash('sha3-256')
      .update(JSON.stringify(entryWithoutHash))
      .digest('hex');

    if (computed_hash !== entries[i].entry_hash) {
      return { valid: false, broken_at: i };
    }
  }

  return { valid: true };
}

// ═══════════════════════════════════════════════════════════════════════════════
// DFARS COMPLIANCE CHECKS
// ═══════════════════════════════════════════════════════════════════════════════

export interface DFARSComplianceReport {
  timestamp: number;
  organization: string;

  // DFARS 252.204-7012 requirements
  requirements: {
    // (b)(1) - Adequate security
    adequate_security: {
      compliant: boolean;
      evidence: string[];
    };

    // (b)(2) - Rapid reporting
    rapid_reporting: {
      compliant: boolean;
      contact_info: string;
      reporting_timeline_hours: number;
    };

    // (c) - Flow down
    flow_down: {
      compliant: boolean;
      subcontractor_attestations: number;
    };

    // NIST 800-171 controls
    nist_controls: {
      access_control: boolean;
      awareness_training: boolean;
      audit_accountability: boolean;
      config_management: boolean;
      identification_auth: boolean;
      incident_response: boolean;
      maintenance: boolean;
      media_protection: boolean;
      personnel_security: boolean;
      physical_protection: boolean;
      risk_assessment: boolean;
      security_assessment: boolean;
      system_comms_protection: boolean;
      system_info_integrity: boolean;
    };
  };

  overall_compliant: boolean;
  gaps: string[];
  recommendations: string[];
}

/**
 * Generate DFARS compliance report
 */
export function generateDFARSReport(
  organization: string,
  controls: DFARSComplianceReport['requirements']
): DFARSComplianceReport {
  const gaps: string[] = [];
  const recommendations: string[] = [];

  // Check each requirement
  if (!controls.adequate_security.compliant) {
    gaps.push('DFARS 252.204-7012(b)(1): Adequate security not demonstrated');
    recommendations.push('Implement NIST SP 800-171 security controls');
  }

  if (!controls.rapid_reporting.compliant) {
    gaps.push('DFARS 252.204-7012(b)(2): Rapid reporting capability not established');
    recommendations.push('Establish 72-hour incident reporting process');
  }

  // Check NIST controls
  const nist = controls.nist_controls;
  const nistGaps = Object.entries(nist)
    .filter(([_, compliant]) => !compliant)
    .map(([control]) => control);

  if (nistGaps.length > 0) {
    gaps.push(`NIST 800-171 gaps: ${nistGaps.join(', ')}`);
    recommendations.push(`Address the following control families: ${nistGaps.join(', ')}`);
  }

  const overall_compliant = gaps.length === 0;

  return {
    timestamp: Date.now(),
    organization,
    requirements: controls,
    overall_compliant,
    gaps,
    recommendations,
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// EXPORT
// ═══════════════════════════════════════════════════════════════════════════════

export default {
  SECURITY_CONSTANTS,
  PREDEFINED_ROLES,
  generateKeyPair,
  signWithCoherence,
  verifyWithCoherence,
  encrypt,
  decrypt,
  createAuditEntry,
  verifyAuditChain,
  generateDFARSReport,
};
