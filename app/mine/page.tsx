'use client';

/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * /mine - qBYTE MINING DASHBOARD
 * 
 * Real-time mining stats, node status, and reward tracking.
 * No IBM. Just pure CRSM7D coherence computation.
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { useState, useEffect, useCallback } from 'react';
import { 
  Activity, 
  Cpu, 
  Zap, 
  TrendingUp, 
  Server,
  Play,
  Pause,
  Download,
  RefreshCw,
  Circle,
  AlertCircle
} from 'lucide-react';

interface NodeStats {
  id: string;
  label: string;
  isOnline: boolean;
  lastSeen: string | null;
  trustScore: number;
  totalJobsCompleted: number;
  totalQbyteEarned: number;
  avgLambda: number | null;
}

interface NetworkStats {
  totalMiners: number;
  activeMiners: number;
  totalJobsCompleted: number;
  totalQbyteMined: number;
  avgNetworkLambda: number;
  avgNetworkGamma: number;
  currentDifficulty: number;
}

interface RecentJob {
  jobId: string;
  nodeId: string;
  lambda: number;
  phi: number;
  gamma: number;
  xi: number;
  qbyteReward: number;
  completedAt: string;
  status: string;
}

export default function MinePage() {
  const [nodes, setNodes] = useState<NodeStats[]>([]);
  const [networkStats, setNetworkStats] = useState<NetworkStats | null>(null);
  const [recentJobs, setRecentJobs] = useState<RecentJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      // Fetch network stats
      const statsRes = await fetch('/api/mining/stats');
      if (statsRes.ok) {
        const stats = await statsRes.json();
        setNetworkStats(stats.network);
        setRecentJobs(stats.recentJobs || []);
      }
      
      // If user is logged in, fetch their nodes
      const token = localStorage.getItem('authToken');
      if (token) {
        const nodesRes = await fetch('/api/nodes/register', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (nodesRes.ok) {
          const data = await nodesRes.json();
          setNodes(data.nodes || []);
        }
      }
      
      setError(null);
    } catch (err) {
      setError('Failed to fetch mining data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    
    // Auto-refresh every 10 seconds
    const interval = autoRefresh ? setInterval(fetchData, 10000) : null;
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [fetchData, autoRefresh]);

  const formatNumber = (num: number) => {
    if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(2)}M`;
    if (num >= 1_000) return `${(num / 1_000).toFixed(2)}K`;
    return num.toLocaleString();
  };

  const getStatusColor = (isOnline: boolean) => {
    return isOnline ? 'text-green-500' : 'text-gray-500';
  };

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <div className="border-b border-purple-900/50 bg-gradient-to-r from-purple-900/20 to-black">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">
                qBYTE Mining Dashboard
              </h1>
              <p className="text-gray-400 mt-1">
                Real-time coherence metrics • No IBM dependency • Proof of Coherence
              </p>
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={() => setAutoRefresh(!autoRefresh)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                  autoRefresh 
                    ? 'bg-green-600/20 text-green-400 border border-green-600/50' 
                    : 'bg-gray-800 text-gray-400 border border-gray-700'
                }`}
              >
                <RefreshCw className={`w-4 h-4 ${autoRefresh ? 'animate-spin' : ''}`} />
                {autoRefresh ? 'Live' : 'Paused'}
              </button>
              <a
                href="/packages/dnalang-node"
                className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors"
              >
                <Download className="w-4 h-4" />
                Download Miner
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {error && (
          <div className="mb-6 p-4 bg-red-900/20 border border-red-800 rounded-lg flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-400" />
            <span className="text-red-400">{error}</span>
          </div>
        )}

        {/* Network Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <StatCard
            icon={<Server className="w-6 h-6" />}
            label="Active Miners"
            value={networkStats?.activeMiners || 0}
            subValue={`${networkStats?.totalMiners || 0} total`}
            color="purple"
          />
          <StatCard
            icon={<Activity className="w-6 h-6" />}
            label="Jobs Completed"
            value={formatNumber(networkStats?.totalJobsCompleted || 0)}
            subValue="All time"
            color="cyan"
          />
          <StatCard
            icon={<Zap className="w-6 h-6" />}
            label="qBYTE Mined"
            value={formatNumber(networkStats?.totalQbyteMined || 0)}
            subValue="Total supply"
            color="yellow"
          />
          <StatCard
            icon={<TrendingUp className="w-6 h-6" />}
            label="Network Coherence"
            value={`Λ ${(networkStats?.avgNetworkLambda || 0).toFixed(3)}`}
            subValue={`Γ ${(networkStats?.avgNetworkGamma || 0.092).toFixed(3)}`}
            color="green"
          />
        </div>

        {/* Main Content Grid */}
        <div className="grid md:grid-cols-3 gap-6">
          {/* Your Nodes */}
          <div className="md:col-span-2 bg-gray-900/50 rounded-xl border border-purple-900/30 overflow-hidden">
            <div className="p-4 border-b border-purple-900/30 flex items-center justify-between">
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <Cpu className="w-5 h-5 text-purple-400" />
                Your Mining Nodes
              </h2>
              {nodes.length === 0 && (
                <span className="text-sm text-gray-500">Login to see your nodes</span>
              )}
            </div>
            
            {nodes.length === 0 ? (
              <div className="p-8 text-center">
                <Server className="w-12 h-12 mx-auto text-gray-700 mb-4" />
                <h3 className="text-lg font-medium text-gray-400 mb-2">No Nodes Registered</h3>
                <p className="text-gray-500 mb-4">
                  Install the dnalang-node CLI to start mining qBYTE
                </p>
                <code className="block bg-black p-3 rounded-lg text-sm text-purple-400 font-mono">
                  npm install -g @dnalang/node && dnalang-node register
                </code>
              </div>
            ) : (
              <div className="divide-y divide-purple-900/20">
                {nodes.map((node) => (
                  <div key={node.id} className="p-4 hover:bg-purple-900/10 transition-colors">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <Circle className={`w-3 h-3 ${getStatusColor(node.isOnline)} fill-current`} />
                        <span className="font-medium">{node.label}</span>
                        <span className="text-xs text-gray-500 font-mono">{node.id}</span>
                      </div>
                      <span className={`text-sm ${node.isOnline ? 'text-green-400' : 'text-gray-500'}`}>
                        {node.isOnline ? 'Online' : 'Offline'}
                      </span>
                    </div>
                    <div className="grid grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="text-gray-500">Jobs</span>
                        <p className="font-medium">{node.totalJobsCompleted || 0}</p>
                      </div>
                      <div>
                        <span className="text-gray-500">qBYTE Earned</span>
                        <p className="font-medium text-yellow-400">
                          {formatNumber(node.totalQbyteEarned || 0)}
                        </p>
                      </div>
                      <div>
                        <span className="text-gray-500">Avg Λ</span>
                        <p className="font-medium text-purple-400">
                          {node.avgLambda?.toFixed(4) || 'N/A'}
                        </p>
                      </div>
                      <div>
                        <span className="text-gray-500">Trust Score</span>
                        <p className="font-medium">{(node.trustScore || 1).toFixed(2)}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Start Guide */}
          <div className="bg-gray-900/50 rounded-xl border border-purple-900/30 overflow-hidden">
            <div className="p-4 border-b border-purple-900/30">
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <Play className="w-5 h-5 text-green-400" />
                Quick Start
              </h2>
            </div>
            <div className="p-4 space-y-4">
              <Step
                number={1}
                title="Install Node Client"
                code="npm install -g @dnalang/node"
              />
              <Step
                number={2}
                title="Register Node"
                code="dnalang-node register --token YOUR_TOKEN"
              />
              <Step
                number={3}
                title="Start Mining"
                code="dnalang-node run"
              />
              
              <div className="mt-6 p-3 bg-purple-900/20 rounded-lg border border-purple-800/50">
                <h4 className="font-medium text-purple-400 mb-2">Reward Formula</h4>
                <code className="text-xs text-gray-400 block">
                  R = (αΛ + βΦ + γ(1-Γ) + δlog(1+Ξ)) × e^(-kW₂) × v
                </code>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Jobs */}
        <div className="mt-6 bg-gray-900/50 rounded-xl border border-purple-900/30 overflow-hidden">
          <div className="p-4 border-b border-purple-900/30">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <Activity className="w-5 h-5 text-cyan-400" />
              Recent Network Jobs
            </h2>
          </div>
          
          {recentJobs.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              <Activity className="w-8 h-8 mx-auto mb-2 opacity-50" />
              No recent jobs
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-black/50">
                  <tr>
                    <th className="px-4 py-3 text-left text-gray-400">Job ID</th>
                    <th className="px-4 py-3 text-center text-gray-400">Λ</th>
                    <th className="px-4 py-3 text-center text-gray-400">Φ</th>
                    <th className="px-4 py-3 text-center text-gray-400">Γ</th>
                    <th className="px-4 py-3 text-center text-gray-400">Ξ</th>
                    <th className="px-4 py-3 text-right text-gray-400">Reward</th>
                    <th className="px-4 py-3 text-right text-gray-400">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-purple-900/20">
                  {recentJobs.map((job) => (
                    <tr key={job.jobId} className="hover:bg-purple-900/10">
                      <td className="px-4 py-3 font-mono text-xs text-gray-400">
                        {job.jobId.substring(0, 16)}...
                      </td>
                      <td className="px-4 py-3 text-center text-purple-400">
                        {job.lambda.toFixed(4)}
                      </td>
                      <td className="px-4 py-3 text-center text-cyan-400">
                        {job.phi.toFixed(4)}
                      </td>
                      <td className="px-4 py-3 text-center text-red-400">
                        {job.gamma.toFixed(4)}
                      </td>
                      <td className="px-4 py-3 text-center text-green-400">
                        {job.xi.toFixed(2)}
                      </td>
                      <td className="px-4 py-3 text-right text-yellow-400 font-medium">
                        +{job.qbyteReward.toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span className={`px-2 py-1 rounded text-xs ${
                          job.status === 'verified' 
                            ? 'bg-green-900/30 text-green-400'
                            : 'bg-yellow-900/30 text-yellow-400'
                        }`}>
                          {job.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Info Banner */}
        <div className="mt-8 p-6 bg-gradient-to-r from-purple-900/30 to-cyan-900/30 rounded-xl border border-purple-800/50">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-purple-600/20 rounded-lg">
              <Zap className="w-8 h-8 text-purple-400" />
            </div>
            <div>
              <h3 className="text-xl font-semibold mb-2">No IBM. No QPU Required.</h3>
              <p className="text-gray-400 mb-3">
                qBYTE mining runs pure CRSM7D simulation on commodity hardware. 
                Your CPU computes real coherence metrics (Λ, Φ, Γ, Ξ) and earns 
                rewards based on the quality of quantum state evolution.
              </p>
              <div className="flex gap-4">
                <a href="/whitepaper" className="text-purple-400 hover:text-purple-300 text-sm">
                  Read Whitepaper →
                </a>
                <a href="https://doi.org/10.5281/zenodo.17857733" target="_blank" rel="noopener" className="text-cyan-400 hover:text-cyan-300 text-sm">
                  Zenodo Research →
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ 
  icon, 
  label, 
  value, 
  subValue, 
  color 
}: { 
  icon: React.ReactNode; 
  label: string; 
  value: string | number; 
  subValue: string;
  color: 'purple' | 'cyan' | 'yellow' | 'green';
}) {
  const colorClasses = {
    purple: 'from-purple-600/20 to-purple-900/20 border-purple-800/50 text-purple-400',
    cyan: 'from-cyan-600/20 to-cyan-900/20 border-cyan-800/50 text-cyan-400',
    yellow: 'from-yellow-600/20 to-yellow-900/20 border-yellow-800/50 text-yellow-400',
    green: 'from-green-600/20 to-green-900/20 border-green-800/50 text-green-400',
  };

  return (
    <div className={`p-4 rounded-xl bg-gradient-to-br ${colorClasses[color]} border`}>
      <div className="flex items-center gap-2 mb-2">
        {icon}
        <span className="text-sm text-gray-400">{label}</span>
      </div>
      <div className="text-2xl font-bold">{value}</div>
      <div className="text-xs text-gray-500">{subValue}</div>
    </div>
  );
}

function Step({ number, title, code }: { number: number; title: string; code: string }) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-2">
        <span className="w-6 h-6 rounded-full bg-purple-600 text-white text-xs flex items-center justify-center">
          {number}
        </span>
        <span className="font-medium">{title}</span>
      </div>
      <code className="block bg-black p-2 rounded text-xs text-green-400 font-mono">
        {code}
      </code>
    </div>
  );
}
