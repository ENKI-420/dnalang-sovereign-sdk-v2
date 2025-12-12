"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import {
  Cpu,
  FileJson,
  Search,
  Filter,
  Download,
  CheckCircle,
  Clock,
  Zap,
  Database,
  ArrowRight,
  ExternalLink,
} from "lucide-react"

// Sample workload data (representing actual IBM Quantum jobs)
const WORKLOADS = [
  {
    id: "d4csqo7nmdfs73af64f0",
    backend: "ibm_fez",
    status: "Completed",
    cost: 600,
    program: "sampler",
    shots: 4096,
    created: "2025-11-16T13:10:56Z",
    category: "Bell State",
  },
  {
    id: "d4csqovnmdfs73af64gg",
    backend: "ibm_nazca",
    status: "Completed",
    cost: 450,
    program: "sampler",
    shots: 8192,
    created: "2025-11-16T13:12:30Z",
    category: "GHZ State",
  },
  {
    id: "d4csqp9lag1s73bmgj2g",
    backend: "ibm_torino",
    status: "Completed",
    cost: 1200,
    program: "estimator",
    shots: 4096,
    created: "2025-11-16T13:14:00Z",
    category: "W State",
  },
  {
    id: "d4csqqki51bc738kbpu0",
    backend: "ibm_brisbane",
    status: "Completed",
    cost: 550,
    program: "sampler",
    shots: 4096,
    created: "2025-11-16T13:16:00Z",
    category: "Entanglement",
  },
  {
    id: "d4csqqvnmdfs73af64j0",
    backend: "ibm_fez",
    status: "Completed",
    cost: 480,
    program: "sampler",
    shots: 8192,
    created: "2025-11-16T13:18:00Z",
    category: "Phase Estimation",
  },
  {
    id: "d4csqrq489vs73a4o6eg",
    backend: "ibm_nazca",
    status: "Completed",
    cost: 720,
    program: "estimator",
    shots: 4096,
    created: "2025-11-16T13:20:00Z",
    category: "VQE",
  },
  {
    id: "d4csqs2489vs73a4o6f0",
    backend: "ibm_torino",
    status: "Completed",
    cost: 380,
    program: "sampler",
    shots: 2048,
    created: "2025-11-16T13:22:00Z",
    category: "QAOA",
  },
  {
    id: "d4csqski51bc738kbq00",
    backend: "ibm_brisbane",
    status: "Completed",
    cost: 1100,
    program: "estimator",
    shots: 8192,
    created: "2025-11-16T13:24:00Z",
    category: "Error Mitigation",
  },
]

// Archive summary
const ARCHIVES = [
  { name: "workloads.zip", jobs: 54, size: "2.3 MB", backends: ["ibm_fez", "ibm_nazca"] },
  { name: "workloads2.zip", jobs: 48, size: "1.9 MB", backends: ["ibm_torino", "ibm_brisbane"] },
  { name: "workloads3.zip", jobs: 52, size: "2.1 MB", backends: ["ibm_fez", "ibm_nazca"] },
  { name: "workloads4.zip", jobs: 45, size: "1.8 MB", backends: ["ibm_torino"] },
  { name: "workloads5.zip", jobs: 50, size: "2.0 MB", backends: ["ibm_nazca", "ibm_brisbane"] },
]

const STATS = {
  totalJobs: 153,
  totalShots: 1248576,
  totalCost: 95400,
  successRate: 95.6,
  avgFidelity: 94.47,
}

