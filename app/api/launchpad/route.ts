import { NextRequest, NextResponse } from 'next/server';

/**
 * QBYTE LAUNCHPAD API - VIRAL LAUNCH EDITION
 *
 * Crowdfunded mainnet launch with automatic deployment trigger
 * Integrated with Zenodo research, Reddit communities, and dnalang.dev
 *
 * STRATEGY:
 * 1. Scientists validate the physics → cite Zenodo DOIs
 * 2. Developers build on the platform → use dnalang.dev
 * 3. Investors fund the launch → contribute here
 * 4. All three groups cross-pollinate → viral growth
 */

// ============================================
// LAUNCH CONFIGURATION
// ============================================
const LAUNCH_CONFIG = {
  // Funding goals in USD
  SOFT_CAP: 1000,      // Minimum to launch
  HARD_CAP: 5000,      // Maximum accepted

  // QBYTE allocation for contributors (10% of total supply)
  CONTRIBUTOR_ALLOCATION: 217_643_500, // 10% of 2.176B

  // Bonus tiers based on contribution timing
  BONUS_TIERS: [
    { threshold: 0.25, bonus: 0.50 },    // First 25%: 50% bonus
    { threshold: 0.50, bonus: 0.30 },    // 25-50%: 30% bonus
    { threshold: 0.75, bonus: 0.15 },    // 50-75%: 15% bonus
    { threshold: 1.00, bonus: 0.00 },    // 75-100%: No bonus
  ],

  // Minimum contribution
  MIN_CONTRIBUTION_USD: 10,
  MAX_CONTRIBUTION_USD: 1000,

  // Launch status
  STATUS: 'active' as 'pending' | 'active' | 'funded' | 'deployed',

  // YOUR ACTUAL WALLET - receives contributions on Base network
  TREASURY_WALLET: '0x5e256316db0CA5134e9bd5F2E7b17aFDE2C11BFE',

  // Base Mainnet Chain ID
  MAINNET_CHAIN_ID: 8453,

  // Research & Platform Links (for cross-promotion)
  LINKS: {
    zenodo_corpus: 'https://doi.org/10.5281/zenodo.17857733',
    zenodo_tau_phase: 'https://doi.org/10.5281/zenodo.17858632',
    zenodo_validation: 'https://doi.org/10.5281/zenodo.17858802',
    zenodo_nobel_package: 'https://doi.org/10.5281/zenodo.17858910',
    dnalang_dev: 'https://dnalang.dev',
    lambda_phi_research: 'https://lambda-phi-research.vercel.app',
    github: 'https://github.com/devinphillipdavis/dnalang',
    arxiv_abstract: 'https://arxiv.org/abs/PENDING', // Update when submitted
  },

  // Reddit targets for viral launch
  REDDIT_TARGETS: [
    'r/QuantumComputing',
    'r/Physics',
    'r/CryptoCurrency',
    'r/defi',
    'r/programming',
    'r/MachineLearning',
    'r/Futurology',
  ],
};

// ============================================
// IN-MEMORY STATE (Replace with DB in production)
// ============================================
interface Contribution {
  id: string;
  wallet: string;
  email?: string;
  amountUSD: number;
  amountETH: number;
  qbyteAllocation: number;
  bonusPercent: number;
  txHash?: string;
  timestamp: number;
  status: 'pending' | 'confirmed' | 'claimed';
  source?: string; // reddit, zenodo, twitter, direct
}

interface LaunchState {
  totalRaisedUSD: number;
  totalContributors: number;
  contributions: Contribution[];
  status: 'pending' | 'active' | 'funded' | 'deployed';
  deploymentTxHash?: string;
  mainnetContracts?: {
    token: string;
    staking: string;
    mining: string;
  };
  milestones: {
    firstContribution?: number;
    softCapReached?: number;
    hardCapReached?: number;
    deployed?: number;
  };
}

// Simulated state - in production, use database
let launchState: LaunchState = {
  totalRaisedUSD: 0,
  totalContributors: 0,
  contributions: [],
  status: 'active',
  milestones: {},
};

// ============================================
// HELPER FUNCTIONS
// ============================================

function calculateQbyteAllocation(amountUSD: number, currentTotal: number): { allocation: number; bonus: number } {
  const progress = currentTotal / LAUNCH_CONFIG.HARD_CAP;

  // Find applicable bonus tier
  let bonusPercent = 0;
  for (const tier of LAUNCH_CONFIG.BONUS_TIERS) {
    if (progress < tier.threshold) {
      bonusPercent = tier.bonus;
      break;
    }
  }

  // Base rate: proportional share of contributor allocation
  const baseAllocation = (amountUSD / LAUNCH_CONFIG.HARD_CAP) * LAUNCH_CONFIG.CONTRIBUTOR_ALLOCATION;
  const bonusAllocation = baseAllocation * bonusPercent;

  return {
    allocation: Math.floor(baseAllocation + bonusAllocation),
    bonus: bonusPercent * 100,
  };
}

