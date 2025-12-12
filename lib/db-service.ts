/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * QBYTE PLATFORM - PRODUCTION DATABASE SERVICE
 * Real database operations using Drizzle ORM + Turso/LibSQL
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { db } from './db/index';
import { 
  users, 
  balances, 
  stakingPositions, 
  miningSessions, 
  transactions, 
  referrals,
  coherenceHistory 
} from './db/schema';
import { eq, desc, and, sql, gte, lte } from 'drizzle-orm';
import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'qbyte-platform-secret-key-change-in-production';
const SALT_ROUNDS = 12;

// Generate unique referral code
function generateReferralCode(): string {
  return `QBYTE-${uuidv4().slice(0, 8).toUpperCase()}`;
}

/**
 * User Service
 */
export const userService = {
  // Create a new user
  async create(data: {
    email: string;
    username: string;
    password: string;
    referralCode?: string;
    walletAddress?: string;
  }) {
    const id = uuidv4();
    const balanceId = uuidv4();
    const referralCode = generateReferralCode();
    const passwordHash = await bcrypt.hash(data.password, SALT_ROUNDS);

    // Check if user already exists
    const existing = await db.select()
      .from(users)
      .where(eq(users.email, data.email))
      .limit(1);

    if (existing.length > 0) {
      throw new Error('User with this email already exists');
    }

    // Check username
    const existingUsername = await db.select()
      .from(users)
      .where(eq(users.username, data.username))
      .limit(1);

    if (existingUsername.length > 0) {
      throw new Error('Username already taken');
    }

    // Find referrer if code provided
    let referrerId: string | undefined;
    if (data.referralCode) {
      const referrer = await db.select()
        .from(users)
        .where(eq(users.referralCode, data.referralCode))
        .limit(1);
      
      if (referrer.length > 0) {
        referrerId = referrer[0].id;
      }
    }

    // Create user
    await db.insert(users).values({
      id,
      email: data.email,
      username: data.username,
      passwordHash,
      walletAddress: data.walletAddress,
      referralCode,
      referredBy: referrerId,
      tier: 'observer',
    });

    // Create initial balance (100 QBYTE welcome bonus)
    await db.insert(balances).values({
      id: balanceId,
      userId: id,
      qbyte: 100,
      usd: 0,
      stakedQbyte: 0,
      pendingRewards: 0,
    });

    // Create referral record if referred
    if (referrerId) {
      await db.insert(referrals).values({
        id: uuidv4(),
        referrerId,
        referredId: id,
        bonusEarned: 10, // 10 QBYTE referral bonus
        level: 1,
      });

      // Add bonus to referrer
      await db.update(balances)
        .set({ qbyte: sql`${balances.qbyte} + 10` })
        .where(eq(balances.userId, referrerId));
    }

    return { id, email: data.email, username: data.username, referralCode };
  },

  // Find user by email
  async findByEmail(email: string) {
    const result = await db.select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);
    return result[0] || null;
  },

  // Find user by ID
  async findById(id: string) {
    const result = await db.select()
      .from(users)
      .where(eq(users.id, id))
      .limit(1);
    return result[0] || null;
  },

  // Verify password
  async verifyPassword(plainPassword: string, hashedPassword: string): Promise<boolean> {
    return bcrypt.compare(plainPassword, hashedPassword);
  },

  // Get full user profile with balance and stats
  async getProfile(userId: string) {
    const user = await this.findById(userId);
    if (!user) return null;

    const balance = await db.select()
      .from(balances)
      .where(eq(balances.userId, userId))
      .limit(1);

    const stakes = await db.select()
      .from(stakingPositions)
      .where(and(eq(stakingPositions.userId, userId), eq(stakingPositions.isActive, true)));

    const miningStats = await db.select({
      totalMined: sql<number>`SUM(${miningSessions.totalRewards})`,
      sessionsCount: sql<number>`COUNT(*)`,
    })
      .from(miningSessions)
      .where(eq(miningSessions.userId, userId));

    const referralCount = await db.select({
      count: sql<number>`COUNT(*)`,
      totalEarnings: sql<number>`SUM(${referrals.bonusEarned})`,
    })
      .from(referrals)
      .where(eq(referrals.referrerId, userId));

    return {
      ...user,
      passwordHash: undefined, // Never expose password
      balance: balance[0] || { qbyte: 0, usd: 0, stakedQbyte: 0, pendingRewards: 0 },
      staking: {
        positions: stakes,
        totalStaked: stakes.reduce((sum, s) => sum + (s.amount || 0), 0),
        totalRewards: stakes.reduce((sum, s) => sum + (s.pendingRewards || 0), 0),
      },
      mining: miningStats[0] || { totalMined: 0, sessionsCount: 0 },
      referrals: {
        count: referralCount[0]?.count || 0,
        totalEarnings: referralCount[0]?.totalEarnings || 0,
      },
    };
  },

  // Update wallet address
  async updateWallet(userId: string, walletAddress: string) {
    await db.update(users)
      .set({ walletAddress, updatedAt: new Date() })
      .where(eq(users.id, userId));
  },
};

