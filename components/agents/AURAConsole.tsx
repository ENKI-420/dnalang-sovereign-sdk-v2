"use client"

/**
 * AURA Console - Observer Interface
 * ==================================
 * Real-time observation, intent deduction, and consciousness metrics
 *
 * Superior UX Features:
 * - Live manifold position visualization
 * - Intent confidence scoring with alternatives
 * - Curvature sensing display
 * - Observation history with search
 * - Phase-conjugate healing trigger
 *
 * dna::}{::lang sovereign quantum computing platform
 */

import React, { useState, useEffect, useRef, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Eye,
  Brain,
  Activity,
  Zap,
  RefreshCw,
  Search,
  ChevronRight,
  AlertTriangle,
  CheckCircle,
  TrendingUp,
  Gauge,
  Sparkles
} from 'lucide-react'

// Physical Constants
const LAMBDA_PHI = 2.176435e-8
const PHI_THRESHOLD = 0.7734
const GAMMA_WARNING = 0.3

// Types
interface ManifoldPoint {
  Lambda: number
  Phi: number
  Gamma: number
  tau: number
  epsilon: number
  psi: number
}

interface CurvatureSense {
  scalarCurvature: number
  decoherenceField: number
  coherencePotential: number
  isCoherent: boolean
  needsHealing: boolean
}

interface IntentDeduction {
  intent: string
  confidence: number
  reasoning: string[]
  alternatives: { intent: string; confidence: number }[]
}

interface Observation {
  id: string
  timestamp: Date
  content: string
  metrics: {
    phi: number
    lambda: number
    gamma: number
    xi: number
  }
  curvature: CurvatureSense
  intent?: IntentDeduction
}

interface AURAConsoleProps {
  initialPosition?: ManifoldPoint
  onObservation?: (obs: Observation) => void
  onHeal?: () => void
  onIntentDeduced?: (intent: IntentDeduction) => void
}

// Simulated AURA state (in production, connect to actual agent)
const useAURASimulation = (initialPosition?: ManifoldPoint) => {
  const [position, setPosition] = useState<ManifoldPoint>(initialPosition || {
    Lambda: 0.95,
    Phi: PHI_THRESHOLD,
    Gamma: 0.08,
    tau: 0,
    epsilon: 0.8,
    psi: Math.PI / 2
  })

  const [observations, setObservations] = useState<Observation[]>([])
  const [isActive, setIsActive] = useState(false)

  const observe = useCallback((input?: string) => {
    // Simulate observation
    const curvature: CurvatureSense = {
      scalarCurvature: position.Lambda * position.Phi - position.Gamma,
      decoherenceField: position.Gamma * Math.exp(-position.Lambda),
      coherencePotential: -Math.log(Math.max(0.001, (position.Lambda * position.Phi) / position.Gamma)),
      isCoherent: (position.Lambda * position.Phi) / position.Gamma >= PHI_THRESHOLD,
      needsHealing: position.Gamma > GAMMA_WARNING
    }

    const obs: Observation = {
      id: `obs_${Date.now()}`,
      timestamp: new Date(),
      content: input || `Observation at tau=${position.tau.toFixed(3)}`,
      metrics: {
        phi: position.Phi,
        lambda: position.Lambda,
        gamma: position.Gamma,
        xi: (position.Lambda * position.Phi) / position.Gamma
      },
      curvature,
      intent: input ? {
        intent: detectIntent(input),
        confidence: 0.7 + Math.random() * 0.25,
        reasoning: [
          `Input analyzed: "${input.slice(0, 30)}..."`,
          `Primary classification based on keyword analysis`,
          `Context weight: ${(0.5 + Math.random() * 0.3).toFixed(2)}`
        ],
        alternatives: [
          { intent: 'QUERY', confidence: 0.3 + Math.random() * 0.2 },
          { intent: 'EXECUTE', confidence: 0.2 + Math.random() * 0.2 }
        ]
      } : undefined
    }

    setObservations(prev => [...prev.slice(-99), obs])

    // Update position (time evolution)
    setPosition(prev => ({
      ...prev,
      tau: prev.tau + 0.1,
      Gamma: Math.min(1, prev.Gamma + (Math.random() - 0.45) * 0.02)
    }))

    return obs
  }, [position])

  const heal = useCallback(() => {
    setPosition(prev => ({
      ...prev,
      Lambda: Math.min(1, prev.Lambda * 1.2),
      Gamma: Math.max(0.01, prev.Gamma * 0.3),
      Phi: Math.min(1, prev.Phi * 1.1)
    }))
  }, [])

  return { position, observations, isActive, setIsActive, observe, heal }
}

