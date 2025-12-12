'use client';

/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * /leaderboard - qBYTE MINING LEADERBOARD
 * 
 * Top miners, top organisms, and coherence anomalies.
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { useState, useEffect } from 'react';
import {
  Trophy,
  Crown,
  Medal,
  Star,
  Zap,
  Activity,
  TrendingUp,
  Clock,
  Sparkles
} from 'lucide-react';

interface MinerRank {
  rank: number;
  username: string;
  totalQbyte: number;
  totalJobs: number;
  avgLambda: number;
  tier: string;
}

interface OrganismRank {
  rank: number;
  name: string;
  author: string;
  totalRuns: number;
  avgLambda: number;
  avgFitness: number;
}

interface AnomalyRecord {
  id: string;
  description: string;
  lambda: number;
  phi: number;
  gamma: number;
  xi: number;
  discoveredBy: string;
  discoveredAt: string;
}

type TabType = 'miners' | 'organisms' | 'anomalies';

export default function LeaderboardPage() {
  const [activeTab, setActiveTab] = useState<TabType>('miners');
  const [miners, setMiners] = useState<MinerRank[]>([]);
  const [organisms, setOrganisms] = useState<OrganismRank[]>([]);
  const [anomalies, setAnomalies] = useState<AnomalyRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'all'>('week');

  useEffect(() => {
    fetchLeaderboard();
  }, [timeRange]);

  const fetchLeaderboard = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/leaderboard?range=${timeRange}`);
      if (res.ok) {
        const data = await res.json();
        setMiners(data.miners || []);
        setOrganisms(data.organisms || []);
        setAnomalies(data.anomalies || []);
      }
    } catch (err) {
      console.error('Failed to fetch leaderboard:', err);
    } finally {
      setLoading(false);
    }
  };

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Crown className="w-5 h-5 text-yellow-400" />;
    if (rank === 2) return <Medal className="w-5 h-5 text-gray-300" />;
    if (rank === 3) return <Medal className="w-5 h-5 text-amber-600" />;
    return <span className="text-gray-500 font-mono w-5 text-center">{rank}</span>;
  };

  const getTierColor = (tier: string) => {
    switch (tier) {
      case 'sovereign': return 'text-yellow-400 bg-yellow-900/20';
      case 'entangler': return 'text-purple-400 bg-purple-900/20';
      case 'resonator': return 'text-cyan-400 bg-cyan-900/20';
      default: return 'text-gray-400 bg-gray-800/50';
    }
  };

  const formatNumber = (num: number) => {
    if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(2)}M`;
    if (num >= 1_000) return `${(num / 1_000).toFixed(2)}K`;
    return num.toLocaleString();
  };

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <div className="border-b border-purple-900/50 bg-gradient-to-r from-purple-900/20 via-yellow-900/10 to-black">
        <div className="max-w-6xl mx-auto px-4 py-8">
          <div className="flex items-center gap-4 mb-4">
            <Trophy className="w-10 h-10 text-yellow-400" />
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-yellow-400 to-purple-400 bg-clip-text text-transparent">
                Leaderboard
              </h1>
              <p className="text-gray-400">Top miners pushing Λ up and Γ down</p>
            </div>
          </div>

          {/* Time Range Selector */}
          <div className="flex gap-2 mt-6">
            {(['week', 'month', 'all'] as const).map((range) => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  timeRange === range
                    ? 'bg-purple-600 text-white'
                    : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                }`}
              >
                {range === 'week' ? 'This Week' : range === 'month' ? 'This Month' : 'All Time'}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Tab Navigation */}
        <div className="flex gap-1 mb-8 bg-gray-900/50 p-1 rounded-xl w-fit">
          <TabButton
            active={activeTab === 'miners'}
            onClick={() => setActiveTab('miners')}
            icon={<Zap className="w-4 h-4" />}
            label="Top Miners"
          />
          <TabButton
            active={activeTab === 'organisms'}
            onClick={() => setActiveTab('organisms')}
            icon={<Activity className="w-4 h-4" />}
            label="Top Organisms"
          />
          <TabButton
            active={activeTab === 'anomalies'}
            onClick={() => setActiveTab('anomalies')}
            icon={<Sparkles className="w-4 h-4" />}
            label="Anomalies"
          />
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-purple-500"></div>
          </div>
        ) : (
          <>
            {/* Miners Leaderboard */}
            {activeTab === 'miners' && (
              <div className="bg-gray-900/50 rounded-xl border border-purple-900/30 overflow-hidden">
                <div className="grid grid-cols-[60px_1fr_120px_120px_100px_100px] gap-4 p-4 bg-black/50 text-sm text-gray-400 font-medium">
                  <span>Rank</span>
                  <span>Miner</span>
                  <span className="text-right">qBYTE Earned</span>
                  <span className="text-right">Jobs</span>
                  <span className="text-right">Avg Λ</span>
                  <span className="text-right">Tier</span>
                </div>
                
                {miners.length === 0 ? (
                  <div className="p-12 text-center text-gray-500">
                    <Trophy className="w-12 h-12 mx-auto mb-4 opacity-30" />
                    <p>No miners yet. Be the first!</p>
                  </div>
                ) : (
                  <div className="divide-y divide-purple-900/20">
                    {miners.map((miner) => (
                      <div
                        key={miner.username}
                        className={`grid grid-cols-[60px_1fr_120px_120px_100px_100px] gap-4 p-4 items-center hover:bg-purple-900/10 transition-colors ${
                          miner.rank <= 3 ? 'bg-gradient-to-r from-purple-900/20 to-transparent' : ''
                        }`}
                      >
                        <div className="flex items-center justify-center">
                          {getRankIcon(miner.rank)}
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-600 to-cyan-600 flex items-center justify-center text-sm font-bold">
                            {miner.username.charAt(0).toUpperCase()}
                          </div>
                          <span className="font-medium">@{miner.username}</span>
                        </div>
                        <span className="text-right text-yellow-400 font-medium">
                          {formatNumber(miner.totalQbyte)}
                        </span>
                        <span className="text-right text-gray-400">
                          {formatNumber(miner.totalJobs)}
                        </span>
                        <span className="text-right text-purple-400">
                          {miner.avgLambda.toFixed(4)}
                        </span>
                        <span className={`text-right px-2 py-1 rounded text-xs capitalize ${getTierColor(miner.tier)}`}>
                          {miner.tier}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Organisms Leaderboard */}
            {activeTab === 'organisms' && (
              <div className="bg-gray-900/50 rounded-xl border border-purple-900/30 overflow-hidden">
                <div className="grid grid-cols-[60px_1fr_120px_100px_100px_100px] gap-4 p-4 bg-black/50 text-sm text-gray-400 font-medium">
                  <span>Rank</span>
                  <span>Organism</span>
                  <span>Author</span>
                  <span className="text-right">Runs</span>
                  <span className="text-right">Avg Λ</span>
                  <span className="text-right">Fitness</span>
                </div>
                
                {organisms.length === 0 ? (
                  <div className="p-12 text-center text-gray-500">
                    <Activity className="w-12 h-12 mx-auto mb-4 opacity-30" />
                    <p>No organisms deployed yet.</p>
                  </div>
                ) : (
                  <div className="divide-y divide-purple-900/20">
                    {organisms.map((org) => (
                      <div
                        key={org.name}
                        className={`grid grid-cols-[60px_1fr_120px_100px_100px_100px] gap-4 p-4 items-center hover:bg-purple-900/10 ${
                          org.rank <= 3 ? 'bg-gradient-to-r from-cyan-900/20 to-transparent' : ''
                        }`}
                      >
                        <div className="flex items-center justify-center">
                          {getRankIcon(org.rank)}
                        </div>
                        <div>
                          <span className="font-medium text-cyan-400">{org.name}</span>
                        </div>
                        <span className="text-gray-400 text-sm">@{org.author}</span>
                        <span className="text-right text-gray-400">{formatNumber(org.totalRuns)}</span>
                        <span className="text-right text-purple-400">{org.avgLambda.toFixed(4)}</span>
                        <span className="text-right text-green-400">{org.avgFitness.toFixed(3)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Anomalies */}
            {activeTab === 'anomalies' && (
              <div className="space-y-4">
                <div className="p-4 bg-yellow-900/20 border border-yellow-800/50 rounded-xl">
                  <div className="flex items-center gap-2 mb-2">
                    <Sparkles className="w-5 h-5 text-yellow-400" />
                    <span className="font-medium text-yellow-400">What are Anomalies?</span>
                  </div>
                  <p className="text-sm text-gray-400">
                    Anomalies are unexpected physics discoveries found during mining. 
                    When coherence metrics show patterns that deviate significantly from 
                    theoretical predictions, it may indicate new physics.
                  </p>
                </div>

                {anomalies.length === 0 ? (
                  <div className="bg-gray-900/50 rounded-xl border border-purple-900/30 p-12 text-center text-gray-500">
                    <Sparkles className="w-12 h-12 mx-auto mb-4 opacity-30" />
                    <p>No anomalies discovered yet.</p>
                    <p className="text-sm mt-2">Keep mining to find unexpected physics!</p>
                  </div>
                ) : (
                  <div className="grid gap-4">
                    {anomalies.map((anomaly) => (
                      <div
                        key={anomaly.id}
                        className="bg-gray-900/50 rounded-xl border border-yellow-800/30 p-6 hover:border-yellow-600/50 transition-colors"
                      >
                        <div className="flex items-start justify-between mb-4">
                          <div>
                            <h3 className="font-medium text-yellow-400 mb-1">{anomaly.description}</h3>
                            <p className="text-sm text-gray-500">
                              Discovered by @{anomaly.discoveredBy}
                            </p>
                          </div>
                          <span className="text-xs text-gray-500">
                            {new Date(anomaly.discoveredAt).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="grid grid-cols-4 gap-4 text-sm">
                          <div className="bg-black/50 p-3 rounded-lg">
                            <span className="text-gray-500">Λ</span>
                            <p className="text-purple-400 font-mono">{anomaly.lambda.toFixed(6)}</p>
                          </div>
                          <div className="bg-black/50 p-3 rounded-lg">
                            <span className="text-gray-500">Φ</span>
                            <p className="text-cyan-400 font-mono">{anomaly.phi.toFixed(6)}</p>
                          </div>
                          <div className="bg-black/50 p-3 rounded-lg">
                            <span className="text-gray-500">Γ</span>
                            <p className="text-red-400 font-mono">{anomaly.gamma.toFixed(6)}</p>
                          </div>
                          <div className="bg-black/50 p-3 rounded-lg">
                            <span className="text-gray-500">Ξ</span>
                            <p className="text-green-400 font-mono">{anomaly.xi.toFixed(4)}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        )}

        {/* Call to Action */}
        <div className="mt-12 p-8 bg-gradient-to-r from-purple-900/30 to-cyan-900/30 rounded-xl border border-purple-800/50 text-center">
          <h3 className="text-2xl font-bold mb-3">Join the Competition</h3>
          <p className="text-gray-400 mb-6 max-w-lg mx-auto">
            Install the dnalang-node miner to start earning qBYTE and climb the leaderboard.
            Push Λ up, keep Γ down, discover anomalies.
          </p>
          <div className="flex justify-center gap-4">
            <a
              href="/mine"
              className="px-6 py-3 bg-purple-600 hover:bg-purple-700 rounded-lg font-medium transition-colors"
            >
              Start Mining
            </a>
            <a
              href="/challenge"
              className="px-6 py-3 bg-gray-800 hover:bg-gray-700 rounded-lg font-medium transition-colors"
            >
              View Challenge
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

function TabButton({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
        active
          ? 'bg-purple-600 text-white'
          : 'text-gray-400 hover:text-white hover:bg-gray-800'
      }`}
    >
      {icon}
      {label}
    </button>
  );
}