/**
 * Authentication Service
 */
export const authService = {
  // Login and create JWT
  async login(email: string, password: string) {
    const user = await userService.findByEmail(email);
    if (!user) {
      throw new Error('Invalid credentials');
    }

    const isValid = await userService.verifyPassword(password, user.passwordHash);
    if (!isValid) {
      throw new Error('Invalid credentials');
    }

    const token = jwt.sign(
      { userId: user.id, email: user.email },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    return { user: { ...user, passwordHash: undefined }, token };
  },

  // Verify JWT token
  verifyToken(token: string): { userId: string; email: string } | null {
    try {
      return jwt.verify(token, JWT_SECRET) as { userId: string; email: string };
    } catch {
      return null;
    }
  },

  // Get user from request headers
  async getUserFromRequest(request: Request) {
    const authHeader = request.headers.get('authorization');
    const cookieHeader = request.headers.get('cookie');
    
    let token: string | null = null;
    
    if (authHeader?.startsWith('Bearer ')) {
      token = authHeader.slice(7);
    } else if (cookieHeader) {
      const match = cookieHeader.match(/auth-token=([^;]+)/);
      token = match ? match[1] : null;
    }

    if (!token) return null;

    const payload = this.verifyToken(token);
    if (!payload) return null;

    return userService.findById(payload.userId);
  },
};

/**
 * Balance Service
 */
export const balanceService = {
  async get(userId: string) {
    const result = await db.select()
      .from(balances)
      .where(eq(balances.userId, userId))
      .limit(1);
    return result[0] || null;
  },

  async update(userId: string, updates: { qbyte?: number; usd?: number; stakedQbyte?: number; pendingRewards?: number }) {
    await db.update(balances)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(balances.userId, userId));
  },

  async addQbyte(userId: string, amount: number) {
    await db.update(balances)
      .set({ 
        qbyte: sql`${balances.qbyte} + ${amount}`,
        updatedAt: new Date()
      })
      .where(eq(balances.userId, userId));
  },

  async subtractQbyte(userId: string, amount: number) {
    const balance = await this.get(userId);
    if (!balance || (balance.qbyte || 0) < amount) {
      throw new Error('Insufficient balance');
    }
    
    await db.update(balances)
      .set({ 
        qbyte: sql`${balances.qbyte} - ${amount}`,
        updatedAt: new Date()
      })
      .where(eq(balances.userId, userId));
  },
};

/**
 * Staking Service
 */
