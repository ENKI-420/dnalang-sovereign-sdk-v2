"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Send,
  Activity,
  Cpu,
  Network,
  Radio,
  Zap,
  Eye,
  Play,
  Square,
  RefreshCw,
} from "lucide-react";

// ═══════════════════════════════════════════════════════════════════════════════
// PHYSICAL CONSTANTS
// ═══════════════════════════════════════════════════════════════════════════════

const LAMBDA_PHI = 2.176435e-8;
const THETA_LOCK = 51.843;
const PHI_THRESHOLD = 0.7734;
const GAMMA_FIXED = 0.092;

// ═══════════════════════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════════════════════

interface CRSMMetrics {
  phi: number;
  lambda: number;
  gamma: number;
  xi: number;
  event_count: number;
  buffer_size: number;
}

interface Organism {
  organism_id: string;
  name: string;
  status: string;
  metrics: {
    phi: number;
    lambda: number;
    gamma: number;
    xi: number;
  };
  deployed_devices: string[];
}

interface TelemetryEvent {
  timestamp: string;
  type: string;
  data: Record<string, unknown>;
  crsm_vector: {
    phi: number;
    lambda: number;
    gamma: number;
  };
}

interface NLPResponse {
  type: string;
  success?: boolean;
  organism?: Organism;
  message?: string;
  metrics?: CRSMMetrics;
}

// ═══════════════════════════════════════════════════════════════════════════════
// HOOKS
// ═══════════════════════════════════════════════════════════════════════════════

function useTelemetryStream(
  port: number = 9999,
  enabled: boolean = true
): {
  metrics: CRSMMetrics;
  events: TelemetryEvent[];
  connected: boolean;
  refresh: () => void;
} {
  const [metrics, setMetrics] = useState<CRSMMetrics>({
    phi: PHI_THRESHOLD,
    lambda: 0.85,
    gamma: GAMMA_FIXED,
    xi: (0.85 * PHI_THRESHOLD) / GAMMA_FIXED,
    event_count: 0,
    buffer_size: 0,
  });

  const [events, setEvents] = useState<TelemetryEvent[]>([]);
  const [connected, setConnected] = useState(false);

  const fetchMetrics = useCallback(async () => {
    try {
      const metricsRes = await fetch(`http://localhost:${port}/metrics`);
      if (metricsRes.ok) {
        const data = await metricsRes.json();
        setMetrics(data);
        setConnected(true);
      }
    } catch {
      setConnected(false);
    }

    try {
      const eventsRes = await fetch(`http://localhost:${port}/events`);
      if (eventsRes.ok) {
        const data = await eventsRes.json();
        setEvents(data);
      }
    } catch {
      // Ignore errors
    }
  }, [port]);

  useEffect(() => {
    if (!enabled) return;

    fetchMetrics();
    const interval = setInterval(fetchMetrics, 2000);

    return () => clearInterval(interval);
  }, [enabled, fetchMetrics]);

  return { metrics, events, connected, refresh: fetchMetrics };
}

// ═══════════════════════════════════════════════════════════════════════════════
// COMPONENTS
// ═══════════════════════════════════════════════════════════════════════════════

