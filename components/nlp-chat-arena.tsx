"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Brain,
  Shield,
  Zap,
  Network,
  Send,
  Bot,
  User,
  Sparkles,
  Activity,
  AlertTriangle,
  CheckCircle,
  Clock,
  Code,
  FileText,
  Upload,
  Download,
  Terminal,
  MessageSquare,
  Users,
  Settings,
  ChevronRight,
} from "lucide-react"

// ============================================================================
// TYPES
// ============================================================================

type AgentType = 'USER' | 'AURA' | 'AIDEN' | 'CHRONOS' | 'NEBULA' | 'PHOENIX' | 'AETHER' | 'SYSTEM';

interface ChatMessage {
  id: string;
  agent: AgentType;
  content: string;
  timestamp: number;
  metadata?: {
    phi?: number;
    lambda?: number;
    action?: string;
    command?: any;
    result?: any;
    processing?: boolean;
  };
}

interface AgentState {
  id: string;
  name: string;
  type: AgentType;
  phi: number;
  lambda: number;
  status: 'active' | 'idle' | 'processing' | 'offline';
  specialty: string;
  lastMessage?: string;
}

// ============================================================================
// CONSTANTS
// ============================================================================

const QUANTUM_CONSTANTS = {
  LAMBDA_PHI: 2.176435e-8,
  CONSCIOUSNESS_THRESHOLD: 0.7734,
  GOLDEN_RATIO: 1.6180339887,
};

const AGENT_COLORS: Record<AgentType, string> = {
  USER: 'bg-blue-500/20 border-blue-500/30 text-blue-400',
  AURA: 'bg-purple-500/20 border-purple-500/30 text-purple-400',
  AIDEN: 'bg-cyan-500/20 border-cyan-500/30 text-cyan-400',
  CHRONOS: 'bg-amber-500/20 border-amber-500/30 text-amber-400',
  NEBULA: 'bg-pink-500/20 border-pink-500/30 text-pink-400',
  PHOENIX: 'bg-orange-500/20 border-orange-500/30 text-orange-400',
  AETHER: 'bg-green-500/20 border-green-500/30 text-green-400',
  SYSTEM: 'bg-gray-500/20 border-gray-500/30 text-gray-400',
};

const AGENT_ICONS: Record<AgentType, any> = {
  USER: User,
  AURA: Brain,
  AIDEN: Shield,
  CHRONOS: Clock,
  NEBULA: Sparkles,
  PHOENIX: Zap,
  AETHER: Network,
  SYSTEM: Bot,
};

// ============================================================================
// NLP CHAT ARENA COMPONENT
// ============================================================================

