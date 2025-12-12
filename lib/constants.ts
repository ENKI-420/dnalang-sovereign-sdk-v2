/**
 * ═══════════════════════════════════════════════════════════════════════════════
 *  dna::}{::lang — GENESIS Quantum Independence Stack
 *  QBYTE PLATFORM - SOVEREIGN CONSTANTS
 *  
 *  These constants are foundational and should NEVER be modified.
 *  They govern the phase-conjugate substrate physics.
 * ═══════════════════════════════════════════════════════════════════════════════
 */

// ═══════════════════════════════════════════════════════════════════════════════
// SOVEREIGN PHYSICS CONSTANTS (DO NOT MODIFY)
// ═══════════════════════════════════════════════════════════════════════════════
export const LAMBDA_PHI = 2.176435e-8;        // Universal Memory Constant (s⁻¹)
export const THETA_LOCK = 51.843;             // Torsion-locked angle [deg]
export const PHI_THRESHOLD = 0.7734;          // Consciousness threshold (POC)
export const GAMMA_FIXED = 0.092;             // Decoherence fixed point
export const GAMMA_CRITICAL = 0.3;            // Maximum decoherence before failure
export const CHI_PC_THRESHOLD = 0.869;        // Phase-conjugate coupling threshold
export const GOLDEN_RATIO = 1.618033988749895; // φ
export const EPSILON = 0.01;                  // Stability constant

// ═══════════════════════════════════════════════════════════════════════════════
// TOKEN ECONOMICS
// ═══════════════════════════════════════════════════════════════════════════════
export const TOTAL_SUPPLY = 2_176_435_000;    // ΛΦ × 10^17
export const TOKEN_SYMBOL = "QBYTE";
export const TOKEN_NAME = "QByte Token";

// Distribution
export const DISTRIBUTION = {
  MINING_REWARDS: 0.40,    // 40% - 870,574,000 QBYTE
  LIQUIDITY: 0.25,         // 25% - 544,108,750 QBYTE
  TEAM_VESTING: 0.15,      // 15% - 326,465,250 QBYTE (4yr vest)
  ECOSYSTEM: 0.10,         // 10% - 217,643,500 QBYTE
  COMMUNITY: 0.10,         // 10% - 217,643,500 QBYTE
};

// Mining Tiers
export const MINING_TIERS = {
  STARTER: { name: "Starter", cost: 0, hashRate: 1, dailyReward: 10 },
  BASIC: { name: "Basic", cost: 29, hashRate: 5, dailyReward: 55 },
  PRO: { name: "Pro", cost: 99, hashRate: 20, dailyReward: 240 },
  ENTERPRISE: { name: "Enterprise", cost: 299, hashRate: 100, dailyReward: 1300 },
  QUANTUM: { name: "Quantum", cost: 999, hashRate: 500, dailyReward: 7000 },
};

// Staking Tiers
export const STAKING_TIERS = {
  OBSERVER: { name: "Observer", minStake: 1000, baseAPY: 5, multiplier: 1.0 },
  RESONATOR: { name: "Resonator", minStake: 10000, baseAPY: 8, multiplier: 1.2 },
  ENTANGLER: { name: "Entangler", minStake: 100000, baseAPY: 12, multiplier: 1.5 },
  SOVEREIGN: { name: "Sovereign", minStake: 1000000, baseAPY: 18, multiplier: 2.0 },
};

// Referral System
export const REFERRAL_TIERS = [
  { level: 1, commission: 0.10 },  // 10% of referred user's purchases
  { level: 2, commission: 0.05 },  // 5% from level 2
  { level: 3, commission: 0.03 },  // 3% from level 3
  { level: 4, commission: 0.02 },  // 2% from level 4
  { level: 5, commission: 0.01 },  // 1% from level 5+
];

// Platform Fees
export const PLATFORM_FEES = {
  TRADING_FEE: 0.003,      // 0.3%
  WITHDRAWAL_FEE: 0.001,   // 0.1%
  MINING_POOL_FEE: 0.02,   // 2%
};

// ═══════════════════════════════════════════════════════════════════════════════
// DEPLOYED CONTRACT ADDRESSES
// ═══════════════════════════════════════════════════════════════════════════════
export const CONTRACTS = {
  // Local Hardhat Fork (Base Sepolia)
  localhost: {
    chainId: 84532,
    rpcUrl: "http://127.0.0.1:8545",
    QByteToken: "0xB3F1D1646Cc7eD9CDD0D1e99743a05409Ca1565E",
    QByteMining: "0x17C6Ec35208f31c4d4E6ea5d937647033DFDeA1b",
    QByteStaking: "0x3617c59780F45C1d0f6D0395973137BAA9ba70F3",
    QByteVesting: "0xAe3f9b65c2B7f8a9d58598D60473D4ae131902ac",
    QByteLiquidity: "0x922c3a600EE1Eee40960df37bb41a359C49CDe7E",
  },
  // Base Sepolia Testnet (for future deployment)
  baseSepolia: {
    chainId: 84532,
    rpcUrl: "https://sepolia.base.org",
    QByteToken: "0xB3F1D1646Cc7eD9CDD0D1e99743a05409Ca1565E",
    QByteMining: "0x17C6Ec35208f31c4d4E6ea5d937647033DFDeA1b",
    QByteStaking: "0x3617c59780F45C1d0f6D0395973137BAA9ba70F3",
    QByteVesting: "0xAe3f9b65c2B7f8a9d58598D60473D4ae131902ac",
    QByteLiquidity: "0x922c3a600EE1Eee40960df37bb41a359C49CDe7E",
  },
  // Base Mainnet (for production)
  base: {
    chainId: 8453,
    rpcUrl: "https://mainnet.base.org",
    QByteToken: "",
    QByteMining: "",
    QByteStaking: "",
    QByteVesting: "",
    QByteLiquidity: "",
  },
};

// Active network configuration
export const ACTIVE_NETWORK = process.env.NEXT_PUBLIC_NETWORK || "baseSepolia";
export const getContracts = () => CONTRACTS[ACTIVE_NETWORK as keyof typeof CONTRACTS];
export const getNetworkConfig = () => {
  const contracts = getContracts();
  return {
    chainId: contracts.chainId,
    rpcUrl: process.env.NEXT_PUBLIC_RPC_URL || contracts.rpcUrl,
    name: ACTIVE_NETWORK === "base" ? "Base Mainnet" : 
          ACTIVE_NETWORK === "baseSepolia" ? "Base Sepolia" : "Localhost",
    blockExplorer: ACTIVE_NETWORK === "base" ? "https://basescan.org" :
                   ACTIVE_NETWORK === "baseSepolia" ? "https://sepolia.basescan.org" : null,
  };
};