export const stakingService = {
  // Stake tokens
  async stake(userId: string, amount: number, lockMonths: number = 0) {
    const balance = await balanceService.get(userId);
    if (!balance || (balance.qbyte || 0) < amount) {
      throw new Error('Insufficient balance');
    }

    const id = uuidv4();
    const now = new Date();
    const lockEndTime = lockMonths > 0 
      ? new Date(now.getTime() + lockMonths * 30 * 24 * 60 * 60 * 1000)
      : null;

    // Determine tier based on amount
    let tier = 'observer';
    if (amount >= 100000) tier = 'sovereign';
    else if (amount >= 50000) tier = 'entangler';
    else if (amount >= 10000) tier = 'resonator';

    // Create staking position
    await db.insert(stakingPositions).values({
      id,
      userId,
      amount,
      lockMonths,
      stakedAt: now,
      lockEndTime,
      pendingRewards: 0,
      totalClaimed: 0,
      tier,
      isActive: true,
    });

    // Update balance
    await db.update(balances)
      .set({
        qbyte: sql`${balances.qbyte} - ${amount}`,
        stakedQbyte: sql`${balances.stakedQbyte} + ${amount}`,
        updatedAt: now,
      })
      .where(eq(balances.userId, userId));

    // Record transaction
    await db.insert(transactions).values({
      id: uuidv4(),
      userId,
      type: 'stake',
      amount,
      token: 'QBYTE',
      status: 'completed',
      metadata: JSON.stringify({ lockMonths, tier }),
    });

    return { id, amount, tier, lockEndTime };
  },

  // Unstake tokens
  async unstake(positionId: string, userId: string) {
    const position = await db.select()
      .from(stakingPositions)
      .where(and(
        eq(stakingPositions.id, positionId),
        eq(stakingPositions.userId, userId),
        eq(stakingPositions.isActive, true)
      ))
      .limit(1);

    if (position.length === 0) {
      throw new Error('Staking position not found');
    }

    const stake = position[0];
    const now = new Date();

    // Check lock period
    if (stake.lockEndTime && new Date(stake.lockEndTime) > now) {
      throw new Error('Tokens are still locked');
    }

    // Update position
    await db.update(stakingPositions)
      .set({ isActive: false })
      .where(eq(stakingPositions.id, positionId));

    // Return tokens + rewards
    const totalReturn = (stake.amount || 0) + (stake.pendingRewards || 0);
    
    await db.update(balances)
      .set({
        qbyte: sql`${balances.qbyte} + ${totalReturn}`,
        stakedQbyte: sql`${balances.stakedQbyte} - ${stake.amount || 0}`,
        updatedAt: now,
      })
      .where(eq(balances.userId, userId));

    // Record transaction
    await db.insert(transactions).values({
      id: uuidv4(),
      userId,
      type: 'unstake',
      amount: totalReturn,
      token: 'QBYTE',
      status: 'completed',
    });

    return { amount: stake.amount, rewards: stake.pendingRewards };
  },

  // Get user's staking positions
  async getPositions(userId: string) {
    return db.select()
      .from(stakingPositions)
      .where(and(eq(stakingPositions.userId, userId), eq(stakingPositions.isActive, true)));
  },

  // Claim rewards
  async claimRewards(userId: string) {
    const positions = await this.getPositions(userId);
    const totalRewards = positions.reduce((sum, p) => sum + (p.pendingRewards || 0), 0);

    if (totalRewards === 0) {
      throw new Error('No rewards to claim');
    }

    // Reset pending rewards and update total claimed
    for (const position of positions) {
      await db.update(stakingPositions)
        .set({
          pendingRewards: 0,
          totalClaimed: sql`${stakingPositions.totalClaimed} + ${position.pendingRewards || 0}`,
        })
        .where(eq(stakingPositions.id, position.id));
    }

    // Add to balance
    await balanceService.addQbyte(userId, totalRewards);

    // Record transaction
    await db.insert(transactions).values({
      id: uuidv4(),
      userId,
      type: 'claim',
      amount: totalRewards,
      token: 'QBYTE',
      status: 'completed',
    });

    return { claimed: totalRewards };
  },
};

/**
 * Mining Service
 */
