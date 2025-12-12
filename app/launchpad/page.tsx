'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  Rocket,
  Zap,
  TrendingUp,
  Users,
  Clock,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Gift,
  Target,
  Wallet,
  ArrowRight,
  RefreshCw,
  Copy,
  Check,
} from 'lucide-react';

interface LaunchpadData {
  status: 'pending' | 'active' | 'funded' | 'deployed';
  softCap: number;
  hardCap: number;
  totalRaised: number;
  totalContributors: number;
  progress: number;
  softCapProgress: number;
  softCapReached: boolean;
  hardCapReached: boolean;
  currentBonus: number;
  qbytePerDollar: number;
  minContribution: number;
  maxContribution: number;
  treasuryWallet: string;
  contributorAllocation: number;
  bonusTiers: { upTo: string; bonus: string }[];
}

interface RecentContribution {
  wallet: string;
  amount: number;
  qbyte: number;
  bonus: number;
  timestamp: number;
}

export default function LaunchpadPage() {
  const [launchpad, setLaunchpad] = useState<LaunchpadData | null>(null);
  const [recentContributions, setRecentContributions] = useState<RecentContribution[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  // Contribution form
  const [contributionAmount, setContributionAmount] = useState('');
  const [walletAddress, setWalletAddress] = useState('');
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState<{
    success: boolean;
    message: string;
    allocation?: number;
  } | null>(null);

  // Copy state
  const [copied, setCopied] = useState(false);

  // Fetch launchpad data
  const fetchLaunchpad = useCallback(async () => {
    try {
      const res = await fetch('/api/launchpad');
      const data = await res.json();

      if (data.success) {
        setLaunchpad(data.launchpad);
        setRecentContributions(data.recentContributions || []);
      }
    } catch (err) {
      console.error('Failed to fetch launchpad:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLaunchpad();
    // Poll every 5 seconds for live updates
    const interval = setInterval(fetchLaunchpad, 5000);
    return () => clearInterval(interval);
  }, [fetchLaunchpad]);

  // Handle contribution
  const handleContribute = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitResult(null);

    if (!walletAddress || !walletAddress.startsWith('0x')) {
      setError('Please enter a valid wallet address');
      return;
    }

    const amount = parseFloat(contributionAmount);
    if (isNaN(amount) || amount < (launchpad?.minContribution || 10)) {
      setError(`Minimum contribution is $${launchpad?.minContribution || 10}`);
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await fetch('/api/launchpad', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'contribute',
          wallet: walletAddress,
          amountUSD: amount,
          email: email || undefined,
        }),
      });

      const data = await res.json();

      if (data.success) {
        setSubmitResult({
          success: true,
          message: `Successfully reserved ${data.contribution.qbyteAllocation.toLocaleString()} QBYTE!`,
          allocation: data.contribution.qbyteAllocation,
        });
        setContributionAmount('');
        fetchLaunchpad(); // Refresh data
      } else {
        setError(data.error || 'Contribution failed');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Copy wallet address
  const copyWallet = () => {
    if (launchpad?.treasuryWallet) {
      navigator.clipboard.writeText(launchpad.treasuryWallet);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Calculate estimated allocation
  const estimatedAllocation = contributionAmount && launchpad
    ? Math.floor(parseFloat(contributionAmount) * launchpad.qbytePerDollar * (1 + launchpad.currentBonus / 100))
    : 0;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0b0b0f] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-2 border-[#0052ff] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <div className="text-[#71717a]">Loading launchpad...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0b0b0f]">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#0b0b0f]/80 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#0052ff] flex items-center justify-center">
              <span className="text-white font-bold text-sm">Q</span>
            </div>
            <span className="text-white font-semibold text-lg">QBYTE</span>
          </Link>

          <div className="flex items-center gap-4">
            <Link href="/" className="text-[#a1a1aa] hover:text-white text-sm">
              Home
            </Link>
            <Link
              href="/register"
              className="px-4 py-2 bg-[#0052ff] hover:bg-[#0047e1] text-white text-sm font-semibold rounded-lg"
            >
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Live Ticker Banner */}
      {launchpad && (
        <div className="fixed top-16 left-0 right-0 z-40 bg-gradient-to-r from-[#0052ff] to-[#00d4aa] overflow-hidden">
          <div className="animate-marquee whitespace-nowrap py-2">
            <span className="mx-8 text-white text-sm font-medium">
              <Rocket className="w-4 h-4 inline mr-2" />
              QBYTE LAUNCHPAD LIVE
            </span>
            <span className="mx-8 text-white text-sm">
              ${launchpad.totalRaised.toLocaleString()} / ${launchpad.hardCap.toLocaleString()} raised
            </span>
            <span className="mx-8 text-white text-sm">
              {launchpad.totalContributors} contributors
            </span>
            <span className="mx-8 text-white text-sm font-bold">
              {launchpad.currentBonus}% BONUS ACTIVE
            </span>
            <span className="mx-8 text-white text-sm">
              {launchpad.qbytePerDollar.toLocaleString()} QBYTE per $1
            </span>
            {launchpad.softCapReached && (
              <span className="mx-8 text-[#00ff88] text-sm font-bold">
                SOFT CAP REACHED - LAUNCH IMMINENT
              </span>
            )}
            <span className="mx-8 text-white text-sm">
              <Rocket className="w-4 h-4 inline mr-2" />
              QBYTE LAUNCHPAD LIVE
            </span>
            <span className="mx-8 text-white text-sm">
              ${launchpad.totalRaised.toLocaleString()} / ${launchpad.hardCap.toLocaleString()} raised
            </span>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="pt-32 pb-20 px-6">
        <div className="max-w-6xl mx-auto">
          {/* Hero */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#0052ff]/10 border border-[#0052ff]/30 mb-6">
              <span className="w-2 h-2 rounded-full bg-[#00d68f] animate-pulse" />
              <span className="text-[#0052ff] text-sm font-medium">Community Launch Active</span>
            </div>

            <h1 className="text-4xl md:text-6xl font-bold text-white mb-4">
              Fund the Launch,
              <br />
              <span className="text-[#0052ff]">Own the Future</span>
            </h1>

            <p className="text-xl text-[#a1a1aa] max-w-2xl mx-auto mb-8">
              Contribute to the QBYTE mainnet launch. Get proportional token allocation with early-bird bonuses.
              When we hit soft cap, we deploy automatically.
            </p>
          </div>

          {/* Progress Card */}
          {launchpad && (
            <div className="bg-[#111118] border border-white/10 rounded-2xl p-8 mb-8">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
                <div>
                  <div className="text-sm text-[#71717a] mb-1">Total Raised</div>
                  <div className="text-4xl font-bold text-white">
                    ${launchpad.totalRaised.toLocaleString()}
                    <span className="text-lg text-[#71717a] font-normal ml-2">
                      / ${launchpad.hardCap.toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="flex gap-8">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-[#0052ff]">{launchpad.totalContributors}</div>
                    <div className="text-sm text-[#71717a]">Contributors</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-[#00d68f]">{launchpad.currentBonus}%</div>
                    <div className="text-sm text-[#71717a]">Current Bonus</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-[#ffaa00]">
                      {(launchpad.qbytePerDollar * (1 + launchpad.currentBonus / 100)).toLocaleString()}
                    </div>
                    <div className="text-sm text-[#71717a]">QBYTE/$1</div>
                  </div>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="relative mb-6">
                <div className="h-4 bg-[#1c1c24] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#0052ff] to-[#00d4aa] transition-all duration-500"
                    style={{ width: `${launchpad.progress}%` }}
                  />
                </div>

                {/* Soft cap marker */}
                <div
                  className="absolute top-0 h-4 w-0.5 bg-[#ffaa00]"
                  style={{ left: `${(launchpad.softCap / launchpad.hardCap) * 100}%` }}
                />
                <div
                  className="absolute top-6 text-xs text-[#ffaa00] -translate-x-1/2"
                  style={{ left: `${(launchpad.softCap / launchpad.hardCap) * 100}%` }}
                >
                  Soft Cap ${launchpad.softCap}
                </div>
              </div>

              {/* Status Indicators */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className={`p-4 rounded-xl border ${launchpad.softCapReached ? 'bg-[#00d68f]/10 border-[#00d68f]/30' : 'bg-[#1c1c24] border-white/5'}`}>
                  <div className="flex items-center gap-2 mb-2">
                    {launchpad.softCapReached ? (
                      <CheckCircle2 className="w-5 h-5 text-[#00d68f]" />
                    ) : (
                      <Target className="w-5 h-5 text-[#71717a]" />
                    )}
                    <span className={launchpad.softCapReached ? 'text-[#00d68f]' : 'text-[#71717a]'}>
                      Soft Cap
                    </span>
                  </div>
                  <div className="text-lg font-semibold text-white">
                    {launchpad.softCapReached ? 'Reached!' : `${launchpad.softCapProgress.toFixed(0)}%`}
                  </div>
                </div>

                <div className={`p-4 rounded-xl border ${launchpad.hardCapReached ? 'bg-[#00d68f]/10 border-[#00d68f]/30' : 'bg-[#1c1c24] border-white/5'}`}>
                  <div className="flex items-center gap-2 mb-2">
                    {launchpad.hardCapReached ? (
                      <CheckCircle2 className="w-5 h-5 text-[#00d68f]" />
                    ) : (
                      <TrendingUp className="w-5 h-5 text-[#71717a]" />
                    )}
                    <span className={launchpad.hardCapReached ? 'text-[#00d68f]' : 'text-[#71717a]'}>
                      Hard Cap
                    </span>
                  </div>
                  <div className="text-lg font-semibold text-white">
                    {launchpad.hardCapReached ? 'Reached!' : `${launchpad.progress.toFixed(0)}%`}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#1c1c24] border border-white/5">
                  <div className="flex items-center gap-2 mb-2">
                    <Gift className="w-5 h-5 text-[#ffaa00]" />
                    <span className="text-[#71717a]">Your Bonus</span>
                  </div>
                  <div className="text-lg font-semibold text-[#ffaa00]">{launchpad.currentBonus}%</div>
                </div>

                <div className="p-4 rounded-xl bg-[#1c1c24] border border-white/5">
                  <div className="flex items-center gap-2 mb-2">
                    <Zap className="w-5 h-5 text-[#0052ff]" />
                    <span className="text-[#71717a]">Status</span>
                  </div>
                  <div className="text-lg font-semibold text-white capitalize">{launchpad.status}</div>
                </div>
              </div>
            </div>
          )}

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Contribution Form */}
            <div className="bg-[#111118] border border-white/10 rounded-2xl p-8">
              <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                <Wallet className="w-6 h-6 text-[#0052ff]" />
                Contribute to Launch
              </h2>

              {submitResult?.success ? (
                <div className="text-center py-8">
                  <CheckCircle2 className="w-16 h-16 text-[#00d68f] mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-white mb-2">Contribution Reserved!</h3>
                  <p className="text-[#a1a1aa] mb-4">{submitResult.message}</p>
                  <div className="p-4 bg-[#0052ff]/10 rounded-xl mb-6">
                    <div className="text-sm text-[#71717a] mb-1">Your QBYTE Allocation</div>
                    <div className="text-3xl font-bold text-[#0052ff]">
                      {submitResult.allocation?.toLocaleString()} QBYTE
                    </div>
                  </div>
                  <p className="text-sm text-[#71717a] mb-4">
                    Send payment to the treasury wallet below to confirm your contribution.
                    Tokens will be distributed at mainnet launch.
                  </p>
                  <button
                    onClick={() => setSubmitResult(null)}
                    className="text-[#0052ff] hover:underline"
                  >
                    Make another contribution
                  </button>
                </div>
              ) : (
                <form onSubmit={handleContribute} className="space-y-5">
                  {error && (
                    <div className="p-4 bg-[#ff3b5c]/10 border border-[#ff3b5c]/30 rounded-xl flex items-center gap-3">
                      <AlertCircle className="w-5 h-5 text-[#ff3b5c]" />
                      <span className="text-[#ff3b5c]">{error}</span>
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-medium text-[#a1a1aa] mb-2">
                      Wallet Address <span className="text-[#ff3b5c]">*</span>
                    </label>
                    <input
                      type="text"
                      value={walletAddress}
                      onChange={(e) => setWalletAddress(e.target.value)}
                      placeholder="0x..."
                      required
                      className="w-full bg-[#0b0b0f] border border-white/10 rounded-xl py-3 px-4 text-white placeholder-[#52525b] focus:outline-none focus:border-[#0052ff]/50"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-[#a1a1aa] mb-2">
                      Email <span className="text-[#52525b]">(optional, for updates)</span>
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full bg-[#0b0b0f] border border-white/10 rounded-xl py-3 px-4 text-white placeholder-[#52525b] focus:outline-none focus:border-[#0052ff]/50"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-[#a1a1aa] mb-2">
                      Contribution Amount (USD) <span className="text-[#ff3b5c]">*</span>
                    </label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#71717a]">$</span>
                      <input
                        type="number"
                        value={contributionAmount}
                        onChange={(e) => setContributionAmount(e.target.value)}
                        placeholder={`${launchpad?.minContribution || 10}`}
                        min={launchpad?.minContribution || 10}
                        max={launchpad?.maxContribution || 1000}
                        required
                        className="w-full bg-[#0b0b0f] border border-white/10 rounded-xl py-3 pl-8 pr-4 text-white placeholder-[#52525b] focus:outline-none focus:border-[#0052ff]/50"
                      />
                    </div>
                    <div className="flex justify-between mt-2 text-xs text-[#71717a]">
                      <span>Min: ${launchpad?.minContribution || 10}</span>
                      <span>Max: ${launchpad?.maxContribution || 1000}</span>
                    </div>
                  </div>

                  {/* Estimated allocation */}
                  {estimatedAllocation > 0 && (
                    <div className="p-4 bg-[#0052ff]/10 border border-[#0052ff]/30 rounded-xl">
                      <div className="flex justify-between items-center">
                        <span className="text-[#a1a1aa]">You will receive:</span>
                        <span className="text-2xl font-bold text-[#0052ff]">
                          {estimatedAllocation.toLocaleString()} QBYTE
                        </span>
                      </div>
                      {launchpad && launchpad.currentBonus > 0 && (
                        <div className="text-xs text-[#00d68f] mt-1 text-right">
                          Includes {launchpad.currentBonus}% early-bird bonus!
                        </div>
                      )}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-4 bg-[#0052ff] hover:bg-[#0047e1] disabled:opacity-50 text-white font-semibold rounded-xl transition-all flex items-center justify-center gap-2"
                  >
                    {isSubmitting ? (
                      <>
                        <RefreshCw className="w-5 h-5 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        Reserve My QBYTE
                        <ArrowRight className="w-5 h-5" />
                      </>
                    )}
                  </button>

                  <p className="text-xs text-[#52525b] text-center">
                    After reserving, send ETH/USDC to the treasury wallet to confirm.
                  </p>
                </form>
              )}

              {/* Treasury Wallet */}
              {launchpad && (
                <div className="mt-6 pt-6 border-t border-white/5">
                  <div className="text-sm text-[#71717a] mb-2">Treasury Wallet (Base Network)</div>
                  <div className="flex items-center gap-2">
                    <code className="flex-1 p-3 bg-[#0b0b0f] rounded-lg text-white text-sm font-mono overflow-hidden">
                      {launchpad.treasuryWallet}
                    </code>
                    <button
                      onClick={copyWallet}
                      className="p-3 bg-[#0b0b0f] rounded-lg hover:bg-[#1c1c24] transition-colors"
                    >
                      {copied ? (
                        <Check className="w-5 h-5 text-[#00d68f]" />
                      ) : (
                        <Copy className="w-5 h-5 text-[#71717a]" />
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Bonus Tiers & Recent Activity */}
            <div className="space-y-6">
              {/* Bonus Tiers */}
              {launchpad && (
                <div className="bg-[#111118] border border-white/10 rounded-2xl p-8">
                  <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
                    <Gift className="w-5 h-5 text-[#ffaa00]" />
                    Early Bird Bonuses
                  </h2>

                  <div className="space-y-3">
                    {launchpad.bonusTiers.map((tier, i) => {
                      const isActive = i === launchpad.bonusTiers.findIndex(
                        t => parseFloat(t.bonus) === launchpad.currentBonus
                      );
                      const isPast = parseFloat(tier.bonus) > launchpad.currentBonus;

                      return (
                        <div
                          key={i}
                          className={`p-4 rounded-xl border ${
                            isActive
                              ? 'bg-[#ffaa00]/10 border-[#ffaa00]/50'
                              : isPast
                              ? 'bg-[#1c1c24]/50 border-white/5 opacity-50'
                              : 'bg-[#1c1c24] border-white/5'
                          }`}
                        >
                          <div className="flex justify-between items-center">
                            <div>
                              <span className="text-[#a1a1aa]">First {tier.upTo} funded</span>
                              {isActive && (
                                <span className="ml-2 px-2 py-0.5 bg-[#ffaa00] text-[#0b0b0f] text-xs font-bold rounded">
                                  ACTIVE
                                </span>
                              )}
                              {isPast && (
                                <span className="ml-2 text-xs text-[#52525b]">Ended</span>
                              )}
                            </div>
                            <span className={`text-xl font-bold ${isActive ? 'text-[#ffaa00]' : 'text-white'}`}>
                              +{tier.bonus}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Recent Contributions */}
              <div className="bg-[#111118] border border-white/10 rounded-2xl p-8">
                <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
                  <Users className="w-5 h-5 text-[#0052ff]" />
                  Recent Contributions
                </h2>

                {recentContributions.length > 0 ? (
                  <div className="space-y-3">
                    {recentContributions.map((c, i) => (
                      <div key={i} className="flex items-center justify-between p-3 bg-[#0b0b0f] rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-[#0052ff]/20 flex items-center justify-center">
                            <Wallet className="w-4 h-4 text-[#0052ff]" />
                          </div>
                          <div>
                            <div className="text-sm text-white font-mono">{c.wallet}</div>
                            <div className="text-xs text-[#71717a]">
                              {new Date(c.timestamp).toLocaleTimeString()}
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-semibold text-white">${c.amount}</div>
                          <div className="text-xs text-[#00d68f]">
                            {c.qbyte.toLocaleString()} QBYTE
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-[#71717a]">
                    <Users className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>No contributions yet.</p>
                    <p className="text-sm">Be the first!</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Scientific Credibility - Zenodo Research */}
          <div className="mt-16 bg-gradient-to-r from-[#0052ff]/10 via-transparent to-[#00d4aa]/10 rounded-2xl p-8 border border-white/10">
            <div className="text-center mb-8">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#ffaa00]/10 border border-[#ffaa00]/30 text-[#ffaa00] text-xs font-medium mb-4">
                PEER-REVIEWED PHYSICS
              </span>
              <h2 className="text-3xl font-bold text-white mb-4">Built on Real Science</h2>
              <p className="text-[#a1a1aa] max-w-2xl mx-auto">
                QBYTE{"'"}s coherence metrics are derived from published quantum physics research.
                All data is independently verifiable through IBM Quantum job IDs.
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <a
                href="https://doi.org/10.5281/zenodo.17857733"
                target="_blank"
                rel="noopener noreferrer"
                className="p-4 bg-[#111118] rounded-xl border border-white/10 hover:border-[#0052ff]/50 transition-colors group"
              >
                <div className="text-xs text-[#71717a] mb-1">Raw Quantum Data</div>
                <div className="text-sm font-semibold text-white group-hover:text-[#0052ff] flex items-center gap-2">
                  DOI: 10.5281/zenodo.17857733
                  <ExternalLink className="w-3 h-3" />
                </div>
                <div className="text-xs text-[#52525b] mt-1">103 IBM Quantum Jobs</div>
              </a>

              <a
                href="https://doi.org/10.5281/zenodo.17858632"
                target="_blank"
                rel="noopener noreferrer"
                className="p-4 bg-[#111118] rounded-xl border border-white/10 hover:border-[#0052ff]/50 transition-colors group"
              >
                <div className="text-xs text-[#71717a] mb-1">τ-Phase Anomaly</div>
                <div className="text-sm font-semibold text-white group-hover:text-[#0052ff] flex items-center gap-2">
                  DOI: 10.5281/zenodo.17858632
                  <ExternalLink className="w-3 h-3" />
                </div>
                <div className="text-xs text-[#52525b] mt-1">p {"<"} 10⁻¹⁴ Statistical Significance</div>
              </a>

              <a
                href="https://doi.org/10.5281/zenodo.17858802"
                target="_blank"
                rel="noopener noreferrer"
                className="p-4 bg-[#111118] rounded-xl border border-white/10 hover:border-[#0052ff]/50 transition-colors group"
              >
                <div className="text-xs text-[#71717a] mb-1">Statistical Validation</div>
                <div className="text-sm font-semibold text-white group-hover:text-[#0052ff] flex items-center gap-2">
                  DOI: 10.5281/zenodo.17858802
                  <ExternalLink className="w-3 h-3" />
                </div>
                <div className="text-xs text-[#52525b] mt-1">Cohen{"'"}s d = 1.65 Effect Size</div>
              </a>

              <a
                href="https://dnalang.dev"
                target="_blank"
                rel="noopener noreferrer"
                className="p-4 bg-[#111118] rounded-xl border border-white/10 hover:border-[#00d4aa]/50 transition-colors group"
              >
                <div className="text-xs text-[#71717a] mb-1">Developer Platform</div>
                <div className="text-sm font-semibold text-white group-hover:text-[#00d4aa] flex items-center gap-2">
                  dnalang.dev
                  <ExternalLink className="w-3 h-3" />
                </div>
                <div className="text-xs text-[#52525b] mt-1">Quantum SDK & Documentation</div>
              </a>

              <Link
                href="/"
                className="p-4 bg-[#111118] rounded-xl border border-white/10 hover:border-[#ffaa00]/50 transition-colors group"
              >
                <div className="text-xs text-[#71717a] mb-1">Mining Platform</div>
                <div className="text-sm font-semibold text-white group-hover:text-[#ffaa00] flex items-center gap-2">
                  QBYTE Mining
                  <ArrowRight className="w-3 h-3" />
                </div>
                <div className="text-xs text-[#52525b] mt-1">Mine & Stake After Launch</div>
              </Link>
            </div>

            <div className="flex flex-wrap justify-center gap-4">
              <div className="flex items-center gap-2 px-4 py-2 bg-[#0b0b0f] rounded-lg">
                <span className="text-[#00d68f] text-sm font-mono">ΛΦ = 2.176435 × 10⁻⁸</span>
                <span className="text-[#52525b] text-xs">Universal Memory Constant</span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 bg-[#0b0b0f] rounded-lg">
                <span className="text-[#0052ff] text-sm font-mono">τ₀ ≈ 46 μs</span>
                <span className="text-[#52525b] text-xs">Coherence Period</span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 bg-[#0b0b0f] rounded-lg">
                <span className="text-[#ffaa00] text-sm font-mono">490,596 shots</span>
                <span className="text-[#52525b] text-xs">Verified Quantum Data</span>
              </div>
            </div>
          </div>

          {/* How It Works */}
          <div className="mt-16">
            <h2 className="text-3xl font-bold text-white text-center mb-12">How It Works</h2>

            <div className="grid md:grid-cols-4 gap-6">
              {[
                {
                  step: '01',
                  title: 'Reserve QBYTE',
                  desc: 'Enter your wallet and contribution amount. Your allocation is locked in at current bonus rate.',
                  icon: Wallet,
                },
                {
                  step: '02',
                  title: 'Send Payment',
                  desc: 'Transfer ETH or USDC to the treasury wallet on Base network to confirm your contribution.',
                  icon: ArrowRight,
                },
                {
                  step: '03',
                  title: 'Auto-Deploy',
                  desc: 'When soft cap ($1,000) is reached, mainnet deployment triggers automatically.',
                  icon: Rocket,
                },
                {
                  step: '04',
                  title: 'Claim Tokens',
                  desc: 'Your QBYTE allocation is distributed to your wallet at mainnet launch.',
                  icon: Gift,
                },
              ].map((item, i) => (
                <div key={i} className="relative">
                  <div className="text-6xl font-bold text-white/5 mb-4">{item.step}</div>
                  <div className="w-12 h-12 rounded-xl bg-[#0052ff]/10 flex items-center justify-center mb-4">
                    <item.icon className="w-6 h-6 text-[#0052ff]" />
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-2">{item.title}</h3>
                  <p className="text-[#a1a1aa] text-sm">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      {/* Custom marquee animation */}
      <style jsx>{`
        @keyframes marquee {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }
        .animate-marquee {
          animation: marquee 20s linear infinite;
          display: flex;
        }
      `}</style>
    </div>
  );
}
