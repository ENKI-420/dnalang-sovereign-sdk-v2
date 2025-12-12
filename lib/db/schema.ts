import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

// Users table
export const users = sqliteTable('users', {
  id: text('id').primaryKey(),
  email: text('email').notNull().unique(),
  username: text('username').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  walletAddress: text('wallet_address'),
  tier: text('tier').default('observer'), // observer, resonator, entangler, sovereign
  referralCode: text('referral_code').unique(),
  referredBy: text('referred_by'),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
});

// User balances
export const balances = sqliteTable('balances', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id),
  qbyte: real('qbyte').default(0),
  usd: real('usd').default(0),
  stakedQbyte: real('staked_qbyte').default(0),
  pendingRewards: real('pending_rewards').default(0),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
});

// Staking positions
export const stakingPositions = sqliteTable('staking_positions', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id),
  amount: real('amount').notNull(),
  lockMonths: integer('lock_months').default(0),
  stakedAt: integer('staked_at', { mode: 'timestamp' }).notNull(),
  lockEndTime: integer('lock_end_time', { mode: 'timestamp' }),
  pendingRewards: real('pending_rewards').default(0),
  totalClaimed: real('total_claimed').default(0),
  tier: text('tier').default('observer'),
  isActive: integer('is_active', { mode: 'boolean' }).default(true),
});

// Mining sessions
export const miningSessions = sqliteTable('mining_sessions', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id),
  startedAt: integer('started_at', { mode: 'timestamp' }).notNull(),
  endedAt: integer('ended_at', { mode: 'timestamp' }),
  workloadsCompleted: integer('workloads_completed').default(0),
  totalRewards: real('total_rewards').default(0),
  avgLambda: real('avg_lambda'),
  avgPhi: real('avg_phi'),
  avgGamma: real('avg_gamma'),
  isActive: integer('is_active', { mode: 'boolean' }).default(true),
});

// Transactions
export const transactions = sqliteTable('transactions', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id),
  type: text('type').notNull(), // deposit, withdraw, stake, unstake, claim, mine, trade, referral
  amount: real('amount').notNull(),
  token: text('token').default('QBYTE'),
  status: text('status').default('pending'), // pending, completed, failed
  txHash: text('tx_hash'),
  metadata: text('metadata'), // JSON string for additional data
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
});

// Referrals
export const referrals = sqliteTable('referrals', {
  id: text('id').primaryKey(),
  referrerId: text('referrer_id').notNull().references(() => users.id),
  referredId: text('referred_id').notNull().references(() => users.id),
  bonusEarned: real('bonus_earned').default(0),
  level: integer('level').default(1), // Level 1: direct, Level 2: indirect
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
});

// Coherence history (for analytics)
export const coherenceHistory = sqliteTable('coherence_history', {
  id: text('id').primaryKey(),
  lambda: real('lambda').notNull(),
  phi: real('phi').notNull(),
  gamma: real('gamma').notNull(),
  ccce: real('ccce').notNull(),
  multiplier: real('multiplier').notNull(),
  status: text('status').notNull(),
  recordedAt: integer('recorded_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
});

// Waitlist for mainnet launch
export const waitlist = sqliteTable('waitlist', {
  id: text('id').primaryKey(),
  email: text('email').notNull().unique(),
  referralCode: text('referral_code'),
  source: text('source').default('website'), // website, twitter, discord, etc.
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
});

// ═══════════════════════════════════════════════════════════════════════════════
// QBYTE MINING PROTOCOL - DISTRIBUTED WORKLOAD SYSTEM
// ═══════════════════════════════════════════════════════════════════════════════

// Mining Nodes (client installations)
export const nodes = sqliteTable('nodes', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id),
  label: text('label').default('Default Node'),
  publicKey: text('public_key'), // For node authentication
  hardwareType: text('hardware_type').default('cpu'), // cpu, gpu, qpu
  lastSeen: integer('last_seen', { mode: 'timestamp' }),
  isOnline: integer('is_online', { mode: 'boolean' }).default(false),
  trustScore: real('trust_score').default(1.0), // 0-1, affects job priority
  totalJobsCompleted: integer('total_jobs_completed').default(0),
  totalQbyteEarned: real('total_qbyte_earned').default(0),
  avgLambda: real('avg_lambda').default(0),
  avgW2Score: real('avg_w2_score').default(0),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
});

// Organisms (templates for mining workloads)
export const organisms = sqliteTable('organisms', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  version: text('version').default('1.0.0'),
  description: text('description'),
  authorId: text('author_id').references(() => users.id),
  genomeJson: text('genome_json').notNull(), // Full organism spec
  runtime: text('runtime').default('CCCE'), // CCCE, CRSM6D, CRSM7D
  isPublic: integer('is_public', { mode: 'boolean' }).default(true),
  isVerified: integer('is_verified', { mode: 'boolean' }).default(false),
  totalRuns: integer('total_runs').default(0),
  avgLambda: real('avg_lambda'),
  avgFitness: real('avg_fitness'),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
});