export const miningService = {
  // Start mining session
  async startSession(userId: string) {
    const id = uuidv4();
    
    await db.insert(miningSessions).values({
      id,
      userId,
      startedAt: new Date(),
      workloadsCompleted: 0,
      totalRewards: 0,
      isActive: true,
    });

    return { sessionId: id };
  },

  // End mining session
  async endSession(sessionId: string, userId: string) {
    const session = await db.select()
      .from(miningSessions)
      .where(and(
        eq(miningSessions.id, sessionId),
        eq(miningSessions.userId, userId),
        eq(miningSessions.isActive, true)
      ))
      .limit(1);

    if (session.length === 0) {
      throw new Error('Mining session not found');
    }

    await db.update(miningSessions)
      .set({
        endedAt: new Date(),
        isActive: false,
      })
      .where(eq(miningSessions.id, sessionId));

    // Add rewards to balance
    const rewards = session[0].totalRewards || 0;
    if (rewards > 0) {
      await balanceService.addQbyte(userId, rewards);
    }

    return { rewards };
  },

  // Record workload completion
  async recordWorkload(sessionId: string, reward: number, metrics: { lambda: number; phi: number; gamma: number }) {
    await db.update(miningSessions)
      .set({
        workloadsCompleted: sql`${miningSessions.workloadsCompleted} + 1`,
        totalRewards: sql`${miningSessions.totalRewards} + ${reward}`,
        avgLambda: metrics.lambda,
        avgPhi: metrics.phi,
        avgGamma: metrics.gamma,
      })
      .where(eq(miningSessions.id, sessionId));
  },

  // Get active session
  async getActiveSession(userId: string) {
    const result = await db.select()
      .from(miningSessions)
      .where(and(eq(miningSessions.userId, userId), eq(miningSessions.isActive, true)))
      .limit(1);
    return result[0] || null;
  },
};

/**
 * Coherence Service - Records and retrieves coherence metrics
 */
export const coherenceService = {
  // Record coherence snapshot
  async record(metrics: {
    lambda: number;
    phi: number;
    gamma: number;
    ccce: number;
    multiplier: number;
    status: string;
  }) {
    await db.insert(coherenceHistory).values({
      id: uuidv4(),
      ...metrics,
    });
  },

  // Get recent coherence history
  async getHistory(limit: number = 100) {
    return db.select()
      .from(coherenceHistory)
      .orderBy(desc(coherenceHistory.recordedAt))
      .limit(limit);
  },

  // Get average metrics for time period
  async getAverages(hoursBack: number = 24) {
    const since = new Date(Date.now() - hoursBack * 60 * 60 * 1000);
    
    return db.select({
      avgLambda: sql<number>`AVG(${coherenceHistory.lambda})`,
      avgPhi: sql<number>`AVG(${coherenceHistory.phi})`,
      avgGamma: sql<number>`AVG(${coherenceHistory.gamma})`,
      avgCcce: sql<number>`AVG(${coherenceHistory.ccce})`,
    })
      .from(coherenceHistory)
      .where(gte(coherenceHistory.recordedAt, since));
  },
};

/**
 * Transaction Service
 */
export const transactionService = {
  // Get user transactions
  async getByUser(userId: string, limit: number = 50) {
    return db.select()
      .from(transactions)
      .where(eq(transactions.userId, userId))
      .orderBy(desc(transactions.createdAt))
      .limit(limit);
  },

  // Create transaction record
  async create(data: {
    userId: string;
    type: string;
    amount: number;
    token?: string;
    status?: string;
    txHash?: string;
    metadata?: Record<string, unknown>;
  }) {
    const id = uuidv4();
    await db.insert(transactions).values({
      id,
      userId: data.userId,
      type: data.type,
      amount: data.amount,
      token: data.token || 'QBYTE',
      status: data.status || 'pending',
      txHash: data.txHash,
      metadata: data.metadata ? JSON.stringify(data.metadata) : null,
    });
    return { id };
  },

  // Update transaction status
  async updateStatus(id: string, status: string, txHash?: string) {
    await db.update(transactions)
      .set({ status, txHash })
      .where(eq(transactions.id, id));
  },
};

/**
 * Referral Service
 */
export const referralService = {
  // Get user's referrals
  async getByReferrer(userId: string) {
    return db.select({
      referral: referrals,
      referred: users,
    })
      .from(referrals)
      .innerJoin(users, eq(referrals.referredId, users.id))
      .where(eq(referrals.referrerId, userId));
  },

  // Get referral stats
  async getStats(userId: string) {
    const result = await db.select({
      totalReferrals: sql<number>`COUNT(*)`,
      totalEarnings: sql<number>`SUM(${referrals.bonusEarned})`,
    })
      .from(referrals)
      .where(eq(referrals.referrerId, userId));

    return result[0] || { totalReferrals: 0, totalEarnings: 0 };
  },
};

// Export all services
export const dbService = {
  users: userService,
  auth: authService,
  balances: balanceService,
  staking: stakingService,
  mining: miningService,
  coherence: coherenceService,
  transactions: transactionService,
  referrals: referralService,
};
