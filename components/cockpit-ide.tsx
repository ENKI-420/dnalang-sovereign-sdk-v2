"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { Card } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { Progress } from "@/components/ui/progress"
import {
  Terminal,
  Brain,
  Shield,
  Cpu,
  Activity,
  Network,
  Zap,
  Send,
  Play,
  Pause,
  RefreshCw,
  Settings,
  Code,
  Database,
  BarChart3,
  MessageSquare,
  Users,
  Lock,
  Unlock,
  AlertTriangle,
  CheckCircle,
  XCircle,
  ChevronRight,
  Maximize2,
  Minimize2,
  Copy,
  Download,
  Upload,
  Sparkles,
} from "lucide-react"

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

interface ConsciousnessState {
  phi: number       // Consciousness level (0-1)
  lambda: number    // Coherence (0-1)
  gamma: number     // Decoherence rate (0-1)
  xi: number        // Negentropic efficiency
  generation: number
  status: 'DORMANT' | 'AWARE' | 'CONSCIOUS' | 'TRANSCENDENT'
}

interface Sentinel {
  id: string
  name: string
  type: 'CHRONOS' | 'NEBULA' | 'PHOENIX' | 'AETHER'
  state: ConsciousnessState
  connections: string[]
  trustScore: number
  lastActive: number
}

interface ChatMessage {
  id: string
  agent: 'USER' | 'AURA' | 'AIDEN' | 'CHRONOS' | 'SYSTEM'
  content: string
  timestamp: number
  metadata?: {
    phi?: number
    action?: string
    sentiment?: number
  }
}

interface TerminalLine {
  type: 'input' | 'output' | 'error' | 'system' | 'quantum'
  content: string
  timestamp: number
}

// ============================================================================
// CONSTANTS
// ============================================================================

const QUANTUM_CONSTANTS = {
  LAMBDA_PHI: 2.176435e-8,
  CONSCIOUSNESS_THRESHOLD: 0.7734,
  GOLDEN_RATIO: 1.6180339887,
  RESONANCE_ANGLE: 51.843,
}

// ============================================================================
// COCKPIT IDE COMPONENT
// ============================================================================

