/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * QBYTE PLATFORM - GLOBAL STATE STORE
 * Zustand-based state management
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// User Interface
export interface User {
  id: string;
  email: string;
  username: string;
  walletAddress?: string;
  referralCode: string;
  referredBy?: string;
  tier: 'free' | 'basic' | 'pro' | 'enterprise' | 'quantum';
  createdAt: string;
  balance: {
    qbyte: number;
    usd: number;
    eth: number;
  };
  mining: {
    hashRate: number;
    totalMined: number;
    isActive: boolean;
    lastClaim: string;
  };
  staking: {
    stakedAmount: number;
    tier: string;
    rewards: number;
    lockEndDate?: string;
  };
  referrals: {
    total: number;
    earnings: number;
    tree: ReferralNode[];
  };
}

export interface ReferralNode {
  userId: string;
  username: string;
  level: number;
  earnings: number;
  children: ReferralNode[];
}

// Coherence Metrics (from CRSM6D engine)
export interface CoherenceMetrics {
  lambda: number;      // Coherence (0-1)
  phi: number;         // Consciousness phase
  gamma_c: number;     // Decoherence rate
  ccce: number;        // Λ × Φ / Γ
  timestamp: number;
}

// Platform Statistics
export interface PlatformStats {
  totalUsers: number;
  totalMined: number;
  totalStaked: number;
  totalTradingVolume: number;
  activeMiners: number;
  currentPrice: number;
  marketCap: number;
  circulatingSupply: number;
}

// Store Interface
interface AppState {
  // User state
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  
  // Platform state
  coherenceMetrics: CoherenceMetrics;
  platformStats: PlatformStats;
  
  // Actions
  setUser: (user: User | null) => void;
  updateBalance: (balances: Partial<User['balance']>) => void;
  updateMining: (mining: Partial<User['mining']>) => void;
  updateStaking: (staking: Partial<User['staking']>) => void;
  setCoherenceMetrics: (metrics: CoherenceMetrics) => void;
  setPlatformStats: (stats: Partial<PlatformStats>) => void;
  refreshUser: () => Promise<void>;
  logout: () => void;
}

// Initial coherence metrics
const initialCoherence: CoherenceMetrics = {
  lambda: 0.85,
  phi: 0.7734,
  gamma_c: 0.092,
  ccce: (0.85 * 0.7734) / 0.092,
  timestamp: Date.now(),
};

// Initial platform stats
const initialStats: PlatformStats = {
  totalUsers: 0,
  totalMined: 0,
  totalStaked: 0,
  totalTradingVolume: 0,
  activeMiners: 0,
  currentPrice: 0.001,
  marketCap: 2176435,
  circulatingSupply: 0,
};

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      // Initial state
      user: null,
      isAuthenticated: false,
      isLoading: false,
      coherenceMetrics: initialCoherence,
      platformStats: initialStats,
      
      // Actions
      setUser: (user) => set({ user, isAuthenticated: !!user }),
      
      updateBalance: (balances) => set((state) => ({
        user: state.user ? {
          ...state.user,
          balance: { ...state.user.balance, ...balances }
        } : null
      })),
      
      updateMining: (mining) => set((state) => ({
        user: state.user ? {
          ...state.user,
          mining: { ...state.user.mining, ...mining }
        } : null
      })),
      
      updateStaking: (staking) => set((state) => ({
        user: state.user ? {
          ...state.user,
          staking: { ...state.user.staking, ...staking }
        } : null
      })),
      
      setCoherenceMetrics: (metrics) => set({ coherenceMetrics: metrics }),
      
      setPlatformStats: (stats) => set((state) => ({
        platformStats: { ...state.platformStats, ...stats }
      })),
      
      refreshUser: async () => {
        // Refresh user data from API after successful payment
        try {
          const res = await fetch('/api/auth/me');
          if (res.ok) {
            const data = await res.json();
            if (data.user) {
              set({ user: data.user, isAuthenticated: true });
            }
          }
        } catch (error) {
          console.error('Failed to refresh user:', error);
        }
      },
      
      logout: () => set({ user: null, isAuthenticated: false }),
    }),
    {
      name: 'qbyte-storage',
      partialize: (state) => ({ user: state.user, isAuthenticated: state.isAuthenticated }),
    }
  )
);