// Mining Jobs (workloads assigned to nodes)
export const jobs = sqliteTable('jobs', {
  id: text('id').primaryKey(),
  organismId: text('organism_id').notNull().references(() => organisms.id),
  inputSeed: text('input_seed').notNull(), // Deterministic seed for reproducibility
  steps: integer('steps').notNull().default(256),
  difficulty: real('difficulty').notNull().default(1.0),
  status: text('status').default('queued'), // queued, assigned, computing, completed, verified, invalid
  assignedNodeId: text('assigned_node_id').references(() => nodes.id),
  priority: integer('priority').default(0), // Higher = more urgent
  expectedBounds: text('expected_bounds'), // JSON: { lambda_range, gamma_max, phi_min }
  maxRetries: integer('max_retries').default(3),
  retryCount: integer('retry_count').default(0),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
  assignedAt: integer('assigned_at', { mode: 'timestamp' }),
  completedAt: integer('completed_at', { mode: 'timestamp' }),
  expiresAt: integer('expires_at', { mode: 'timestamp' }), // Job timeout
});

// Job Results (submitted by nodes)
export const jobResults = sqliteTable('job_results', {
  id: text('id').primaryKey(),
  jobId: text('job_id').notNull().references(() => jobs.id),
  nodeId: text('node_id').notNull().references(() => nodes.id),
  // Final metrics
  lambda: real('lambda').notNull(),
  phi: real('phi').notNull(),
  gamma: real('gamma').notNull(),
  xi: real('xi').notNull(), // Negentropy
  // Verification data
  w2Score: real('w2_score'), // Wasserstein-2 distance to reference
  trajectoryHash: text('trajectory_hash'), // SHA256 of full trajectory
  proofOfCompute: text('proof_of_compute'), // JSON: partial snapshots
  // Scores
  verificationScore: real('verification_score').default(0), // 0-1
  rawFitness: real('raw_fitness'),
  // Rewards
  qbyteReward: real('qbyte_reward'),
  bonusMultiplier: real('bonus_multiplier').default(1.0),
  // Status
  status: text('status').default('pending'), // pending, verified, rejected
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
});

// qBYTE Ledger (immutable transaction log)
export const qbyteLedger = sqliteTable('qbyte_ledger', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id),
  amount: real('amount').notNull(), // Positive = credit, negative = debit
  jobId: text('job_id').references(() => jobs.id),
  reason: text('reason').notNull(), // mining_reward, referral_bonus, payout_hold, payout_complete, stake, unstake
  balanceBefore: real('balance_before'),
  balanceAfter: real('balance_after'),
  metadata: text('metadata'), // JSON for additional context
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
});

// Payouts (fiat cashouts)
export const payouts = sqliteTable('payouts', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id),
  qbyteAmount: real('qbyte_amount').notNull(),
  usdAmount: real('usd_amount').notNull(), // Converted at request time
  method: text('method').default('paypal'), // paypal, wise, crypto
  paymentDetails: text('payment_details'), // Encrypted destination
  status: text('status').default('pending'), // pending, processing, completed, failed
  requestedAt: integer('requested_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
  processedAt: integer('processed_at', { mode: 'timestamp' }),
  txReference: text('tx_reference'), // External payment reference
});

// Leaderboard cache (updated periodically)
export const leaderboard = sqliteTable('leaderboard', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id),
  category: text('category').notNull(), // miners, organisms, coherence, anomalies
  rank: integer('rank').notNull(),
  score: real('score').notNull(),
  metadata: text('metadata'), // JSON with breakdown
  periodStart: integer('period_start', { mode: 'timestamp' }),
  periodEnd: integer('period_end', { mode: 'timestamp' }),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
});

// Type exports
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Balance = typeof balances.$inferSelect;
export type StakingPosition = typeof stakingPositions.$inferSelect;
export type MiningSession = typeof miningSessions.$inferSelect;
export type Transaction = typeof transactions.$inferSelect;
export type Referral = typeof referrals.$inferSelect;
export type CoherenceRecord = typeof coherenceHistory.$inferSelect;
export type WaitlistEntry = typeof waitlist.$inferSelect;
export type Node = typeof nodes.$inferSelect;
export type NewNode = typeof nodes.$inferInsert;
export type Organism = typeof organisms.$inferSelect;
export type NewOrganism = typeof organisms.$inferInsert;
export type Job = typeof jobs.$inferSelect;
export type NewJob = typeof jobs.$inferInsert;
export type JobResult = typeof jobResults.$inferSelect;
export type QByteLedgerEntry = typeof qbyteLedger.$inferSelect;
export type Payout = typeof payouts.$inferSelect;