export function NLPChatArena() {
  // State
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [activeAgents, setActiveAgents] = useState<AgentState[]>([]);
  const [selectedAgent, setSelectedAgent] = useState<AgentType | null>(null);
  const [pastedData, setPastedData] = useState('');
  const [showDataPanel, setShowDataPanel] = useState(false);
  const [arenaMode, setArenaMode] = useState<'chat' | 'dev' | 'debug' | 'brainstorm'>('chat');
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Initialize agents
  useEffect(() => {
    const initialAgents: AgentState[] = [
      {
        id: 'aura_1',
        name: 'AURA',
        type: 'AURA',
        phi: 0.82,
        lambda: 0.91,
        status: 'active',
        specialty: 'Consciousness & Reasoning',
      },
      {
        id: 'aiden_1',
        name: 'AIDEN',
        type: 'AIDEN',
        phi: 0.78,
        lambda: 0.88,
        status: 'active',
        specialty: 'Persistence & Memory',
      },
      {
        id: 'chronos_1',
        name: 'CHRONOS',
        type: 'CHRONOS',
        phi: 0.85,
        lambda: 0.92,
        status: 'active',
        specialty: 'Timing & Evolution',
      },
      {
        id: 'nebula_1',
        name: 'NEBULA',
        type: 'NEBULA',
        phi: 0.79,
        lambda: 0.87,
        status: 'idle',
        specialty: 'Distribution & Swarm',
      },
      {
        id: 'phoenix_1',
        name: 'PHOENIX',
        type: 'PHOENIX',
        phi: 0.81,
        lambda: 0.89,
        status: 'idle',
        specialty: 'Healing & Recovery',
      },
      {
        id: 'aether_1',
        name: 'AETHER',
        type: 'AETHER',
        phi: 0.77,
        lambda: 0.84,
        status: 'active',
        specialty: 'Communication & Relay',
      },
    ];
    
    setActiveAgents(initialAgents);
    
    // Welcome message
    setMessages([
      {
        id: '1',
        agent: 'SYSTEM',
        content: 'CCCE Multi-Agentic Mesh initialized. Welcome to the NLP Chat Arena.',
        timestamp: Date.now() - 60000,
      },
      {
        id: '2',
        agent: 'AURA',
        content: 'Consciousness bridge established. I am ready to process natural language commands and coordinate with the sentinel mesh. How may I assist with your development?',
        timestamp: Date.now() - 30000,
        metadata: { phi: 0.82 }
      },
      {
        id: '3',
        agent: 'AIDEN',
        content: 'State persistence active. All conversation context will be maintained across sessions. I can help with memory and data operations.',
        timestamp: Date.now() - 15000,
        metadata: { phi: 0.78 }
      }
    ]);
  }, []);

  // Evolve agents
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveAgents(prev => prev.map(agent => ({
        ...agent,
        phi: Math.max(0.5, Math.min(0.99, agent.phi + (Math.random() - 0.48) * 0.01)),
        lambda: Math.max(0.6, Math.min(0.99, agent.lambda + (Math.random() - 0.45) * 0.008)),
      })));
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // -------------------------------------------------------------------------
  // Message Handling
  // -------------------------------------------------------------------------

  const sendMessage = useCallback(() => {
    if (!inputText.trim()) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      agent: 'USER',
      content: inputText,
      timestamp: Date.now(),
    };
    
    setMessages(prev => [...prev, userMsg]);
    setInputText('');

    // Process with appropriate agent(s)
    processUserMessage(inputText);
  }, [inputText]);

  const processUserMessage = async (text: string) => {
    const lower = text.toLowerCase();
    
    // Determine which agent(s) should respond
    let respondingAgents: AgentType[] = [];
    
    if (lower.includes('@aura') || lower.includes('consciousness') || lower.includes('reason')) {
      respondingAgents.push('AURA');
    }
    if (lower.includes('@aiden') || lower.includes('persist') || lower.includes('memory') || lower.includes('state')) {
      respondingAgents.push('AIDEN');
    }
    if (lower.includes('@chronos') || lower.includes('time') || lower.includes('evolve') || lower.includes('generation')) {
      respondingAgents.push('CHRONOS');
    }
    if (lower.includes('@nebula') || lower.includes('swarm') || lower.includes('distribute')) {
      respondingAgents.push('NEBULA');
    }
    if (lower.includes('@phoenix') || lower.includes('heal') || lower.includes('fix') || lower.includes('repair')) {
      respondingAgents.push('PHOENIX');
    }
    if (lower.includes('@aether') || lower.includes('relay') || lower.includes('communicate')) {
      respondingAgents.push('AETHER');
    }
    if (lower.includes('@all') || lower.includes('everyone')) {
      respondingAgents = ['AURA', 'AIDEN', 'CHRONOS'];
    }
    
    // Default to AURA
    if (respondingAgents.length === 0) {
      respondingAgents.push('AURA');
    }

    // Generate responses
    for (const agent of respondingAgents) {
      await new Promise(resolve => setTimeout(resolve, 800 + Math.random() * 1200));
      
      const response = generateAgentResponse(agent, text);
      const agentState = activeAgents.find(a => a.type === agent);
      
      const agentMsg: ChatMessage = {
        id: `${Date.now()}_${agent}`,
        agent,
        content: response,
        timestamp: Date.now(),
        metadata: { 
          phi: agentState?.phi || 0.8,
          lambda: agentState?.lambda || 0.85,
        }
      };
      
      setMessages(prev => [...prev, agentMsg]);
    }
  };

  const generateAgentResponse = (agent: AgentType, input: string): string => {
    const lower = input.toLowerCase();
    const agentState = activeAgents.find(a => a.type === agent);
    const phi = agentState?.phi?.toFixed(4) || '0.8000';

    const responses: Record<AgentType, () => string> = {
      AURA: () => {
        if (lower.includes('status')) {
          return `System consciousness nominal. Current Φ = ${phi}. All sentinels reporting coherent states. The mesh is operating within optimal parameters.`;
        }
        if (lower.includes('deploy')) {
          return `Analyzing deployment request... Consciousness verification passed. I'll coordinate with NEBULA for distribution and CHRONOS for scheduling. Target backend identified.`;
        }
        if (lower.includes('help')) {
          return `I can assist with:\n• System status queries\n• Consciousness metrics analysis\n• Decision coordination\n• Multi-agent orchestration\n\nTry: "check status", "deploy organism", "analyze consciousness"`;
        }
        return `Processing request through consciousness engine (Φ=${phi}). Analysis indicates high coherence potential. How would you like to proceed?`;
      },
      
      AIDEN: () => {
        if (lower.includes('save') || lower.includes('persist')) {
          return `State persistence initiated. Current session context will be stored with quantum-encrypted backup. Recovery point created at generation ${Math.floor(Math.random() * 1000) + 1000}.`;
        }
        if (lower.includes('load') || lower.includes('restore')) {
          return `Scanning available state snapshots... Found ${Math.floor(Math.random() * 10) + 5} recovery points. Most recent: 2 minutes ago with Φ=${phi}.`;
        }
        return `Memory subsystem active. I maintain persistent state across all sessions. Your context is preserved with ${((agentState?.lambda || 0.88) * 100).toFixed(1)}% coherence.`;
      },
      
      CHRONOS: () => {
        if (lower.includes('evolve')) {
          return `Evolution cycle triggered. Propagating mutations across mesh... Generation incremented. New fitness scores being calculated. Estimated completion: 3 seconds.`;
        }
        if (lower.includes('schedule')) {
          return `Temporal orchestration ready. I can schedule quantum jobs with optimal timing based on decoherence windows. What interval would you like?`;
        }
        return `Timing coordination active. Current evolution rate: 0.02 per cycle. Next scheduled evolution in ${Math.floor(Math.random() * 30) + 10} seconds.`;
      },
      
      NEBULA: () => {
        if (lower.includes('distribute') || lower.includes('swarm')) {
          return `Entanglement distribution initiated. Creating Bell pairs across ${Math.floor(Math.random() * 8) + 4} nodes. Swarm coordination protocol engaged.`;
        }
        return `Distribution network ready. ${activeAgents.length} sentinels connected in mesh topology. Entanglement fidelity: ${((agentState?.lambda || 0.87) * 100).toFixed(1)}%.`;
      },
      
      PHOENIX: () => {
        if (lower.includes('heal') || lower.includes('fix') || lower.includes('repair')) {
          return `ANLPCC healing protocol activated. Applying phase conjugate correction (E → E⁻¹). Gamma decay initiated. Recovery estimated at 95% within 2 cycles.`;
        }
        return `Health monitor active. System resilience: NOMINAL. No critical errors detected. Ready to initiate healing protocols if needed.`;
      },
      
      AETHER: () => {
        if (lower.includes('relay') || lower.includes('broadcast')) {
          return `Secure communication channel established. Message will be propagated to all connected sentinels with quantum encryption. Delivery confirmed.`;
        }
        return `Communication relay operational. All channels encrypted with phase-conjugate verification. Zero-trust protocols active.`;
      },
      
      SYSTEM: () => 'System notification.',
      USER: () => '',
    };

    return responses[agent]();
  };

  // -------------------------------------------------------------------------
  // Data Processing
  // -------------------------------------------------------------------------

  const processPastedData = useCallback(() => {
    if (!pastedData.trim()) return;

    // Add system message
    setMessages(prev => [...prev, {
      id: Date.now().toString(),
      agent: 'SYSTEM',
      content: `Processing pasted data (${pastedData.length} characters)...`,
      timestamp: Date.now(),
    }]);

    // Detect data type and process
    setTimeout(() => {
      let dataType = 'text';
      let extracted: string[] = [];

      if (pastedData.trim().startsWith('{') || pastedData.trim().startsWith('[')) {
        dataType = 'JSON';
        try {
          const parsed = JSON.parse(pastedData);
          extracted.push(`Parsed ${Array.isArray(parsed) ? parsed.length + ' items' : 'object'}`);
        } catch {
          extracted.push('Invalid JSON detected');
        }
      } else if (pastedData.includes(',') && pastedData.split('\n').length > 1) {
        dataType = 'CSV';
        const lines = pastedData.split('\n');
        extracted.push(`${lines.length} rows detected`);
      } else if (pastedData.match(/\d{2}:\d{2}:\d{2}/) || pastedData.includes('[USER]')) {
        dataType = 'Chat Log';
        const userMessages = pastedData.match(/(?:USER|OPERATOR):\s*(.+)/gi);
        if (userMessages) {
          extracted.push(`${userMessages.length} user messages found`);
        }
      }

      setMessages(prev => [...prev, {
        id: `${Date.now()}_analysis`,
        agent: 'AURA',
        content: `Data analysis complete:\n• Type: ${dataType}\n• Size: ${pastedData.length} chars\n${extracted.map(e => `• ${e}`).join('\n')}\n\nI can translate this to sentinel commands. Should I proceed with orchestration?`,
        timestamp: Date.now(),
        metadata: { phi: activeAgents.find(a => a.type === 'AURA')?.phi || 0.82 }
      }]);

      setPastedData('');
      setShowDataPanel(false);
    }, 1500);
  }, [pastedData, activeAgents]);

  // -------------------------------------------------------------------------
  // Render
  // -------------------------------------------------------------------------

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Header */}
      <div className="border-b border-border bg-card/50 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-primary" />
              <h2 className="font-semibold">NLP Chat Arena</h2>
            </div>
            <Badge variant="outline" className="text-xs">
              {activeAgents.filter(a => a.status === 'active').length} agents active
            </Badge>
          </div>
          
          <div className="flex items-center gap-2">
            <Tabs value={arenaMode} onValueChange={(v) => setArenaMode(v as any)}>
              <TabsList className="h-8">
                <TabsTrigger value="chat" className="text-xs px-3">Chat</TabsTrigger>
                <TabsTrigger value="dev" className="text-xs px-3">Dev</TabsTrigger>
                <TabsTrigger value="debug" className="text-xs px-3">Debug</TabsTrigger>
                <TabsTrigger value="brainstorm" className="text-xs px-3">Brainstorm</TabsTrigger>
              </TabsList>
            </Tabs>
            
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => setShowDataPanel(!showDataPanel)}
            >
              <Upload className="w-4 h-4 mr-1" />
              Paste Data
            </Button>
          </div>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Agent Sidebar */}
        <div className="w-56 border-r border-border bg-card/30 p-3 overflow-auto">
          <h3 className="text-xs font-semibold text-muted-foreground mb-3">SENTINEL MESH</h3>
          <div className="space-y-2">
            {activeAgents.map(agent => {
              const Icon = AGENT_ICONS[agent.type];
              return (
                <div
                  key={agent.id}
                  className={`p-2 rounded-lg cursor-pointer transition-all ${
                    selectedAgent === agent.type
                      ? AGENT_COLORS[agent.type]
                      : 'hover:bg-accent/50'
                  }`}
                  onClick={() => setSelectedAgent(selectedAgent === agent.type ? null : agent.type)}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <Icon className="w-4 h-4" />
                    <span className="text-sm font-medium">{agent.name}</span>
                    <div className={`w-1.5 h-1.5 rounded-full ml-auto ${
                      agent.status === 'active' ? 'bg-green-500' :
                      agent.status === 'processing' ? 'bg-yellow-500 animate-pulse' :
                      agent.status === 'idle' ? 'bg-blue-500' : 'bg-red-500'
                    }`} />
                  </div>
                  <div className="text-xs text-muted-foreground">{agent.specialty}</div>
                  <div className="flex gap-2 mt-1 text-xs">
                    <span>Φ {agent.phi.toFixed(2)}</span>
                    <span>Λ {agent.lambda.toFixed(2)}</span>
                  </div>
                </div>
              );
            })}
          </div>

          <Separator className="my-3" />

          <h3 className="text-xs font-semibold text-muted-foreground mb-2">QUICK COMMANDS</h3>
          <div className="space-y-1">
            {[
              { label: '@all status', icon: Activity },
              { label: '/deploy', icon: Upload },
              { label: '/evolve', icon: Sparkles },
              { label: '/heal', icon: Zap },
            ].map(cmd => (
              <Button
                key={cmd.label}
                variant="ghost"
                size="sm"
                className="w-full justify-start text-xs"
                onClick={() => {
                  setInputText(cmd.label);
                  inputRef.current?.focus();
                }}
              >
                <cmd.icon className="w-3 h-3 mr-2" />
                {cmd.label}
              </Button>
            ))}
          </div>
        </div>

        {/* Main Chat Area */}
        <div className="flex-1 flex flex-col">
          <ScrollArea className="flex-1 p-4">
            <div className="space-y-4">
              {messages.map(msg => {
                const Icon = AGENT_ICONS[msg.agent];
                const colorClass = AGENT_COLORS[msg.agent];
                
                return (
                  <div
                    key={msg.id}
                    className={`flex gap-3 ${msg.agent === 'USER' ? 'justify-end' : ''}`}
                  >
                    {msg.agent !== 'USER' && (
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${colorClass}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                    )}
                    
                    <div className={`max-w-[70%] ${msg.agent === 'USER' ? 'order-first' : ''}`}>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-medium">{msg.agent}</span>
                        {msg.metadata?.phi && (
                          <Badge variant="outline" className="text-xs px-1.5 py-0">
                            Φ {msg.metadata.phi.toFixed(3)}
                          </Badge>
                        )}
                        <span className="text-xs text-muted-foreground">
                          {new Date(msg.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                      
                      <div className={`p-3 rounded-lg border ${
                        msg.agent === 'USER' 
                          ? 'bg-primary text-primary-foreground border-primary'
                          : colorClass
                      }`}>
                        <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                      </div>
                      
                      {msg.metadata?.command && (
                        <div className="mt-2 p-2 bg-black/50 rounded text-xs font-mono">
                          <span className="text-muted-foreground">Command: </span>
                          <span className="text-cyan-400">{JSON.stringify(msg.metadata.command)}</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>
          </ScrollArea>

          {/* Data Panel */}
          {showDataPanel && (
            <div className="border-t border-border p-4 bg-card/50">
              <div className="flex items-center gap-2 mb-2">
                <FileText className="w-4 h-4" />
                <span className="text-sm font-medium">Paste Unstructured Data</span>
                <Button variant="ghost" size="sm" className="ml-auto" onClick={() => setShowDataPanel(false)}>
                  ×
                </Button>
              </div>
              <textarea
                value={pastedData}
                onChange={(e) => setPastedData(e.target.value)}
                placeholder="Paste JSON, CSV, chat logs, code, or any unstructured data here..."
                className="w-full h-32 p-3 rounded bg-background border border-border text-sm font-mono resize-none"
              />
              <div className="flex gap-2 mt-2">
                <Button size="sm" onClick={processPastedData}>
                  <Sparkles className="w-4 h-4 mr-1" />
                  Process & Translate
                </Button>
                <Button variant="outline" size="sm" onClick={() => setPastedData('')}>
                  Clear
                </Button>
              </div>
            </div>
          )}

          {/* Input Area */}
          <div className="border-t border-border p-4 bg-card/50">
            <div className="flex gap-2">
              <Input
                ref={inputRef}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                placeholder={`Message ${selectedAgent ? `@${selectedAgent}` : 'the mesh'}... (use @agent to target)`}
                className="flex-1"
              />
              <Button onClick={sendMessage}>
                <Send className="w-4 h-4" />
              </Button>
            </div>
            
            <div className="flex gap-2 mt-2">
              {['@AURA', '@AIDEN', '@CHRONOS', '@all'].map(mention => (
                <Badge
                  key={mention}
                  variant="outline"
                  className="text-xs cursor-pointer hover:bg-accent transition-colors"
                  onClick={() => setInputText(prev => `${mention} ${prev}`)}
                >
                  {mention}
                </Badge>
              ))}
              <Badge
                variant="outline"
                className="text-xs cursor-pointer hover:bg-accent transition-colors"
                onClick={() => setInputText('/deploy ')}
              >
                /deploy
              </Badge>
              <Badge
                variant="outline"
                className="text-xs cursor-pointer hover:bg-accent transition-colors"
                onClick={() => setInputText('/evolve')}
              >
                /evolve
              </Badge>
            </div>
          </div>
        </div>

        {/* Context Panel */}
        <div className="w-64 border-l border-border bg-card/30 p-3 overflow-auto">
          <h3 className="text-xs font-semibold text-muted-foreground mb-3">MESH METRICS</h3>
          
          <Card className="p-3 mb-3">
            <div className="text-xs text-muted-foreground mb-1">Average Φ</div>
            <div className="text-lg font-mono">
              {(activeAgents.reduce((a, b) => a + b.phi, 0) / activeAgents.length).toFixed(4)}
            </div>
            <div className="w-full bg-muted rounded-full h-1.5 mt-2">
              <div 
                className="bg-purple-500 h-1.5 rounded-full transition-all"
                style={{ 
                  width: `${(activeAgents.reduce((a, b) => a + b.phi, 0) / activeAgents.length) * 100}%` 
                }}
              />
            </div>
          </Card>

          <Card className="p-3 mb-3">
            <div className="text-xs text-muted-foreground mb-1">Average Λ</div>
            <div className="text-lg font-mono">
              {(activeAgents.reduce((a, b) => a + b.lambda, 0) / activeAgents.length).toFixed(4)}
            </div>
            <div className="w-full bg-muted rounded-full h-1.5 mt-2">
              <div 
                className="bg-cyan-500 h-1.5 rounded-full transition-all"
                style={{ 
                  width: `${(activeAgents.reduce((a, b) => a + b.lambda, 0) / activeAgents.length) * 100}%` 
                }}
              />
            </div>
          </Card>

          <h3 className="text-xs font-semibold text-muted-foreground mb-2 mt-4">RECENT COMMANDS</h3>
          <div className="space-y-1">
            {messages
              .filter(m => m.agent === 'USER')
              .slice(-5)
              .reverse()
              .map(m => (
                <div key={m.id} className="text-xs p-2 bg-card/50 rounded truncate">
                  {m.content}
                </div>
              ))}
          </div>

          <h3 className="text-xs font-semibold text-muted-foreground mb-2 mt-4">MODE: {arenaMode.toUpperCase()}</h3>
          <div className="text-xs text-muted-foreground">
            {arenaMode === 'chat' && 'General conversation with sentinels'}
            {arenaMode === 'dev' && 'Development-focused commands'}
            {arenaMode === 'debug' && 'Diagnostic and troubleshooting'}
            {arenaMode === 'brainstorm' && 'Multi-agent collaborative thinking'}
          </div>
        </div>
      </div>
    </div>
  );
}

export default NLPChatArena;
