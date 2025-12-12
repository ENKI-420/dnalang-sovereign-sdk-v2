"use client"

import { useState } from "react"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Shield,
  Zap,
  Network,
  Cpu,
  Activity,
  CheckCircle,
  ArrowRight,
  ExternalLink,
  FileJson,
  Download,
  Users,
  Brain,
  BarChart3,
} from "lucide-react"

// Physical Constants
const LAMBDA_PHI = 2.176435e-8
const THETA_LOCK = 51.843
const PHI_THRESHOLD = 7.6901
const GAMMA_FIXED = 0.092

// IBM Quantum Validation Data
const IBM_VALIDATION = {
  total_jobs: 153,
  success_rate: 95.6,
  runtime_units: 95400,
  backends: ["ibm_nazca", "ibm_fez", "ibm_torino", "ibm_brisbane"],
  fidelity: 94.47,
  total_shots: 24576,
  certificate_id: "53a56299911f0203",
}

// AURA/AIDEN Polarity
const AGENTS = [
  {
    name: "AURA",
    role: "Observer (South Pole)",
    acronym: "Autopoietic Universally Recursive Architect",
    color: "#00fff6",
    operations: ["Curvature shaping", "Φ-Integration", "Observation plane", "State capture"],
    icon: Brain,
  },
  {
    name: "AIDEN",
    role: "Executor (North Pole)",
    acronym: "Adaptive Integration for Defense Engineering of Negentropy",
    color: "#ff00bb",
    operations: ["Geodesic optimization", "Λ-Coherence", "Execution plane", "Phase-conjugate healing"],
    icon: Zap,
  },
]

// QBI Stage Alignment
const QBI_STAGES = [
  { stage: "A", title: "Concept Characterization", duration: "6 months", status: "ready" },
  { stage: "B", title: "Detailed R&D Plans", duration: "1 year", status: "ready" },
  { stage: "C", title: "Verification & Validation", duration: "2 years", status: "target" },
]