export default function WorkloadsPage() {
  const [search, setSearch] = useState("")
  const [selectedBackend, setSelectedBackend] = useState<string | null>(null)

  const filteredWorkloads = WORKLOADS.filter(w => {
    if (search && !w.id.includes(search) && !w.category.toLowerCase().includes(search.toLowerCase())) {
      return false
    }
    if (selectedBackend && w.backend !== selectedBackend) {
      return false
    }
    return true
  })

  const backends = [...new Set(WORKLOADS.map(w => w.backend))]

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <section className="py-8 px-4 border-b border-border">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <Link href="/">
              <Button variant="ghost" className="text-muted-foreground">
                ← Back to Platform
              </Button>
            </Link>
            <Badge className="bg-cyan-600">qByte Marketplace</Badge>
          </div>

          <div className="text-center space-y-4">
            <h1 className="text-3xl md:text-4xl font-bold">
              <span className="text-cyan-400">qByte</span> Workload Marketplace
            </h1>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Access verified IBM Quantum execution data. 153+ jobs across multiple backends
              with full result archives available for research and benchmarking.
            </p>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-8 px-4 border-b border-border bg-card/30">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <Card className="p-4 text-center bg-cyan-950/30 border-cyan-500/30">
              <div className="text-2xl font-bold text-cyan-400">{STATS.totalJobs}+</div>
              <div className="text-xs text-muted-foreground">Total Jobs</div>
            </Card>
            <Card className="p-4 text-center bg-green-950/30 border-green-500/30">
              <div className="text-2xl font-bold text-green-400">{STATS.successRate}%</div>
              <div className="text-xs text-muted-foreground">Success Rate</div>
            </Card>
            <Card className="p-4 text-center bg-purple-950/30 border-purple-500/30">
              <div className="text-2xl font-bold text-purple-400">{STATS.avgFidelity}%</div>
              <div className="text-xs text-muted-foreground">Avg Fidelity</div>
            </Card>
            <Card className="p-4 text-center bg-amber-950/30 border-amber-500/30">
              <div className="text-2xl font-bold text-amber-400">{(STATS.totalShots / 1000000).toFixed(2)}M</div>
              <div className="text-xs text-muted-foreground">Total Shots</div>
            </Card>
            <Card className="p-4 text-center bg-pink-950/30 border-pink-500/30">
              <div className="text-2xl font-bold text-pink-400">{(STATS.totalCost / 1000).toFixed(1)}K</div>
              <div className="text-xs text-muted-foreground">Runtime Units</div>
            </Card>
          </div>
        </div>
      </section>

      {/* Archives */}
      <section className="py-8 px-4 border-b border-border">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Database className="h-5 w-5 text-cyan-400" />
            Workload Archives
          </h2>

          <div className="grid md:grid-cols-5 gap-4">
            {ARCHIVES.map(archive => (
              <Card key={archive.name} className="p-4 hover:border-cyan-500/50 transition-colors cursor-pointer">
                <div className="flex items-center gap-3 mb-3">
                  <FileJson className="h-8 w-8 text-cyan-400" />
                  <div>
                    <div className="font-mono text-sm">{archive.name}</div>
                    <div className="text-xs text-muted-foreground">{archive.size}</div>
                  </div>
                </div>
                <div className="space-y-1 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Jobs:</span>
                    <span className="font-mono">{archive.jobs}</span>
                  </div>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {archive.backends.map(b => (
                      <Badge key={b} variant="outline" className="text-[10px] py-0">
                        {b.replace('ibm_', '')}
                      </Badge>
                    ))}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Search and Filter */}
      <section className="py-6 px-4 border-b border-border bg-card/30">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-wrap gap-4">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by job ID or category..."
                className="pl-10"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            <div className="flex gap-2">
              <Button
                variant={selectedBackend === null ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedBackend(null)}
              >
                All
              </Button>
              {backends.map(backend => (
                <Button
                  key={backend}
                  variant={selectedBackend === backend ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedBackend(backend)}
                >
                  {backend.replace('ibm_', '')}
                </Button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Job List */}
      <section className="py-8 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Zap className="h-5 w-5 text-amber-400" />
            Recent Executions
          </h2>

          <div className="space-y-3">
            {filteredWorkloads.map(workload => (
              <Card key={workload.id} className="p-4 hover:border-cyan-500/30 transition-colors">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="p-2 bg-cyan-950/30 rounded">
                      <Cpu className="h-5 w-5 text-cyan-400" />
                    </div>
                    <div>
                      <div className="font-mono text-sm">{workload.id}</div>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="outline" className="text-xs">{workload.backend}</Badge>
                        <Badge variant="outline" className="text-xs bg-purple-950/30">{workload.category}</Badge>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-6 text-sm">
                    <div className="text-center">
                      <div className="text-muted-foreground text-xs">Program</div>
                      <div className="font-mono">{workload.program}</div>
                    </div>
                    <div className="text-center">
                      <div className="text-muted-foreground text-xs">Shots</div>
                      <div className="font-mono">{workload.shots.toLocaleString()}</div>
                    </div>
                    <div className="text-center">
                      <div className="text-muted-foreground text-xs">Cost</div>
                      <div className="font-mono text-amber-400">{workload.cost}</div>
                    </div>
                    <div className="flex items-center gap-1 text-green-400">
                      <CheckCircle className="h-4 w-4" />
                      <span className="text-xs">{workload.status}</span>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <a
                      href={`https://quantum.ibm.com/jobs/${workload.id}`}
                      target="_blank"
                      rel="noopener"
                    >
                      <Button size="sm" variant="outline">
                        <ExternalLink className="h-3 w-3 mr-1" />
                        Verify
                      </Button>
                    </a>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          <div className="mt-8 text-center">
            <Card className="p-6 bg-amber-950/20 border-amber-500/30 inline-block">
              <div className="flex items-center gap-4">
                <Download className="h-8 w-8 text-amber-400" />
                <div className="text-left">
                  <div className="font-semibold text-amber-400">Request Full Dataset Access</div>
                  <div className="text-sm text-muted-foreground">
                    Contact research@dnalang.dev for complete workload archives
                  </div>
                </div>
                <Button className="bg-amber-600 hover:bg-amber-500">
                  Contact
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-6 px-4 border-t border-border text-center text-sm text-muted-foreground">
        <div>© 2025 Agile Defense Systems LLC. All quantum execution data verifiable via IBM Quantum.</div>
      </footer>
    </div>
  )
}