function checkAutoDeployTrigger(): boolean {
  return launchState.totalRaisedUSD >= LAUNCH_CONFIG.SOFT_CAP;
}

// Generate viral share text
function generateShareText(contribution: Contribution): string {
  return `🚀 Just backed the QBYTE quantum computing launchpad!

💰 ${contribution.qbyteAllocation.toLocaleString()} QBYTE reserved
🔬 Built on peer-reviewed physics (DOI: 10.5281/zenodo.17858632)
⚛️ First coherence-based cryptocurrency

Join the launch: https://dnalang-qbyte-platform.vercel.app/launchpad

#QBYTE #QuantumComputing #DeFi #Physics`;
}

// ============================================
// API HANDLERS
// ============================================

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const action = searchParams.get('action');

  // Special actions
  if (action === 'share-text') {
    const wallet = searchParams.get('wallet');
    if (wallet) {
      const contribution = launchState.contributions.find(
        c => c.wallet.toLowerCase() === wallet.toLowerCase()
      );
      if (contribution) {
        return NextResponse.json({
          success: true,
          shareText: generateShareText(contribution),
        });
      }
    }
    return NextResponse.json({
      success: true,
      shareText: `🚀 The QBYTE quantum launchpad is LIVE!

🔬 Peer-reviewed physics: DOI 10.5281/zenodo.17858632
⚛️ First coherence-based cryptocurrency
💎 Early bird bonus: 50% more QBYTE

Join: https://dnalang-qbyte-platform.vercel.app/launchpad

#QBYTE #QuantumComputing`,
    });
  }

  if (action === 'links') {
    return NextResponse.json({
      success: true,
      links: LAUNCH_CONFIG.LINKS,
      redditTargets: LAUNCH_CONFIG.REDDIT_TARGETS,
    });
  }

  const progress = (launchState.totalRaisedUSD / LAUNCH_CONFIG.HARD_CAP) * 100;
  const softCapProgress = (launchState.totalRaisedUSD / LAUNCH_CONFIG.SOFT_CAP) * 100;

  // Calculate current bonus tier
  let currentBonus = 0;
  for (const tier of LAUNCH_CONFIG.BONUS_TIERS) {
    if (progress / 100 < tier.threshold) {
      currentBonus = tier.bonus * 100;
      break;
    }
  }

  // Calculate QBYTE per $1
  const { allocation } = calculateQbyteAllocation(1, launchState.totalRaisedUSD);

  return NextResponse.json({
    success: true,
    launchpad: {
      status: launchState.status,
      softCap: LAUNCH_CONFIG.SOFT_CAP,
      hardCap: LAUNCH_CONFIG.HARD_CAP,
      totalRaised: launchState.totalRaisedUSD,
      totalContributors: launchState.totalContributors,
      progress: Math.min(progress, 100),
      softCapProgress: Math.min(softCapProgress, 100),
      softCapReached: launchState.totalRaisedUSD >= LAUNCH_CONFIG.SOFT_CAP,
      hardCapReached: launchState.totalRaisedUSD >= LAUNCH_CONFIG.HARD_CAP,
      currentBonus,
      qbytePerDollar: allocation,
      minContribution: LAUNCH_CONFIG.MIN_CONTRIBUTION_USD,
      maxContribution: LAUNCH_CONFIG.MAX_CONTRIBUTION_USD,
      treasuryWallet: LAUNCH_CONFIG.TREASURY_WALLET,
      contributorAllocation: LAUNCH_CONFIG.CONTRIBUTOR_ALLOCATION,
      bonusTiers: LAUNCH_CONFIG.BONUS_TIERS.map(t => ({
        upTo: `${t.threshold * 100}%`,
        bonus: `${t.bonus * 100}%`,
      })),
      milestones: launchState.milestones,
    },
    // Research links for credibility
    research: LAUNCH_CONFIG.LINKS,
    // Recent contributions (anonymized)
    recentContributions: launchState.contributions
      .slice(-10)
      .reverse()
      .map(c => ({
        wallet: `${c.wallet.slice(0, 6)}...${c.wallet.slice(-4)}`,
        amount: c.amountUSD,
        qbyte: c.qbyteAllocation,
        bonus: c.bonusPercent,
        timestamp: c.timestamp,
        source: c.source || 'direct',
      })),
    // Mainnet info if deployed
    mainnet: launchState.status === 'deployed' ? {
      contracts: launchState.mainnetContracts,
      deploymentTx: launchState.deploymentTxHash,
    } : null,
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action } = body;

    switch (action) {
      case 'contribute': {
        const { wallet, amountUSD, email, txHash, source } = body;

        // Validation
        if (!wallet || typeof wallet !== 'string' || !wallet.startsWith('0x')) {
          return NextResponse.json(
            { success: false, error: 'Valid wallet address required' },
            { status: 400 }
          );
        }

        if (!amountUSD || amountUSD < LAUNCH_CONFIG.MIN_CONTRIBUTION_USD) {
          return NextResponse.json(
            { success: false, error: `Minimum contribution is $${LAUNCH_CONFIG.MIN_CONTRIBUTION_USD}` },
            { status: 400 }
          );
        }

        if (amountUSD > LAUNCH_CONFIG.MAX_CONTRIBUTION_USD) {
          return NextResponse.json(
            { success: false, error: `Maximum contribution is $${LAUNCH_CONFIG.MAX_CONTRIBUTION_USD}` },
            { status: 400 }
          );
        }

        // Check if hard cap would be exceeded
        if (launchState.totalRaisedUSD + amountUSD > LAUNCH_CONFIG.HARD_CAP) {
          const remaining = LAUNCH_CONFIG.HARD_CAP - launchState.totalRaisedUSD;
          return NextResponse.json(
            { success: false, error: `Only $${remaining} remaining until hard cap` },
            { status: 400 }
          );
        }

        // Calculate allocation
        const { allocation, bonus } = calculateQbyteAllocation(amountUSD, launchState.totalRaisedUSD);

        // Create contribution record
        const contribution: Contribution = {
          id: `contrib_${Date.now()}_${Math.random().toString(36).slice(2)}`,
          wallet: wallet.toLowerCase(),
          email,
          amountUSD,
          amountETH: amountUSD / 3500, // Approximate ETH conversion
          qbyteAllocation: allocation,
          bonusPercent: bonus,
          txHash,
          timestamp: Date.now(),
          status: txHash ? 'confirmed' : 'pending',
          source: source || 'direct',
        };

        // Track first contribution milestone
        if (launchState.contributions.length === 0) {
          launchState.milestones.firstContribution = Date.now();
        }

        // Update state
        launchState.contributions.push(contribution);
        launchState.totalRaisedUSD += amountUSD;

        // Count unique contributors
        const uniqueWallets = new Set(launchState.contributions.map(c => c.wallet));
        launchState.totalContributors = uniqueWallets.size;

        // Check for auto-deploy trigger
        if (checkAutoDeployTrigger() && launchState.status === 'active') {
          launchState.status = 'funded';
          launchState.milestones.softCapReached = Date.now();
          console.log('[LAUNCHPAD] 🚀 SOFT CAP REACHED! Ready for deployment.');
        }

        if (launchState.totalRaisedUSD >= LAUNCH_CONFIG.HARD_CAP) {
          launchState.milestones.hardCapReached = Date.now();
          console.log('[LAUNCHPAD] 💎 HARD CAP REACHED! Closing contributions.');
        }

        // Generate share text for viral spread
        const shareText = generateShareText(contribution);

        return NextResponse.json({
          success: true,
          contribution: {
            id: contribution.id,
            amountUSD: contribution.amountUSD,
            qbyteAllocation: contribution.qbyteAllocation,
            bonusPercent: contribution.bonusPercent,
            status: contribution.status,
          },
          launchpad: {
            totalRaised: launchState.totalRaisedUSD,
            progress: (launchState.totalRaisedUSD / LAUNCH_CONFIG.HARD_CAP) * 100,
            softCapReached: launchState.totalRaisedUSD >= LAUNCH_CONFIG.SOFT_CAP,
            status: launchState.status,
          },
          // For viral sharing
          shareText,
          shareLinks: {
            twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`,
            reddit: `https://reddit.com/submit?title=${encodeURIComponent('QBYTE Quantum Launchpad - Peer-Reviewed Physics Meets DeFi')}&url=${encodeURIComponent('https://dnalang-qbyte-platform.vercel.app/launchpad')}`,
          },
        });
      }

      case 'check_wallet': {
        const { wallet } = body;

        if (!wallet) {
          return NextResponse.json(
            { success: false, error: 'Wallet address required' },
            { status: 400 }
          );
        }

        const walletContributions = launchState.contributions.filter(
          c => c.wallet.toLowerCase() === wallet.toLowerCase()
        );

        const totalContributed = walletContributions.reduce((sum, c) => sum + c.amountUSD, 0);
        const totalQbyte = walletContributions.reduce((sum, c) => sum + c.qbyteAllocation, 0);

        return NextResponse.json({
          success: true,
          wallet: {
            address: wallet,
            totalContributed,
            totalQbyteAllocation: totalQbyte,
            contributions: walletContributions.map(c => ({
              id: c.id,
              amountUSD: c.amountUSD,
              qbyte: c.qbyteAllocation,
              bonus: c.bonusPercent,
              timestamp: c.timestamp,
              status: c.status,
            })),
            canClaimAt: launchState.status === 'deployed' ? 'now' : 'after_launch',
          },
        });
      }

      case 'confirm_payment': {
        // Called after verifying on-chain payment
        const { contributionId, txHash } = body;

        const contribution = launchState.contributions.find(c => c.id === contributionId);
        if (contribution) {
          contribution.status = 'confirmed';
          contribution.txHash = txHash;
        }

        return NextResponse.json({ success: true });
      }

      default:
        return NextResponse.json(
          { success: false, error: 'Invalid action' },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error('Launchpad API error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to process request' },
      { status: 500 }
    );
  }
}