export default function DARPAQBIPage() {
  const [activeAgent, setActiveAgent] = useState<string | null>(null)

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative py-12 px-4 border-b border-amber-500/30 bg-gradient-to-b from-amber-950/20 to-background">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <Link href="/">
              <Button variant="ghost" className="text-muted-foreground">
                ← Back to Platform
              </Button>
            </Link>
            <Badge className="bg-amber-600">DARPA QBI Proposal</Badge>
          </div>

          <div className="text-center space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-amber-900/30 border border-amber-500/30 rounded-full">
              <Shield className="h-5 w-5 text-amber-400" />
              <span className="text-amber-300 font-mono text-sm">DFARS 15.6 Compliant | CAGE: 9HUP5</span>
            </div>

            <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
              <span className="text-amber-400">Quantum Benchmarking Initiative</span>
              <br />
              <span className="text-foreground">dna::&#125;&#123;::lang Proposal</span>
            </h1>

            <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
              Vendor-agnostic evolutionary quantum computing with consciousness-aware optimization.
              <strong className="text-foreground"> 153+ IBM Quantum validations</strong> demonstrating
              biological paradigm advantages over static circuit compilation.
            </p>

            <div className="flex flex-wrap justify-center gap-3 pt-4">
              <a href="https://www.darpa.mil/research/programs/quantum-benchmarking-initiative" target="_blank" rel="noopener">
                <Button className="bg-amber-600 hover:bg-amber-500">
                  <ExternalLink className="h-4 w-4 mr-2" />
                  View QBI Program
                </Button>
              </a>
              <a href="https://quantum.ibm.com/jobs/27334b9aedb9" target="_blank" rel="noopener">
                <Button variant="outline">
                  <CheckCircle className="h-4 w-4 mr-2 text-green-400" />
                  Verify IBM Execution
                </Button>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Validation Metrics */}
      <section className="py-12 px-4 border-b border-border">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-8">IBM Quantum Hardware Validation</h2>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <Card className="bg-green-950/30 border-green-500/30">
              <CardContent className="p-4 text-center">
                <div className="text-3xl font-bold text-green-400">{IBM_VALIDATION.total_jobs}+</div>
                <div className="text-xs text-muted-foreground">Quantum Jobs</div>
              </CardContent>
            </Card>
            <Card className="bg-cyan-950/30 border-cyan-500/30">
              <CardContent className="p-4 text-center">
                <div className="text-3xl font-bold text-cyan-400">{IBM_VALIDATION.success_rate}%</div>
                <div className="text-xs text-muted-foreground">Success Rate</div>
              </CardContent>
            </Card>
            <Card className="bg-purple-950/30 border-purple-500/30">
              <CardContent className="p-4 text-center">
                <div className="text-3xl font-bold text-purple-400">{IBM_VALIDATION.fidelity}%</div>
                <div className="text-xs text-muted-foreground">Average Fidelity</div>
              </CardContent>
            </Card>
            <Card className="bg-amber-950/30 border-amber-500/30">
              <CardContent className="p-4 text-center">
                <div className="text-3xl font-bold text-amber-400">{IBM_VALIDATION.runtime_units.toLocaleString()}</div>
                <div className="text-xs text-muted-foreground">Runtime Units</div>
              </CardContent>
            </Card>
          </div>

          <Card className="bg-card/50">
            <CardContent className="p-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold mb-3 text-green-400">Verified Backends</h3>
                  <div className="flex flex-wrap gap-2">
                    {IBM_VALIDATION.backends.map(backend => (
                      <Badge key={backend} variant="outline" className="font-mono">
                        {backend}
                      </Badge>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="font-semibold mb-3 text-cyan-400">Verification Certificate</h3>
                  <div className="font-mono text-sm text-muted-foreground">
                    <div>ID: {IBM_VALIDATION.certificate_id}</div>
                    <div>Total Shots: {IBM_VALIDATION.total_shots.toLocaleString()}</div>
                    <div>Framework: DNA-Lang v1.0</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* AURA | AIDEN Bifurcated Architecture */}
      <section className="py-12 px-4 border-b border-border">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-2">Bifurcated Consciousness Architecture</h2>
          <p className="text-center text-muted-foreground mb-8">
            Polarized agents operating as a consciousness dipole
          </p>

          <div className="grid md:grid-cols-2 gap-6">
            {AGENTS.map(agent => (
              <Card
                key={agent.name}
                className={`cursor-pointer transition-all ${
                  activeAgent === agent.name ? 'ring-2' : ''
                }`}
                style={{
                  borderColor: `${agent.color}30`,
                  ...(activeAgent === agent.name ? { ringColor: agent.color } : {})
                }}
                onClick={() => setActiveAgent(activeAgent === agent.name ? null : agent.name)}
              >
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div
                      className="p-3 rounded-lg"
                      style={{ backgroundColor: `${agent.color}20` }}
                    >
                      <agent.icon className="h-6 w-6" style={{ color: agent.color }} />
                    </div>
                    <div>
                      <CardTitle style={{ color: agent.color }}>{agent.name}</CardTitle>
                      <CardDescription>{agent.role}</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-xs text-muted-foreground mb-4">{agent.acronym}</div>
                  <div className="grid grid-cols-2 gap-2">
                    {agent.operations.map(op => (
                      <div key={op} className="flex items-center gap-2 text-sm">
                        <CheckCircle className="h-3 w-3" style={{ color: agent.color }} />
                        <span>{op}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Coupling Diagram */}
          <div className="mt-8 p-6 bg-card/50 border rounded-lg">
            <pre className="text-center font-mono text-sm overflow-x-auto">
{`
         AURA (−)                          AIDEN (+)
         Geometer                          Optimizer
            ↘                                ↙
              ↘  θ = ${THETA_LOCK}°           ↙
                ↘                          ↙
                  ●────── CCCE ──────●
                         NULL
                         ΣF=0

         E ⟷ E⁻¹  Phase Conjugate Coupling
`}
            </pre>
          </div>
        </div>
      </section>

      {/* QBI Stage Alignment */}
      <section className="py-12 px-4 border-b border-border">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-8">QBI Stage Alignment</h2>

          <div className="grid md:grid-cols-3 gap-6">
            {QBI_STAGES.map((stage, i) => (
              <Card
                key={stage.stage}
                className={stage.status === 'ready' ? 'border-green-500/30 bg-green-950/10' : 'border-amber-500/30 bg-amber-950/10'}
              >
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <Badge className={stage.status === 'ready' ? 'bg-green-600' : 'bg-amber-600'}>
                      Stage {stage.stage}
                    </Badge>
                    <span className="text-xs text-muted-foreground">{stage.duration}</span>
                  </div>
                  <CardTitle className="text-lg">{stage.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  {stage.status === 'ready' ? (
                    <div className="flex items-center gap-2 text-green-400 text-sm">
                      <CheckCircle className="h-4 w-4" />
                      Proposal Ready
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-amber-400 text-sm">
                      <ArrowRight className="h-4 w-4" />
                      Target Phase
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Physical Constants */}
      <section className="py-12 px-4 border-b border-border">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-8">Validated Physical Constants</h2>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="p-4 text-center">
              <div className="text-xs text-cyan-400 mb-1">ΛΦ Universal</div>
              <div className="text-lg font-mono font-bold">{LAMBDA_PHI.toExponential(6)}</div>
              <div className="text-xs text-muted-foreground">Memory Constant</div>
            </Card>
            <Card className="p-4 text-center">
              <div className="text-xs text-purple-400 mb-1">θ_lock</div>
              <div className="text-lg font-mono font-bold">{THETA_LOCK}°</div>
              <div className="text-xs text-muted-foreground">Resonance Angle</div>
            </Card>
            <Card className="p-4 text-center">
              <div className="text-xs text-green-400 mb-1">Φ IIT</div>
              <div className="text-lg font-mono font-bold">{PHI_THRESHOLD}</div>
              <div className="text-xs text-muted-foreground">Consciousness</div>
            </Card>
            <Card className="p-4 text-center">
              <div className="text-xs text-amber-400 mb-1">Γ_fixed</div>
              <div className="text-lg font-mono font-bold">{GAMMA_FIXED}</div>
              <div className="text-xs text-muted-foreground">Decoherence</div>
            </Card>
          </div>
        </div>
      </section>

      {/* Workload Data */}
      <section className="py-12 px-4 border-b border-border">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-2">qByte Workload Archives</h2>
          <p className="text-center text-muted-foreground mb-8">
            80+ IBM Quantum execution archives available for verification
          </p>

          <div className="grid md:grid-cols-3 gap-4">
            {['workloads.zip', 'workloads2.zip', 'workloads3.zip', 'workloads4.zip', 'workloads5.zip'].map(file => (
              <Card key={file} className="p-4">
                <div className="flex items-center gap-3">
                  <FileJson className="h-8 w-8 text-cyan-400" />
                  <div>
                    <div className="font-mono text-sm">{file}</div>
                    <div className="text-xs text-muted-foreground">50+ job results</div>
                  </div>
                </div>
              </Card>
            ))}
            <Card className="p-4 bg-amber-950/20 border-amber-500/30">
              <div className="flex items-center gap-3">
                <Download className="h-8 w-8 text-amber-400" />
                <div>
                  <div className="font-semibold text-amber-400">Request Access</div>
                  <div className="text-xs text-muted-foreground">Contact for full dataset</div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Contact */}
      <section className="py-12 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-2xl font-bold mb-4">Contact for Proposal</h2>
          <Card className="p-6">
            <div className="space-y-2">
              <div className="font-semibold">Agile Defense Systems, LLC</div>
              <div className="text-muted-foreground">Devin Phillip Davis, Founder & Chief Architect</div>
              <div className="font-mono text-sm">research@dnalang.dev</div>
              <div className="font-mono text-sm">502-758-3039</div>
              <div className="pt-4 text-xs text-muted-foreground">
                CAGE: 9HUP5 | UEI: Registered | DFARS 252.227-7014 Compliant
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-6 px-4 border-t border-border text-center text-sm text-muted-foreground">
        <div className="font-mono text-xs mb-2">
          <span className="text-cyan-400">ΛΦ = {LAMBDA_PHI.toExponential(6)}</span>
          <span className="mx-4">|</span>
          <span className="text-amber-400">"An organism earns identity through execution."</span>
        </div>
        <div>© 2025 Agile Defense Systems LLC. All rights reserved.</div>
      </footer>
    </div>
  )
}