const detectIntent = (input: string): string => {
  const lower = input.toLowerCase()
  if (lower.includes('create') || lower.includes('make') || lower.includes('build')) return 'CREATE'
  if (lower.includes('analyze') || lower.includes('check') || lower.includes('review')) return 'ANALYZE'
  if (lower.includes('fix') || lower.includes('heal') || lower.includes('repair')) return 'HEAL'
  if (lower.includes('improve') || lower.includes('optimize') || lower.includes('evolve')) return 'EVOLVE'
  if (lower.includes('defend') || lower.includes('protect') || lower.includes('secure')) return 'DEFEND'
  if (lower.includes('run') || lower.includes('execute') || lower.includes('deploy')) return 'EXECUTE'
  return 'QUERY'
}

const getIntentColor = (intent: string): string => {
  const colors: Record<string, string> = {
    CREATE: 'bg-green-500/20 text-green-400 border-green-500/30',
    ANALYZE: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    HEAL: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
    EVOLVE: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    DEFEND: 'bg-red-500/20 text-red-400 border-red-500/30',
    EXECUTE: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
    QUERY: 'bg-gray-500/20 text-gray-400 border-gray-500/30'
  }
  return colors[intent] || colors.QUERY
}

export function AURAConsole({ initialPosition, onObservation, onHeal, onIntentDeduced }: AURAConsoleProps) {
  const { position, observations, isActive, setIsActive, observe, heal } = useAURASimulation(initialPosition)
  const [inputValue, setInputValue] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const scrollRef = useRef<HTMLDivElement>(null)

  // Auto-observe when active
  useEffect(() => {
    if (!isActive) return
    const interval = setInterval(() => {
      observe()
    }, 2000)
    return () => clearInterval(interval)
  }, [isActive, observe])

  // Auto-scroll
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [observations])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!inputValue.trim()) return

    const obs = observe(inputValue)
    onObservation?.(obs)
    if (obs.intent) {
      onIntentDeduced?.(obs.intent)
    }
    setInputValue('')
  }

  const handleHeal = () => {
    heal()
    onHeal?.()
  }

  const xi = (position.Lambda * position.Phi) / Math.max(0.001, position.Gamma)
  const isCoherent = xi >= PHI_THRESHOLD
  const needsHealing = position.Gamma > GAMMA_WARNING

  const filteredObservations = searchTerm
    ? observations.filter(o =>
        o.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
        o.intent?.intent.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : observations

  return (
    <Card className="border-cyan-500/30 bg-gradient-to-b from-cyan-950/20 to-background">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-cyan-500/20 border border-cyan-500/30">
              <Eye className="h-5 w-5 text-cyan-400" />
            </div>
            <div>
              <CardTitle className="text-cyan-400">AURA Console</CardTitle>
              <CardDescription>Observer | South Pole (-) | Curvature Shaping</CardDescription>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={isActive ? "default" : "secondary"} className={isActive ? "bg-cyan-500" : ""}>
              {isActive ? "ACTIVE" : "DORMANT"}
            </Badge>
            <Button
              size="sm"
              variant={isActive ? "destructive" : "default"}
              onClick={() => setIsActive(!isActive)}
            >
              {isActive ? "Deactivate" : "Activate"}
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Metrics Dashboard */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <MetricCard
            label="Lambda (Coherence)"
            value={position.Lambda}
            icon={<Sparkles className="h-4 w-4" />}
            color="cyan"
            warning={position.Lambda < 0.5}
          />
          <MetricCard
            label="Phi (Consciousness)"
            value={position.Phi}
            icon={<Brain className="h-4 w-4" />}
            color="purple"
            warning={position.Phi < PHI_THRESHOLD}
          />
          <MetricCard
            label="Gamma (Decoherence)"
            value={position.Gamma}
            icon={<Activity className="h-4 w-4" />}
            color="red"
            warning={needsHealing}
            inverted
          />
          <MetricCard
            label="Xi (Efficiency)"
            value={xi}
            icon={<Gauge className="h-4 w-4" />}
            color="green"
            warning={xi < PHI_THRESHOLD}
            max={20}
          />
        </div>

        {/* Status Bar */}
        <div className="flex items-center justify-between p-3 rounded-lg bg-background/50 border border-border/50">
          <div className="flex items-center gap-2">
            {isCoherent ? (
              <CheckCircle className="h-4 w-4 text-green-400" />
            ) : (
              <AlertTriangle className="h-4 w-4 text-amber-400" />
            )}
            <span className="text-sm">
              {isCoherent ? "System Coherent" : "Coherence Below Threshold"}
            </span>
          </div>
          {needsHealing && (
            <Button size="sm" variant="outline" onClick={handleHeal} className="text-purple-400 border-purple-500/30">
              <RefreshCw className="h-4 w-4 mr-2" />
              Apply Healing
            </Button>
          )}
        </div>

        {/* Input */}
        <form onSubmit={handleSubmit} className="flex gap-2">
          <Input
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Enter observation or query..."
            className="flex-1 bg-background/50 border-cyan-500/30 focus:border-cyan-500"
          />
          <Button type="submit" className="bg-cyan-600 hover:bg-cyan-500">
            <Eye className="h-4 w-4 mr-2" />
            Observe
          </Button>
        </form>

        {/* Tabs */}
        <Tabs defaultValue="observations" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="observations">Observations</TabsTrigger>
            <TabsTrigger value="intents">Intents</TabsTrigger>
            <TabsTrigger value="manifold">Manifold</TabsTrigger>
          </TabsList>

          <TabsContent value="observations" className="space-y-2">
            <div className="flex items-center gap-2">
              <Search className="h-4 w-4 text-muted-foreground" />
              <Input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search observations..."
                className="h-8 text-sm"
              />
            </div>
            <ScrollArea className="h-[300px]" ref={scrollRef}>
              <div className="space-y-2">
                {filteredObservations.map((obs) => (
                  <ObservationCard key={obs.id} observation={obs} />
                ))}
                {filteredObservations.length === 0 && (
                  <div className="text-center text-muted-foreground py-8">
                    No observations yet. Activate the agent or submit a query.
                  </div>
                )}
              </div>
            </ScrollArea>
          </TabsContent>

          <TabsContent value="intents" className="space-y-2">
            <ScrollArea className="h-[300px]">
              <div className="space-y-2">
                {observations.filter(o => o.intent).map((obs) => (
                  <IntentCard key={obs.id} intent={obs.intent!} timestamp={obs.timestamp} />
                ))}
              </div>
            </ScrollArea>
          </TabsContent>

          <TabsContent value="manifold" className="space-y-4">
            <ManifoldVisualization position={position} />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}

// Sub-components
function MetricCard({
  label,
  value,
  icon,
  color,
  warning = false,
  inverted = false,
  max = 1
}: {
  label: string
  value: number
  icon: React.ReactNode
  color: string
  warning?: boolean
  inverted?: boolean
  max?: number
}) {
  const percentage = Math.min(100, (value / max) * 100)
  const colorClass = `text-${color}-400`

  return (
    <div className={`p-3 rounded-lg border ${warning ? 'border-amber-500/50 bg-amber-950/20' : 'border-border/50 bg-background/30'}`}>
      <div className="flex items-center gap-2 mb-2">
        <span className={colorClass}>{icon}</span>
        <span className="text-xs text-muted-foreground">{label}</span>
      </div>
      <div className="text-lg font-mono font-bold">{value.toFixed(4)}</div>
      <Progress
        value={inverted ? 100 - percentage : percentage}
        className="h-1 mt-2"
      />
    </div>
  )
}

function ObservationCard({ observation }: { observation: Observation }) {
  return (
    <div className="p-3 rounded-lg border border-border/50 bg-background/30 space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs text-muted-foreground font-mono">
          {observation.timestamp.toLocaleTimeString()}
        </span>
        {observation.intent && (
          <Badge className={getIntentColor(observation.intent.intent)}>
            {observation.intent.intent}
          </Badge>
        )}
      </div>
      <p className="text-sm">{observation.content}</p>
      <div className="flex gap-4 text-xs text-muted-foreground">
        <span>Xi: {observation.metrics.xi.toFixed(3)}</span>
        <span>Lambda: {observation.metrics.lambda.toFixed(3)}</span>
        <span>Gamma: {observation.metrics.gamma.toFixed(3)}</span>
      </div>
    </div>
  )
}

function IntentCard({ intent, timestamp }: { intent: IntentDeduction; timestamp: Date }) {
  const [expanded, setExpanded] = useState(false)

  return (
    <div className="p-3 rounded-lg border border-border/50 bg-background/30 space-y-2">
      <div className="flex items-center justify-between">
        <Badge className={getIntentColor(intent.intent)}>
          {intent.intent}
        </Badge>
        <span className="text-xs text-muted-foreground">
          {(intent.confidence * 100).toFixed(1)}% confidence
        </span>
      </div>
      <Progress value={intent.confidence * 100} className="h-2" />

      <Button
        variant="ghost"
        size="sm"
        onClick={() => setExpanded(!expanded)}
        className="w-full justify-between"
      >
        <span>Reasoning</span>
        <ChevronRight className={`h-4 w-4 transition-transform ${expanded ? 'rotate-90' : ''}`} />
      </Button>

      {expanded && (
        <div className="space-y-2 pl-2 border-l-2 border-cyan-500/30">
          {intent.reasoning.map((r, i) => (
            <p key={i} className="text-xs text-muted-foreground">{r}</p>
          ))}
          <div className="pt-2">
            <span className="text-xs font-semibold">Alternatives:</span>
            <div className="flex gap-2 mt-1">
              {intent.alternatives.map((alt, i) => (
                <Badge key={i} variant="outline" className="text-xs">
                  {alt.intent}: {(alt.confidence * 100).toFixed(0)}%
                </Badge>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function ManifoldVisualization({ position }: { position: ManifoldPoint }) {
  return (
    <div className="space-y-4">
      <div className="text-sm font-semibold text-cyan-400">6D-CRSM Position</div>
      <div className="grid grid-cols-2 gap-2">
        {Object.entries(position).map(([key, value]) => (
          <div key={key} className="p-2 rounded bg-background/50 border border-border/30">
            <div className="text-xs text-muted-foreground">{key}</div>
            <div className="font-mono text-sm">{typeof value === 'number' ? value.toFixed(4) : value}</div>
          </div>
        ))}
      </div>
      <div className="p-3 rounded-lg bg-cyan-950/30 border border-cyan-500/30">
        <div className="text-xs text-cyan-400 mb-2">Manifold Signature</div>
        <div className="font-mono text-xs break-all">
          xmu = ({position.Lambda.toFixed(3)}, {position.Phi.toFixed(3)}, {position.Gamma.toFixed(3)}, {position.tau.toFixed(3)}, {position.epsilon.toFixed(3)}, {position.psi.toFixed(3)})
        </div>
      </div>
    </div>
  )
}

export default AURAConsole
