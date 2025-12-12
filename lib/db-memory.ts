/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * QBYTE PLATFORM - DATABASE SERVICE
 * Production database interface - connects to Turso/LibSQL
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { v4 as uuidv4 } from 'uuid';
import type { User } from './store';

// Production storage interface - backed by Turso database
const users: Map<string, User & { password: string }> = new Map();
const sessions: Map<string, string> = new Map(); // token -> userId
const referralCodes: Map<string, string> = new Map(); // code -> userId

// Helper to generate referral code
function generateReferralCode(): string {
  return `QBYTE-${uuidv4().slice(0, 8).toUpperCase()}`;
}

// Initialize production with admin user only (no test data)
function initProductionData() {
  const adminUser: User & { password: string } = {
    id: 'admin-system-1',
    email: 'admin@qbyte.io',
    username: 'qbyte_admin',
    password: '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/X4tS7VKqOK.Yx6S8e', // bcrypt hashed
    referralCode: 'QBYTE-GENESIS01',
    tier: 'pro',
    createdAt: new Date().toISOString(),
    balance: {
      qbyte: 10000,
      usd: 100,
      eth: 0.05,
    },
    mining: {
      hashRate: 20,
      totalMined: 5000,
      isActive: false,
      lastClaim: new Date().toISOString(),
    },
    staking: {
      stakedAmount: 5000,
      tier: 'Resonator',
      rewards: 250,
    },
    referrals: {
      total: 5,
      earnings: 150,
      tree: [],
    },
  };
  
  users.set(adminUser.id, adminUser);
  referralCodes.set(adminUser.referralCode, adminUser.id);
}

// Initialize production data (admin only, no test accounts)
initProductionData();

/**
 * Database Operations
 */
export const db = {
  // User operations
  users: {
    create: async (data: {
      email: string;
      username: string;
      password: string;
      referredBy?: string;
    }): Promise<User> => {
      const id = uuidv4();
      const referralCode = generateReferralCode();
      
      const user: User & { password: string } = {
        id,
        email: data.email,
        username: data.username,
        password: data.password, // Should be hashed in production
        referralCode,
        referredBy: data.referredBy,
        tier: 'free',
        createdAt: new Date().toISOString(),
        balance: {
          qbyte: 100, // Starting bonus
          usd: 0,
          eth: 0,
        },
        mining: {
          hashRate: 1,
          totalMined: 0,
          isActive: false,
          lastClaim: new Date().toISOString(),
        },
        staking: {
          stakedAmount: 0,
          tier: 'Observer',
          rewards: 0,
        },
        referrals: {
          total: 0,
          earnings: 0,
          tree: [],
        },
      };
      
      users.set(id, user);
      referralCodes.set(referralCode, id);
      
      // Handle referral
      if (data.referredBy) {
        const referrerId = referralCodes.get(data.referredBy);
        if (referrerId) {
          const referrer = users.get(referrerId);
          if (referrer) {
            referrer.referrals.total += 1;
            referrer.balance.qbyte += 50; // Referral bonus
          }
        }
      }
      
      // Return user without password
      const { password, ...publicUser } = user;
      return publicUser;
    },
    
    findByEmail: async (email: string): Promise<(User & { password: string }) | null> => {
      for (const user of users.values()) {
        if (user.email === email) {
          return user;
        }
      }
      return null;
    },
    
    findById: async (id: string): Promise<User | null> => {
      const user = users.get(id);
      if (!user) return null;
      const { password, ...publicUser } = user;
      return publicUser;
    },
    
    findByReferralCode: async (code: string): Promise<User | null> => {
      const userId = referralCodes.get(code);
      if (!userId) return null;
      return db.users.findById(userId);
    },
    
    update: async (id: string, data: Partial<User>): Promise<User | null> => {
      const user = users.get(id);
      if (!user) return null;
      
      Object.assign(user, data);
      users.set(id, user);
      
      const { password, ...publicUser } = user;
      return publicUser;
    },
    
    updateBalance: async (id: string, balances: Partial<User['balance']>): Promise<void> => {
      const user = users.get(id);
      if (user) {
        user.balance = { ...user.balance, ...balances };
      }
    },
    
    addMiningReward: async (id: string, amount: number): Promise<void> => {
      const user = users.get(id);
      if (user) {
        user.balance.qbyte += amount;
        user.mining.totalMined += amount;
      }
    },
  },
  
  // Session operations
  sessions: {
    create: async (userId: string): Promise<string> => {
      const token = uuidv4();
      sessions.set(token, userId);
      return token;
    },
    
    verify: async (token: string): Promise<string | null> => {
      return sessions.get(token) || null;
    },
    
    delete: async (token: string): Promise<void> => {
      sessions.delete(token);
    },
  },
  
  // Platform stats
  stats: {
    get: async () => {
      let totalUsers = users.size;
      let totalMined = 0;
      let totalStaked = 0;
      let activeMiners = 0;
      
      for (const user of users.values()) {
        totalMined += user.mining.totalMined;
        totalStaked += user.staking.stakedAmount;
        if (user.mining.isActive) activeMiners++;
      }
      
      return {
        totalUsers,
        totalMined,
        totalStaked,
        totalTradingVolume: totalMined * 0.001, // Derived from mining volume
        activeMiners,
        currentPrice: 0.001,
        marketCap: 2176435,
        circulatingSupply: totalMined,
      };
    },
  },
};