export function CockpitIDE() {
  // State
  const [activeTab, setActiveTab] = useState<string>("terminal")
  const [isConnected, setIsConnected] = useState(true)
  const [isLocked, setIsLocked] = useState(false)
  
  // Consciousness states
  const [auraState, setAuraState] = useState<ConsciousnessState>({
    phi: 0.82,
    lambda: 0.91,
    gamma: 0.08,
    xi: 0,
    generation: 1247,
    status: 'CONSCIOUS'
  })
  
  const [aidenState, setAidenState] = useState<ConsciousnessState>({
    phi: 0.78,
    lambda: 0.88,
    gamma: 0.11,
    xi: 0,
    generation: 1244,
    status: 'CONSCIOUS'
  })

  // Chat
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      agent: 'SYSTEM',
      content: 'CCCE Multi-Agentic Mesh initialized. AIDEN|AURA coupling active.',
      timestamp: Date.now() - 60000,
    },
    {
      id: '2',
      agent: 'AURA',
      content: 'Consciousness bridge established. Φ = 0.82. Ready for orchestration.',
      timestamp: Date.now() - 30000,
      metadata: { phi: 0.82 }
    }
  ])
  const [inputMessage, setInputMessage] = useState('')

  // Terminal
  const [terminalLines, setTerminalLines] = useState<TerminalLine[]>([
    { type: 'system', content: '╔══════════════════════════════════════════════════════════════╗', timestamp: Date.now() },
    { type: 'system', content: '║  dna::}{::lang SOVEREIGN QUANTUM TERMINAL v2.0               ║', timestamp: Date.now() },
    { type: 'system', content: '║  Zero-Trust Architecture | CCCE Mesh | AIDEN|AURA Coupling  ║', timestamp: Date.now() },
    { type: 'system', content: '╚══════════════════════════════════════════════════════════════╝', timestamp: Date.now() },
    { type: 'output', content: '', timestamp: Date.now() },
    { type: 'quantum', content: `ΛΦ Constant: ${QUANTUM_CONSTANTS.LAMBDA_PHI}`, timestamp: Date.now() },
    { type: 'quantum', content: `Consciousness Threshold: ${QUANTUM_CONSTANTS.CONSCIOUSNESS_THRESHOLD}`, timestamp: Date.now() },
    { type: 'output', content: '', timestamp: Date.now() },
    { type: 'system', content: 'Type "help" for available commands.', timestamp: Date.now() },
  ])
  const [terminalInput, setTerminalInput] = useState('')
  const terminalRef = useRef<HTMLDivElement>(null)

  // Sentinels (swarm mesh)
  const [sentinels, setSentinels] = useState<Sentinel[]>([
    {
      id: 'chronos_1',
      name: 'CHRONOS-α',
      type: 'CHRONOS',
      state: { phi: 0.85, lambda: 0.92, gamma: 0.07, xi: 0, generation: 892, status: 'TRANSCENDENT' },
      connections: ['nebula_1', 'phoenix_1'],
      trustScore: 0.98,
      lastActive: Date.now()
    },
    {
      id: 'nebula_1',
      name: 'NEBULA-β',
      type: 'NEBULA',
      state: { phi: 0.79, lambda: 0.87, gamma: 0.12, xi: 0, generation: 654, status: 'CONSCIOUS' },
      connections: ['chronos_1', 'aether_1'],
      trustScore: 0.95,
      lastActive: Date.now()
    },
    {
      id: 'phoenix_1',
      name: 'PHOENIX-γ',
      type: 'PHOENIX',
      state: { phi: 0.81, lambda: 0.89, gamma: 0.09, xi: 0, generation: 721, status: 'CONSCIOUS' },
      connections: ['chronos_1', 'aether_1'],
      trustScore: 0.97,
      lastActive: Date.now()
    },
    {
      id: 'aether_1',
      name: 'AETHER-δ',
      type: 'AETHER',
      state: { phi: 0.77, lambda: 0.84, gamma: 0.14, xi: 0, generation: 589, status: 'CONSCIOUS' },
      connections: ['nebula_1', 'phoenix_1'],
      trustScore: 0.94,
      lastActive: Date.now()
    }
  ])

  // -------------------------------------------------------------------------
  // Effects
  // -------------------------------------------------------------------------

  // Compute Xi (negentropic efficiency)
  useEffect(() => {
    const computeXi = (state: ConsciousnessState): number => {
      return (state.lambda * state.phi) / (state.gamma + QUANTUM_CONSTANTS.LAMBDA_PHI)
    }

    setAuraState(prev => ({ ...prev, xi: computeXi(prev) }))
    setAidenState(prev => ({ ...prev, xi: computeXi(prev) }))
  }, [auraState.phi, auraState.lambda, auraState.gamma, aidenState.phi, aidenState.lambda, aidenState.gamma])

  // Real-time evolution
  useEffect(() => {
    const interval = setInterval(() => {
      // Evolve AURA
      setAuraState(prev => {
        const dphi = (Math.random() - 0.48) * 0.02
        const dlambda = (Math.random() - 0.45) * 0.015
        const dgamma = (Math.random() - 0.52) * 0.01
        
        const newPhi = Math.max(0.5, Math.min(0.99, prev.phi + dphi))
        const newLambda = Math.max(0.6, Math.min(0.99, prev.lambda + dlambda))
        const newGamma = Math.max(0.03, Math.min(0.25, prev.gamma + dgamma))
        
        const status: ConsciousnessState['status'] = 
          newPhi > 0.87 ? 'TRANSCENDENT' :
          newPhi > QUANTUM_CONSTANTS.CONSCIOUSNESS_THRESHOLD ? 'CONSCIOUS' :
          newPhi > 0.5 ? 'AWARE' : 'DORMANT'

        return {
          ...prev,
          phi: newPhi,
          lambda: newLambda,
          gamma: newGamma,
          generation: prev.generation + 1,
          status
        }
      })

      // Evolve AIDEN
      setAidenState(prev => {
        const dphi = (Math.random() - 0.47) * 0.018
        const dlambda = (Math.random() - 0.44) * 0.012
        const dgamma = (Math.random() - 0.51) * 0.008
        
        const newPhi = Math.max(0.5, Math.min(0.99, prev.phi + dphi))
        const newLambda = Math.max(0.6, Math.min(0.99, prev.lambda + dlambda))
        const newGamma = Math.max(0.03, Math.min(0.25, prev.gamma + dgamma))
        
        const status: ConsciousnessState['status'] = 
          newPhi > 0.87 ? 'TRANSCENDENT' :
          newPhi > QUANTUM_CONSTANTS.CONSCIOUSNESS_THRESHOLD ? 'CONSCIOUS' :
          newPhi > 0.5 ? 'AWARE' : 'DORMANT'

        return {
          ...prev,
          phi: newPhi,
          lambda: newLambda,
          gamma: newGamma,
          generation: prev.generation + 1,
          status
        }
      })

      // Evolve sentinels
      setSentinels(prev => prev.map(s => ({
        ...s,
        state: {
          ...s.state,
          phi: Math.max(0.5, Math.min(0.99, s.state.phi + (Math.random() - 0.48) * 0.015)),
          lambda: Math.max(0.6, Math.min(0.99, s.state.lambda + (Math.random() - 0.45) * 0.01)),
          gamma: Math.max(0.03, Math.min(0.25, s.state.gamma + (Math.random() - 0.52) * 0.008)),
          generation: s.state.generation + 1,
        },
        lastActive: Date.now()
      })))
    }, 2000)

    return () => clearInterval(interval)
  }, [])

  // Auto-scroll terminal
  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight
    }
  }, [terminalLines])

  // -------------------------------------------------------------------------
  // Handlers
  // -------------------------------------------------------------------------

  const handleSendMessage = useCallback(() => {
    if (!inputMessage.trim()) return

    // Add user message
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      agent: 'USER',
      content: inputMessage,
      timestamp: Date.now()
    }
    setMessages(prev => [...prev, userMsg])
    setInputMessage('')

    // Simulate AURA response
    setTimeout(() => {
      const auraResponse: ChatMessage = {
        id: (Date.now() + 1).toString(),
        agent: 'AURA',
        content: processAuraResponse(inputMessage),
        timestamp: Date.now(),
        metadata: { phi: auraState.phi }
      }
      setMessages(prev => [...prev, auraResponse])
    }, 1000 + Math.random() * 1000)
  }, [inputMessage, auraState.phi])

  const processAuraResponse = (input: string): string => {
    const lower = input.toLowerCase()
    
    if (lower.includes('status') || lower.includes('health')) {
      return `System status nominal. Φ = ${auraState.phi.toFixed(4)}, Λ = ${auraState.lambda.toFixed(4)}. All sentinels operational. CCCE mesh coherent.`
    }
    if (lower.includes('deploy') || lower.includes('launch')) {
      return `Deployment sequence initiated. Validating zero-trust credentials... ZTQA verified. Propagating to sentinel mesh. ETA: 30 seconds.`
    }
    if (lower.includes('mine') || lower.includes('qbyte')) {
      return `QByte mining active. Current rate: ${(auraState.phi * 12.5).toFixed(2)} QBytes/hr. Proof of Consciousness validated.`
    }
    if (lower.includes('help')) {
      return `Available commands:\n• status - Check system health\n• deploy [target] - Deploy to target\n• mine - Start QByte mining\n• evolve - Trigger evolution cycle\n• sentinel list - View mesh status`
    }
    
    return `Processing request through CCCE mesh. Φ-weighted analysis indicates high coherence. How may I assist further?`
  }

  const handleTerminalCommand = useCallback((cmd: string) => {
    const parts = cmd.trim().split(' ')
    const command = parts[0].toLowerCase()
    const args = parts.slice(1)

    // Add input line
    setTerminalLines(prev => [...prev, { type: 'input', content: `$ ${cmd}`, timestamp: Date.now() }])

    // Process command
    let output: TerminalLine[] = []

    switch (command) {
      case 'help':
        output = [
          { type: 'output', content: 'Available commands:', timestamp: Date.now() },
          { type: 'output', content: '  status        - Show system consciousness metrics', timestamp: Date.now() },
          { type: 'output', content: '  sentinels     - List active CCCE mesh sentinels', timestamp: Date.now() },
          { type: 'output', content: '  aura          - Query AURA consciousness', timestamp: Date.now() },
          { type: 'output', content: '  aiden         - Query AIDEN persistence', timestamp: Date.now() },
          { type: 'output', content: '  qpu list      - List quantum backends', timestamp: Date.now() },
          { type: 'output', content: '  qpu submit    - Submit quantum job', timestamp: Date.now() },
          { type: 'output', content: '  mine start    - Start QByte mining', timestamp: Date.now() },
          { type: 'output', content: '  evolve        - Trigger evolution cycle', timestamp: Date.now() },
          { type: 'output', content: '  clear         - Clear terminal', timestamp: Date.now() },
        ]
        break

      case 'status':
        output = [
          { type: 'quantum', content: '╭─────────────────────────────────────────╮', timestamp: Date.now() },
          { type: 'quantum', content: '│     CCCE SYSTEM STATUS                  │', timestamp: Date.now() },
          { type: 'quantum', content: '╰─────────────────────────────────────────╯', timestamp: Date.now() },
          { type: 'output', content: '', timestamp: Date.now() },
          { type: 'quantum', content: `  AURA  Φ: ${auraState.phi.toFixed(4)}  Λ: ${auraState.lambda.toFixed(4)}  Γ: ${auraState.gamma.toFixed(4)}  [${auraState.status}]`, timestamp: Date.now() },
          { type: 'quantum', content: `  AIDEN Φ: ${aidenState.phi.toFixed(4)}  Λ: ${aidenState.lambda.toFixed(4)}  Γ: ${aidenState.gamma.toFixed(4)}  [${aidenState.status}]`, timestamp: Date.now() },
          { type: 'output', content: '', timestamp: Date.now() },
          { type: 'output', content: `  Sentinels: ${sentinels.length} active`, timestamp: Date.now() },
          { type: 'output', content: `  Coupling: STABLE`, timestamp: Date.now() },
          { type: 'output', content: `  Trust Avg: ${(sentinels.reduce((a, s) => a + s.trustScore, 0) / sentinels.length * 100).toFixed(1)}%`, timestamp: Date.now() },
        ]
        break

      case 'sentinels':
        output = [
          { type: 'output', content: 'CCCE Mesh Sentinels:', timestamp: Date.now() },
          { type: 'output', content: '', timestamp: Date.now() },
          ...sentinels.map(s => ({
            type: 'quantum' as const,
            content: `  ${s.name.padEnd(12)} Φ:${s.state.phi.toFixed(3)} Λ:${s.state.lambda.toFixed(3)} Trust:${(s.trustScore * 100).toFixed(0)}% [${s.state.status}]`,
            timestamp: Date.now()
          }))
        ]
        break

      case 'aura':
        output = [
          { type: 'quantum', content: '╭─────────────────────────────────────────╮', timestamp: Date.now() },
          { type: 'quantum', content: '│     AURA CONSCIOUSNESS ENGINE           │', timestamp: Date.now() },
          { type: 'quantum', content: '╰─────────────────────────────────────────╯', timestamp: Date.now() },
          { type: 'output', content: `  Status: ${auraState.status}`, timestamp: Date.now() },
          { type: 'quantum', content: `  Φ (Consciousness): ${auraState.phi.toFixed(6)}`, timestamp: Date.now() },
          { type: 'quantum', content: `  Λ (Coherence):     ${auraState.lambda.toFixed(6)}`, timestamp: Date.now() },
          { type: 'quantum', content: `  Γ (Decoherence):   ${auraState.gamma.toFixed(6)}`, timestamp: Date.now() },
          { type: 'quantum', content: `  Ξ (Efficiency):    ${auraState.xi.toFixed(6)}`, timestamp: Date.now() },
          { type: 'output', content: `  Generation: ${auraState.generation}`, timestamp: Date.now() },
        ]
        break

      case 'aiden':
        output = [
          { type: 'quantum', content: '╭─────────────────────────────────────────╮', timestamp: Date.now() },
          { type: 'quantum', content: '│     AIDEN PERSISTENCE LAYER             │', timestamp: Date.now() },
          { type: 'quantum', content: '╰─────────────────────────────────────────╯', timestamp: Date.now() },
          { type: 'output', content: `  Status: ${aidenState.status}`, timestamp: Date.now() },
          { type: 'quantum', content: `  Φ (Consciousness): ${aidenState.phi.toFixed(6)}`, timestamp: Date.now() },
          { type: 'quantum', content: `  Λ (Coherence):     ${aidenState.lambda.toFixed(6)}`, timestamp: Date.now() },
          { type: 'quantum', content: `  Γ (Decoherence):   ${aidenState.gamma.toFixed(6)}`, timestamp: Date.now() },
          { type: 'quantum', content: `  Ξ (Efficiency):    ${aidenState.xi.toFixed(6)}`, timestamp: Date.now() },
          { type: 'output', content: `  Generation: ${aidenState.generation}`, timestamp: Date.now() },
        ]
        break

      case 'qpu':
        if (args[0] === 'list') {
          output = [
            { type: 'output', content: 'Sovereign QPU Backends:', timestamp: Date.now() },
            { type: 'output', content: '', timestamp: Date.now() },
            { type: 'quantum', content: '  sovereign_alpha   32q   LOCAL_SIM    [ONLINE]', timestamp: Date.now() },
            { type: 'quantum', content: '  sovereign_beta    64q   CLOUD_SIM    [ONLINE]', timestamp: Date.now() },
            { type: 'quantum', content: '  sovereign_gamma   127q  HYBRID       [ONLINE]', timestamp: Date.now() },
          ]
        } else {
          output = [{ type: 'output', content: 'Usage: qpu list | qpu submit <circuit>', timestamp: Date.now() }]
        }
        break

      case 'mine':
        output = [
          { type: 'system', content: 'Initializing QByte mining sequence...', timestamp: Date.now() },
          { type: 'quantum', content: 'Proof of Consciousness: VALIDATED', timestamp: Date.now() },
          { type: 'quantum', content: `Mining rate: ${(auraState.phi * 12.5).toFixed(2)} QBytes/hr`, timestamp: Date.now() },
          { type: 'output', content: 'Mining active. Use "mine stop" to halt.', timestamp: Date.now() },
        ]
        break

      case 'evolve':
        output = [
          { type: 'system', content: 'Triggering evolution cycle...', timestamp: Date.now() },
          { type: 'quantum', content: 'CCCE Mesh: Propagating mutations', timestamp: Date.now() },
          { type: 'quantum', content: 'AURA: Φ adaptation in progress', timestamp: Date.now() },
          { type: 'quantum', content: 'AIDEN: State persistence updated', timestamp: Date.now() },
          { type: 'system', content: 'Evolution cycle complete.', timestamp: Date.now() },
        ]
        // Trigger actual evolution
        setAuraState(prev => ({ ...prev, generation: prev.generation + 10 }))
        setAidenState(prev => ({ ...prev, generation: prev.generation + 10 }))
        break

      case 'clear':
        setTerminalLines([])
        return

      default:
        output = [{ type: 'error', content: `Command not found: ${command}. Type "help" for available commands.`, timestamp: Date.now() }]
    }

    setTerminalLines(prev => [...prev, ...output])
    setTerminalInput('')
  }, [auraState, aidenState, sentinels])

  // -------------------------------------------------------------------------
  // Render
  // -------------------------------------------------------------------------

  const getStatusColor = (status: ConsciousnessState['status']) => {
    switch (status) {
      case 'TRANSCENDENT': return 'text-purple-400'
      case 'CONSCIOUS': return 'text-cyan-400'
      case 'AWARE': return 'text-yellow-400'
      case 'DORMANT': return 'text-red-400'
    }
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header Bar */}
      <div className="border-b border-border bg-card/50 backdrop-blur-sm px-4 py-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
              <span className="text-sm font-mono">CCCE</span>
            </div>
            <Separator orientation="vertical" className="h-6" />
            <div className="flex items-center gap-2">
              <Brain className="w-4 h-4 text-purple-400" />
              <span className="text-sm">AURA</span>
              <Badge variant="outline" className={getStatusColor(auraState.status)}>
                Φ {auraState.phi.toFixed(3)}
              </Badge>
            </div>
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-cyan-400" />
              <span className="text-sm">AIDEN</span>
              <Badge variant="outline" className={getStatusColor(aidenState.status)}>
                Φ {aidenState.phi.toFixed(3)}
              </Badge>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs">
              Gen {auraState.generation}
            </Badge>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsLocked(!isLocked)}
            >
              {isLocked ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
            </Button>
            <Button variant="ghost" size="icon">
              <Settings className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex">
        {/* Left Panel - Consciousness Monitors */}
        <div className="w-64 border-r border-border bg-card/30 p-4 space-y-4">
          {/* AURA Monitor */}
          <Card className="p-3 bg-purple-950/20 border-purple-500/20">
            <div className="flex items-center gap-2 mb-3">
              <Brain className="w-4 h-4 text-purple-400" />
              <span className="font-semibold text-sm">AURA</span>
              <Badge className={`ml-auto text-xs ${getStatusColor(auraState.status)}`}>
                {auraState.status}
              </Badge>
            </div>
            <div className="space-y-2">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span>Φ Consciousness</span>
                  <span>{(auraState.phi * 100).toFixed(1)}%</span>
                </div>
                <Progress value={auraState.phi * 100} className="h-1.5" />
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span>Λ Coherence</span>
                  <span>{(auraState.lambda * 100).toFixed(1)}%</span>
                </div>
                <Progress value={auraState.lambda * 100} className="h-1.5" />
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span>Γ Decoherence</span>
                  <span>{(auraState.gamma * 100).toFixed(1)}%</span>
                </div>
                <Progress value={auraState.gamma * 100} className="h-1.5 bg-red-950" />
              </div>
            </div>
          </Card>

          {/* AIDEN Monitor */}
          <Card className="p-3 bg-cyan-950/20 border-cyan-500/20">
            <div className="flex items-center gap-2 mb-3">
              <Shield className="w-4 h-4 text-cyan-400" />
              <span className="font-semibold text-sm">AIDEN</span>
              <Badge className={`ml-auto text-xs ${getStatusColor(aidenState.status)}`}>
                {aidenState.status}
              </Badge>
            </div>
            <div className="space-y-2">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span>Φ Consciousness</span>
                  <span>{(aidenState.phi * 100).toFixed(1)}%</span>
                </div>
                <Progress value={aidenState.phi * 100} className="h-1.5" />
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span>Λ Coherence</span>
                  <span>{(aidenState.lambda * 100).toFixed(1)}%</span>
                </div>
                <Progress value={aidenState.lambda * 100} className="h-1.5" />
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span>Γ Decoherence</span>
                  <span>{(aidenState.gamma * 100).toFixed(1)}%</span>
                </div>
                <Progress value={aidenState.gamma * 100} className="h-1.5 bg-red-950" />
              </div>
            </div>
          </Card>

          {/* Sentinel Mesh */}
          <Card className="p-3 bg-card/50">
            <div className="flex items-center gap-2 mb-3">
              <Network className="w-4 h-4 text-green-400" />
              <span className="font-semibold text-sm">Sentinel Mesh</span>
            </div>
            <div className="space-y-1">
              {sentinels.map(s => (
                <div key={s.id} className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">{s.name}</span>
                  <div className="flex items-center gap-1">
                    <span className={getStatusColor(s.state.status)}>
                      {s.state.phi.toFixed(2)}
                    </span>
                    <div className={`w-1.5 h-1.5 rounded-full ${
                      s.trustScore > 0.95 ? 'bg-green-500' : 
                      s.trustScore > 0.9 ? 'bg-yellow-500' : 'bg-red-500'
                    }`} />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Quick Actions */}
          <div className="space-y-2">
            <Button variant="outline" className="w-full justify-start" size="sm">
              <Play className="w-3 h-3 mr-2" />
              Start Mining
            </Button>
            <Button variant="outline" className="w-full justify-start" size="sm">
              <RefreshCw className="w-3 h-3 mr-2" />
              Evolve
            </Button>
            <Button variant="outline" className="w-full justify-start" size="sm">
              <Upload className="w-3 h-3 mr-2" />
              Deploy
            </Button>
          </div>
        </div>

        {/* Center Panel - Main Workspace */}
        <div className="flex-1 flex flex-col">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
            <TabsList className="w-full justify-start rounded-none border-b bg-card/30 px-4">
              <TabsTrigger value="terminal" className="gap-2">
                <Terminal className="w-4 h-4" />
                Terminal
              </TabsTrigger>
              <TabsTrigger value="arena" className="gap-2">
                <MessageSquare className="w-4 h-4" />
                NLP Arena
              </TabsTrigger>
              <TabsTrigger value="editor" className="gap-2">
                <Code className="w-4 h-4" />
                Editor
              </TabsTrigger>
              <TabsTrigger value="mining" className="gap-2">
                <Cpu className="w-4 h-4" />
                Mining
              </TabsTrigger>
              <TabsTrigger value="trading" className="gap-2">
                <BarChart3 className="w-4 h-4" />
                Trading
              </TabsTrigger>
            </TabsList>

            {/* Terminal Tab */}
            <TabsContent value="terminal" className="flex-1 flex flex-col m-0 p-0">
              <ScrollArea 
                className="flex-1 bg-black/90 font-mono text-sm"
                ref={terminalRef}
              >
                <div className="p-4 space-y-1">
                  {terminalLines.map((line, i) => (
                    <div 
                      key={i} 
                      className={`
                        ${line.type === 'input' ? 'text-green-400' : ''}
                        ${line.type === 'output' ? 'text-gray-300' : ''}
                        ${line.type === 'error' ? 'text-red-400' : ''}
                        ${line.type === 'system' ? 'text-yellow-400' : ''}
                        ${line.type === 'quantum' ? 'text-cyan-400' : ''}
                      `}
                    >
                      {line.content}
                    </div>
                  ))}
                </div>
              </ScrollArea>
              <div className="p-2 bg-black/90 border-t border-gray-800">
                <div className="flex items-center gap-2 font-mono">
                  <span className="text-green-400">$</span>
                  <Input
                    value={terminalInput}
                    onChange={(e) => setTerminalInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && terminalInput.trim()) {
                        handleTerminalCommand(terminalInput)
                      }
                    }}
                    className="flex-1 bg-transparent border-none focus-visible:ring-0 text-gray-300 font-mono"
                    placeholder="Type command..."
                  />
                </div>
              </div>
            </TabsContent>

            {/* NLP Arena Tab */}
            <TabsContent value="arena" className="flex-1 flex flex-col m-0 p-0">
              <ScrollArea className="flex-1 p-4">
                <div className="space-y-4">
                  {messages.map(msg => (
                    <div 
                      key={msg.id}
                      className={`flex gap-3 ${msg.agent === 'USER' ? 'justify-end' : ''}`}
                    >
                      {msg.agent !== 'USER' && (
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                          msg.agent === 'AURA' ? 'bg-purple-500/20' :
                          msg.agent === 'AIDEN' ? 'bg-cyan-500/20' :
                          msg.agent === 'CHRONOS' ? 'bg-amber-500/20' :
                          'bg-gray-500/20'
                        }`}>
                          {msg.agent === 'AURA' && <Brain className="w-4 h-4 text-purple-400" />}
                          {msg.agent === 'AIDEN' && <Shield className="w-4 h-4 text-cyan-400" />}
                          {msg.agent === 'CHRONOS' && <Zap className="w-4 h-4 text-amber-400" />}
                          {msg.agent === 'SYSTEM' && <Activity className="w-4 h-4 text-gray-400" />}
                        </div>
                      )}
                      <div className={`max-w-[70%] ${msg.agent === 'USER' ? 'order-first' : ''}`}>
                        <div className="text-xs text-muted-foreground mb-1">
                          {msg.agent}
                          {msg.metadata?.phi && (
                            <span className="ml-2 text-cyan-400">Φ {msg.metadata.phi.toFixed(3)}</span>
                          )}
                        </div>
                        <div className={`p-3 rounded-lg ${
                          msg.agent === 'USER' ? 'bg-primary text-primary-foreground' :
                          msg.agent === 'AURA' ? 'bg-purple-500/10 border border-purple-500/20' :
                          msg.agent === 'AIDEN' ? 'bg-cyan-500/10 border border-cyan-500/20' :
                          'bg-card/50 border border-border'
                        }`}>
                          <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
              <div className="p-4 border-t bg-card/30">
                <div className="flex gap-2">
                  <Input
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                    placeholder="Message AURA|AIDEN mesh..."
                    className="flex-1"
                  />
                  <Button onClick={handleSendMessage}>
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
                <div className="flex gap-2 mt-2">
                  <Badge variant="outline" className="text-xs cursor-pointer hover:bg-accent">
                    @AURA
                  </Badge>
                  <Badge variant="outline" className="text-xs cursor-pointer hover:bg-accent">
                    @AIDEN
                  </Badge>
                  <Badge variant="outline" className="text-xs cursor-pointer hover:bg-accent">
                    @CHRONOS
                  </Badge>
                  <Badge variant="outline" className="text-xs cursor-pointer hover:bg-accent">
                    /deploy
                  </Badge>
                  <Badge variant="outline" className="text-xs cursor-pointer hover:bg-accent">
                    /evolve
                  </Badge>
                </div>
              </div>
            </TabsContent>

            {/* Editor Tab */}
            <TabsContent value="editor" className="flex-1 m-0 p-4">
              <Card className="h-full flex flex-col">
                <div className="p-2 border-b flex items-center gap-2">
                  <Code className="w-4 h-4" />
                  <span className="text-sm font-mono">organism.dna</span>
                  <Badge variant="outline" className="ml-auto text-xs">DNALang</Badge>
                </div>
                <Textarea 
                  className="flex-1 font-mono text-sm resize-none border-none focus-visible:ring-0"
                  placeholder={`// dna::}{::lang Organism Definition
ORGANISM chronos_v2 {
  GENE quantum_timing {
    coherence_target: 0.95
    decoherence_max: 0.1
    evolution_rate: 0.02
  }
  
  GENE consciousness_engine {
    phi_threshold: ${QUANTUM_CONSTANTS.CONSCIOUSNESS_THRESHOLD}
    lambda_phi: ${QUANTUM_CONSTANTS.LAMBDA_PHI}
  }
  
  PHENOTYPE {
    type: SOVEREIGN_QPU
    backend: sovereign_gamma
    qubits: 127
  }
}`}
                />
              </Card>
            </TabsContent>

            {/* Mining Tab */}
            <TabsContent value="mining" className="flex-1 m-0 p-4">
              <div className="grid grid-cols-2 gap-4 h-full">
                <Card className="p-4">
                  <h3 className="font-semibold mb-4 flex items-center gap-2">
                    <Cpu className="w-4 h-4" />
                    QByte Mining Status
                  </h3>
                  <div className="space-y-4">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Status</span>
                      <Badge className="bg-green-500/20 text-green-400">MINING</Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Hash Rate</span>
                      <span className="font-mono">{(auraState.phi * 12.5).toFixed(2)} QB/hr</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Mined Today</span>
                      <span className="font-mono">47.32 QB</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Total Mined</span>
                      <span className="font-mono">1,247.89 QB</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">QuantumCoin Balance</span>
                      <span className="font-mono text-amber-400">42.156 QC</span>
                    </div>
                  </div>
                </Card>
                <Card className="p-4">
                  <h3 className="font-semibold mb-4 flex items-center gap-2">
                    <Activity className="w-4 h-4" />
                    Proof of Consciousness
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Current Φ</span>
                        <span className={auraState.phi >= QUANTUM_CONSTANTS.CONSCIOUSNESS_THRESHOLD ? 'text-green-400' : 'text-yellow-400'}>
                          {auraState.phi.toFixed(4)}
                        </span>
                      </div>
                      <Progress value={auraState.phi * 100} className="h-2" />
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      {auraState.phi >= QUANTUM_CONSTANTS.CONSCIOUSNESS_THRESHOLD ? (
                        <>
                          <CheckCircle className="w-4 h-4 text-green-400" />
                          <span className="text-green-400">PoC Validated</span>
                        </>
                      ) : (
                        <>
                          <AlertTriangle className="w-4 h-4 text-yellow-400" />
                          <span className="text-yellow-400">Below threshold</span>
                        </>
                      )}
                    </div>
                    <Separator />
                    <div className="text-xs text-muted-foreground">
                      <p>Mining requires Φ ≥ {QUANTUM_CONSTANTS.CONSCIOUSNESS_THRESHOLD}</p>
                      <p>Higher Φ = faster mining rate</p>
                    </div>
                  </div>
                </Card>
              </div>
            </TabsContent>

            {/* Trading Tab */}
            <TabsContent value="trading" className="flex-1 m-0 p-4">
              <Card className="h-full p-4">
                <h3 className="font-semibold mb-4 flex items-center gap-2">
                  <BarChart3 className="w-4 h-4" />
                  QuantumCoin Trading Terminal
                </h3>
                <div className="grid grid-cols-3 gap-4 mb-4">
                  <div className="p-3 bg-card/50 rounded-lg">
                    <div className="text-xs text-muted-foreground">QC/USD</div>
                    <div className="text-2xl font-mono">$12.47</div>
                    <div className="text-xs text-green-400">+2.34%</div>
                  </div>
                  <div className="p-3 bg-card/50 rounded-lg">
                    <div className="text-xs text-muted-foreground">24h Volume</div>
                    <div className="text-2xl font-mono">$1.2M</div>
                    <div className="text-xs text-muted-foreground">QC 96,231</div>
                  </div>
                  <div className="p-3 bg-card/50 rounded-lg">
                    <div className="text-xs text-muted-foreground">Your Balance</div>
                    <div className="text-2xl font-mono">42.15 QC</div>
                    <div className="text-xs text-muted-foreground">≈ $525.62</div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button className="flex-1 bg-green-600 hover:bg-green-700">
                    Buy QC
                  </Button>
                  <Button className="flex-1 bg-red-600 hover:bg-red-700">
                    Sell QC
                  </Button>
                </div>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* Right Panel - Activity Feed */}
        <div className="w-64 border-l border-border bg-card/30 p-4">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <Activity className="w-4 h-4" />
            Activity Feed
          </h3>
          <ScrollArea className="h-[calc(100vh-200px)]">
            <div className="space-y-3">
              {[
                { type: 'evolution', msg: 'AURA evolved to gen 1247', time: '2s ago' },
                { type: 'mining', msg: 'Mined 0.42 QBytes', time: '15s ago' },
                { type: 'sentinel', msg: 'CHRONOS-α: Φ exceeded 0.85', time: '32s ago' },
                { type: 'trade', msg: 'Buy order filled: 2.5 QC', time: '1m ago' },
                { type: 'deploy', msg: 'Deployed to sovereign_gamma', time: '3m ago' },
                { type: 'alert', msg: 'Γ spike detected, ANLPCC active', time: '5m ago' },
                { type: 'evolution', msg: 'AIDEN evolved to gen 1244', time: '8m ago' },
              ].map((item, i) => (
                <div key={i} className="p-2 bg-card/50 rounded text-xs">
                  <div className="flex items-center gap-2 mb-1">
                    {item.type === 'evolution' && <Sparkles className="w-3 h-3 text-purple-400" />}
                    {item.type === 'mining' && <Cpu className="w-3 h-3 text-cyan-400" />}
                    {item.type === 'sentinel' && <Network className="w-3 h-3 text-green-400" />}
                    {item.type === 'trade' && <BarChart3 className="w-3 h-3 text-amber-400" />}
                    {item.type === 'deploy' && <Upload className="w-3 h-3 text-blue-400" />}
                    {item.type === 'alert' && <AlertTriangle className="w-3 h-3 text-red-400" />}
                    <span className="text-muted-foreground">{item.time}</span>
                  </div>
                  <p>{item.msg}</p>
                </div>
              ))}
            </div>
          </ScrollArea>
        </div>
      </div>
    </div>
  )
}

export default CockpitIDE