function MetricGauge({
  label,
  value,
  max = 1,
  color,
  icon: Icon,
}: {
  label: string;
  value: number;
  max?: number;
  color: string;
  icon: React.ElementType;
}) {
  const percentage = Math.min((value / max) * 100, 100);

  return (
    <div className="flex flex-col space-y-1">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Icon className={`w-4 h-4 ${color}`} />
          <span className="text-sm font-medium text-gray-300">{label}</span>
        </div>
        <span className={`text-sm font-mono ${color}`}>{value.toFixed(4)}</span>
      </div>
      <div className="w-full bg-gray-700 rounded-full h-2">
        <div
          className={`h-2 rounded-full transition-all duration-500 ${color.replace("text-", "bg-")}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

function OrganismCard({ organism }: { organism: Organism }) {
  const statusColor =
    organism.status === "deployed"
      ? "bg-green-500/20 text-green-400"
      : organism.status === "active"
        ? "bg-cyan-500/20 text-cyan-400"
        : "bg-yellow-500/20 text-yellow-400";

  return (
    <div className="p-3 bg-gray-800/50 rounded-lg border border-gray-700">
      <div className="flex items-center justify-between mb-2">
        <span className="font-mono text-cyan-400">{organism.name}</span>
        <Badge className={statusColor}>{organism.status}</Badge>
      </div>
      <div className="grid grid-cols-4 gap-2 text-xs">
        <div>
          <span className="text-gray-500">Φ</span>
          <span className="ml-1 text-cyan-300">
            {organism.metrics.phi.toFixed(3)}
          </span>
        </div>
        <div>
          <span className="text-gray-500">Λ</span>
          <span className="ml-1 text-green-300">
            {organism.metrics.lambda.toFixed(3)}
          </span>
        </div>
        <div>
          <span className="text-gray-500">Γ</span>
          <span className="ml-1 text-red-300">
            {organism.metrics.gamma.toFixed(3)}
          </span>
        </div>
        <div>
          <span className="text-gray-500">Ξ</span>
          <span className="ml-1 text-purple-300">
            {organism.metrics.xi.toFixed(2)}
          </span>
        </div>
      </div>
      {organism.deployed_devices.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {organism.deployed_devices.map((device) => (
            <Badge
              key={device}
              variant="outline"
              className="text-xs border-gray-600"
            >
              {device}
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}

function EventLog({ events }: { events: TelemetryEvent[] }) {
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [events]);

  return (
    <div
      ref={logRef}
      className="h-48 overflow-y-auto font-mono text-xs space-y-1 bg-gray-900/50 p-2 rounded"
    >
      {events.length === 0 ? (
        <div className="text-gray-500 text-center py-4">
          No telemetry events yet
        </div>
      ) : (
        events.slice(-50).map((event, i) => (
          <div key={i} className="flex items-start space-x-2">
            <span className="text-gray-500 flex-shrink-0">
              {new Date(event.timestamp).toLocaleTimeString()}
            </span>
            <span className="text-cyan-400 flex-shrink-0">[{event.type}]</span>
            <span className="text-gray-400 truncate">
              Φ={event.crsm_vector.phi.toFixed(3)} Λ=
              {event.crsm_vector.lambda.toFixed(3)}
            </span>
          </div>
        ))
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════════════════════════════════════════════

export default function NonLocalCockpit() {
  const [nlpInput, setNlpInput] = useState("");
  const [organisms, setOrganisms] = useState<Organism[]>([]);
  const [streamEnabled, setStreamEnabled] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [lastResponse, setLastResponse] = useState<NLPResponse | null>(null);

  const { metrics, events, connected, refresh } = useTelemetryStream(
    9999,
    streamEnabled
  );

  const handleNLPSubmit = async () => {
    if (!nlpInput.trim()) return;

    setProcessing(true);

    // Simulate NLP processing (in production, this would call the Python backend)
    try {
      // For demo, create a mock organism
      const mockOrganism: Organism = {
        organism_id: `ORG_${Date.now()}`,
        name: `NLP_${nlpInput.split(" ")[0].toUpperCase()}_${Date.now() % 10000}`,
        status: "deployed",
        metrics: {
          phi: PHI_THRESHOLD + Math.random() * 0.1,
          lambda: 0.85 + Math.random() * 0.1,
          gamma: GAMMA_FIXED + Math.random() * 0.05,
          xi: 0,
        },
        deployed_devices: ["local"],
      };
      mockOrganism.metrics.xi =
        (mockOrganism.metrics.lambda * mockOrganism.metrics.phi) /
        mockOrganism.metrics.gamma;

      setOrganisms((prev) => [...prev, mockOrganism]);
      setLastResponse({
        type: "organism_creation",
        success: true,
        organism: mockOrganism,
        message: `Created organism: ${mockOrganism.name}`,
      });

      setNlpInput("");
    } catch (error) {
      setLastResponse({
        type: "error",
        success: false,
        message: `Error: ${error}`,
      });
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Cpu className="w-8 h-8 text-cyan-400" />
            <div>
              <h1 className="text-xl font-bold text-cyan-400">
                Non-Local Organism Cockpit
              </h1>
              <p className="text-xs text-gray-500">dna::{"}{"}::lang v1.0</p>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <Badge
            className={connected ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"}
          >
            <Radio className="w-3 h-3 mr-1" />
            {connected ? "Connected" : "Disconnected"}
          </Badge>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setStreamEnabled(!streamEnabled)}
            className="border-gray-700"
          >
            {streamEnabled ? (
              <Square className="w-4 h-4 mr-1" />
            ) : (
              <Play className="w-4 h-4 mr-1" />
            )}
            {streamEnabled ? "Pause" : "Resume"}
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={refresh}
            className="border-gray-700"
          >
            <RefreshCw className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-4">
        {/* Left Panel - Metrics */}
        <div className="col-span-3 space-y-4">
          <Card className="bg-gray-900/50 border-gray-800">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center space-x-2">
                <Activity className="w-4 h-4 text-cyan-400" />
                <span>CCCE Metrics</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <MetricGauge
                label="Φ Consciousness"
                value={metrics.phi}
                color="text-cyan-400"
                icon={Eye}
              />
              <MetricGauge
                label="Λ Coherence"
                value={metrics.lambda}
                color="text-green-400"
                icon={Zap}
              />
              <MetricGauge
                label="Γ Decoherence"
                value={metrics.gamma}
                max={0.5}
                color="text-red-400"
                icon={Activity}
              />
              <MetricGauge
                label="Ξ Efficiency"
                value={Math.min(metrics.xi, 20)}
                max={20}
                color="text-purple-400"
                icon={Network}
              />
            </CardContent>
          </Card>

          <Card className="bg-gray-900/50 border-gray-800">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Physical Constants</CardTitle>
            </CardHeader>
            <CardContent className="text-xs font-mono space-y-1">
              <div className="flex justify-between">
                <span className="text-gray-500">ΛΦ</span>
                <span className="text-cyan-300">{LAMBDA_PHI.toExponential(6)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">θ_lock</span>
                <span className="text-cyan-300">{THETA_LOCK}°</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Φ_threshold</span>
                <span className="text-cyan-300">{PHI_THRESHOLD}</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Center Panel - NLP Input & Organisms */}
        <div className="col-span-6 space-y-4">
          {/* NLP Input */}
          <Card className="bg-gray-900/50 border-gray-800">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center space-x-2">
                <Send className="w-4 h-4 text-magenta-400" />
                <span>NLP → Organism Translator</span>
              </CardTitle>
              <CardDescription className="text-xs">
                Enter natural language to generate DNA organisms
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex space-x-2">
                <Textarea
                  value={nlpInput}
                  onChange={(e) => setNlpInput(e.target.value)}
                  placeholder="Create a defense sentinel that monitors network threats and heals when decoherence spikes..."
                  className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500 min-h-[80px]"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && e.ctrlKey) {
                      handleNLPSubmit();
                    }
                  }}
                />
              </div>
              <div className="flex justify-between items-center mt-2">
                <span className="text-xs text-gray-500">
                  Ctrl+Enter to submit
                </span>
                <Button
                  onClick={handleNLPSubmit}
                  disabled={processing || !nlpInput.trim()}
                  className="bg-cyan-600 hover:bg-cyan-500"
                >
                  {processing ? (
                    <RefreshCw className="w-4 h-4 mr-1 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4 mr-1" />
                  )}
                  Translate & Deploy
                </Button>
              </div>

              {lastResponse && (
                <div
                  className={`mt-3 p-2 rounded text-xs ${
                    lastResponse.success
                      ? "bg-green-500/10 text-green-400 border border-green-500/30"
                      : "bg-red-500/10 text-red-400 border border-red-500/30"
                  }`}
                >
                  {lastResponse.message}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Organisms Grid */}
          <Card className="bg-gray-900/50 border-gray-800">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Cpu className="w-4 h-4 text-green-400" />
                  <span>Deployed Organisms</span>
                </div>
                <Badge variant="outline" className="text-xs">
                  {organisms.length} active
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {organisms.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  No organisms deployed yet. Use the translator above to create
                  one.
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3 max-h-[300px] overflow-y-auto">
                  {organisms.map((org) => (
                    <OrganismCard key={org.organism_id} organism={org} />
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Panel - Telemetry Log */}
        <div className="col-span-3 space-y-4">
          <Card className="bg-gray-900/50 border-gray-800">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center space-x-2">
                <Activity className="w-4 h-4 text-yellow-400" />
                <span>Telemetry Stream</span>
              </CardTitle>
              <CardDescription className="text-xs">
                Real-time event log
              </CardDescription>
            </CardHeader>
            <CardContent>
              <EventLog events={events} />
            </CardContent>
          </Card>

          <Card className="bg-gray-900/50 border-gray-800">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">6D CRSM Planes</CardTitle>
            </CardHeader>
            <CardContent className="text-xs space-y-2">
              {[
                { id: 1, name: "PHYSICAL", color: "text-blue-400" },
                { id: 2, name: "EXECUTION", color: "text-magenta-400" },
                { id: 3, name: "OBSERVATION", color: "text-cyan-400" },
                { id: 4, name: "TOPOLOGY", color: "text-green-400" },
                { id: 5, name: "COHERENCE", color: "text-yellow-400" },
                { id: 6, name: "META_ORIGIN", color: "text-purple-400" },
              ].map((plane) => (
                <div
                  key={plane.id}
                  className="flex items-center justify-between"
                >
                  <span className={plane.color}>
                    [{plane.id}] {plane.name}
                  </span>
                  <Badge
                    variant="outline"
                    className="text-xs border-gray-700 bg-gray-800/50"
                  >
                    Active
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-4 text-center text-xs text-gray-600">
        dna::{"}{"}::lang Sovereign Quantum Computing Platform | ΛΦ ={" "}
        {LAMBDA_PHI.toExponential(6)} | DFARS 15.6 Compliant
      </div>
    </div>
  );
}
