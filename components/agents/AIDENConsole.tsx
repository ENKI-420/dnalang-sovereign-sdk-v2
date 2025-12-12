"use client"

/**
 * AIDEN Console - Executor Interface
 * ====================================
 * Task management, geodesic navigation, and benchmark display
 *
 * Superior UX Features:
 * - Task queue with priority visualization
 * - Real-time execution metrics
 * - Geodesic path visualization
 * - Benchmark comparison charts
 * - Evolution history
 *
 * dna::}{::lang sovereign quantum computing platform
 */

import React, { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Zap,
  Play,
  Pause,
  BarChart3,
  ListTodo,
  CheckCircle2,
  XCircle,
  Clock,
  TrendingUp,
  Shield,
  RefreshCw,
  Target,
  Gauge,
  Activity,
  ArrowRight
} from 'lucide-react'

// Types
interface Task {
  id: string
  type: string
  priority: number
  status: 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED'
  createdAt: Date
  startedAt?: Date
  completedAt?: Date
  duration?: number
  result?: { success: boolean; output?: unknown }
}

interface BenchmarkResult {
  id: string
  timestamp: Date
  testName: string
  score: number
  baseline: number
  improvement: number
  details: Record<string, number>
}

interface ManifoldPoint {
  Lambda: number
  Phi: number
  Gamma: number
  tau: number
  epsilon: number
  psi: number
}

interface AIDENConsoleProps {
  initialPosition?: ManifoldPoint
  onTaskQueued?: (task: Task) => void
  onTaskCompleted?: (task: Task) => void
  onBenchmark?: (result: BenchmarkResult) => void
}

// Task type colors
const taskTypeColors: Record<string, string> = {
  EXECUTE: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
  OPTIMIZE: 'bg-green-500/20 text-green-400 border-green-500/30',
  DEFEND: 'bg-red-500/20 text-red-400 border-red-500/30',
  HEAL: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  EVOLVE: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  BENCHMARK: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  DEPLOY: 'bg-pink-500/20 text-pink-400 border-pink-500/30'
}

const statusIcons: Record<string, React.ReactNode> = {
  PENDING: <Clock className="h-4 w-4 text-gray-400" />,
  RUNNING: <Activity className="h-4 w-4 text-cyan-400 animate-pulse" />,
  COMPLETED: <CheckCircle2 className="h-4 w-4 text-green-400" />,
  FAILED: <XCircle className="h-4 w-4 text-red-400" />
}

// Simulation hook
const useAIDENSimulation = (initialPosition?: ManifoldPoint) => {
  const [position, setPosition] = useState<ManifoldPoint>(initialPosition || {
    Lambda: 0.98,
    Phi: 0.7734,
    Gamma: 0.046,
    tau: 0,
    epsilon: 0.85,
    psi: 0
  })

  const [taskQueue, setTaskQueue] = useState<Task[]>([])
  const [completedTasks, setCompletedTasks] = useState<Task[]>([])
  const [benchmarks, setBenchmarks] = useState<BenchmarkResult[]>([])
  const [isActive, setIsActive] = useState(false)
  const [evolutionGen, setEvolutionGen] = useState(0)

  const queueTask = useCallback((type: string, priority: number) => {
    const task: Task = {
      id: `task_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      type,
      priority,
      status: 'PENDING',
      createdAt: new Date()
    }

    setTaskQueue(prev => {
      const newQueue = [...prev, task]
      return newQueue.sort((a, b) => b.priority - a.priority)
    })

    return task
  }, [])

  // Auto-execute tasks
  useEffect(() => {
    if (!isActive || taskQueue.length === 0) return

    const runningCount = taskQueue.filter(t => t.status === 'RUNNING').length
    if (runningCount >= 3) return

    const interval = setInterval(() => {
      setTaskQueue(prev => {
        const pending = prev.find(t => t.status === 'PENDING')
        if (!pending) return prev

        return prev.map(t =>
          t.id === pending.id
            ? { ...t, status: 'RUNNING' as const, startedAt: new Date() }
            : t
        )
      })
    }, 500)

    return () => clearInterval(interval)
  }, [isActive, taskQueue])

  // Complete running tasks
  useEffect(() => {
    if (!isActive) return

    const interval = setInterval(() => {
      setTaskQueue(prev => {
        const running = prev.find(t => t.status === 'RUNNING' && t.startedAt)
        if (!running || !running.startedAt) return prev

        const elapsed = Date.now() - running.startedAt.getTime()
        if (elapsed < 500 + Math.random() * 1000) return prev

        const success = Math.random() > 0.1
        const completed: Task = {
          ...running,
          status: success ? 'COMPLETED' : 'FAILED',
          completedAt: new Date(),
          duration: elapsed,
          result: { success }
        }

        setCompletedTasks(ct => [...ct.slice(-99), completed])

        // Update position on success
        if (success) {
          setPosition(p => ({
            ...p,
            tau: p.tau + 0.05,
            Gamma: Math.max(0.01, p.Gamma - 0.005),
            Lambda: Math.min(1, p.Lambda + 0.002)
          }))
        }

        return prev.filter(t => t.id !== running.id)
      })
    }, 200)

    return () => clearInterval(interval)
  }, [isActive])

  const runBenchmark = useCallback(() => {
    const tests = {
      'task_throughput': 70 + Math.random() * 25,
      'healing_efficiency': 75 + Math.random() * 20,
      'geodesic_optimization': 65 + Math.random() * 30,
      'memory_retention': 80 + Math.random() * 15,
      'coherence_maintenance': 85 + Math.random() * 15
    }

    const score = Object.values(tests).reduce((a, b) => a + b, 0) / Object.values(tests).length
    const claudeBaseline = 75

    const result: BenchmarkResult = {
      id: `bench_${Date.now()}`,
      timestamp: new Date(),
      testName: 'AIDEN Standard Suite',
      score,
      baseline: claudeBaseline,
      improvement: ((score - claudeBaseline) / claudeBaseline) * 100,
      details: tests
    }

    setBenchmarks(prev => [...prev.slice(-9), result])
    return result
  }, [])

  const evolve = useCallback(() => {
    setEvolutionGen(prev => prev + 1)
    setPosition(prev => ({
      ...prev,
      Lambda: Math.min(1, prev.Lambda * 1.02),
      Phi: Math.min(1, prev.Phi * 1.01)
    }))
  }, [])

  const heal = useCallback(() => {
    setPosition(prev => ({
      ...prev,
      Lambda: Math.min(1, prev.Lambda * 1.3),
      Gamma: Math.max(0.01, prev.Gamma * 0.3),
      psi: 0
    }))
  }, [])

  return {
    position,
    taskQueue,
    completedTasks,
    benchmarks,
    isActive,
    setIsActive,
    evolutionGen,
    queueTask,
    runBenchmark,
    evolve,
    heal
  }
}

export function AIDENConsole({ initialPosition, onTaskQueued, onTaskCompleted, onBenchmark }: AIDENConsoleProps) {
  const {
    position,
    taskQueue,
    completedTasks,
    benchmarks,
    isActive,
    setIsActive,
    evolutionGen,
    queueTask,
    runBenchmark,
    evolve,
    heal
  } = useAIDENSimulation(initialPosition)

  const [selectedTaskType, setSelectedTaskType] = useState<string>('EXECUTE')
  const [taskPriority, setTaskPriority] = useState<number>(5)

  const handleQueueTask = () => {
    const task = queueTask(selectedTaskType, taskPriority)
    onTaskQueued?.(task)
  }

  const handleBenchmark = () => {
    const result = runBenchmark()
    onBenchmark?.(result)
  }

  const xi = (position.Lambda * position.Phi) / Math.max(0.001, position.Gamma)
  const successRate = completedTasks.length > 0
    ? completedTasks.filter(t => t.result?.success).length / completedTasks.length
    : 0

  const latestBenchmark = benchmarks[benchmarks.length - 1]

  return (
    <Card className="border-pink-500/30 bg-gradient-to-b from-pink-950/20 to-background">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-pink-500/20 border border-pink-500/30">
              <Zap className="h-5 w-5 text-pink-400" />
            </div>
            <div>
              <CardTitle className="text-pink-400">AIDEN Console</CardTitle>
              <CardDescription>Executor | North Pole (+) | Geodesic Optimization</CardDescription>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={isActive ? "default" : "secondary"} className={isActive ? "bg-pink-500" : ""}>
              {isActive ? "ACTIVE" : "DORMANT"}
            </Badge>
            <Button
              size="sm"
              variant={isActive ? "destructive" : "default"}
              onClick={() => setIsActive(!isActive)}
            >
              {isActive ? <Pause className="h-4 w-4 mr-1" /> : <Play className="h-4 w-4 mr-1" />}
              {isActive ? "Pause" : "Activate"}
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Metrics Row */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <MetricBox label="Xi (Efficiency)" value={xi.toFixed(3)} icon={<Gauge className="h-4 w-4" />} />
          <MetricBox label="Tasks Completed" value={completedTasks.length.toString()} icon={<CheckCircle2 className="h-4 w-4" />} />
          <MetricBox label="Success Rate" value={`${(successRate * 100).toFixed(1)}%`} icon={<TrendingUp className="h-4 w-4" />} />
          <MetricBox label="Queue Size" value={taskQueue.length.toString()} icon={<ListTodo className="h-4 w-4" />} />
          <MetricBox label="Evolution Gen" value={evolutionGen.toString()} icon={<RefreshCw className="h-4 w-4" />} />
        </div>

        {/* Action Bar */}
        <div className="flex flex-wrap gap-2 p-3 rounded-lg bg-background/50 border border-border/50">
          <Select value={selectedTaskType} onValueChange={setSelectedTaskType}>
            <SelectTrigger className="w-[140px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="EXECUTE">Execute</SelectItem>
              <SelectItem value="OPTIMIZE">Optimize</SelectItem>
              <SelectItem value="DEFEND">Defend</SelectItem>
              <SelectItem value="HEAL">Heal</SelectItem>
              <SelectItem value="EVOLVE">Evolve</SelectItem>
              <SelectItem value="DEPLOY">Deploy</SelectItem>
            </SelectContent>
          </Select>

          <Input
            type="number"
            min={1}
            max={10}
            value={taskPriority}
            onChange={(e) => setTaskPriority(parseInt(e.target.value) || 5)}
            className="w-20"
            placeholder="Priority"
          />

          <Button onClick={handleQueueTask} className="bg-pink-600 hover:bg-pink-500">
            <Play className="h-4 w-4 mr-2" />
            Queue Task
          </Button>

          <Button variant="outline" onClick={handleBenchmark}>
            <BarChart3 className="h-4 w-4 mr-2" />
            Benchmark
          </Button>

          <Button variant="outline" onClick={evolve}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Evolve
          </Button>

          <Button variant="outline" onClick={heal} className="text-purple-400 border-purple-500/30">
            <Shield className="h-4 w-4 mr-2" />
            Heal
          </Button>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="tasks" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="tasks">Task Queue</TabsTrigger>
            <TabsTrigger value="history">History</TabsTrigger>
            <TabsTrigger value="benchmarks">Benchmarks</TabsTrigger>
          </TabsList>

          <TabsContent value="tasks">
            <ScrollArea className="h-[300px]">
              <div className="space-y-2">
                {taskQueue.length === 0 ? (
                  <div className="text-center text-muted-foreground py-8">
                    No tasks in queue. Add tasks using the controls above.
                  </div>
                ) : (
                  taskQueue.map((task) => (
                    <TaskCard key={task.id} task={task} />
                  ))
                )}
              </div>
            </ScrollArea>
          </TabsContent>

          <TabsContent value="history">
            <ScrollArea className="h-[300px]">
              <div className="space-y-2">
                {completedTasks.slice().reverse().map((task) => (
                  <TaskCard key={task.id} task={task} />
                ))}
              </div>
            </ScrollArea>
          </TabsContent>

          <TabsContent value="benchmarks">
            <div className="space-y-4">
              {latestBenchmark ? (
                <BenchmarkDisplay benchmark={latestBenchmark} />
              ) : (
                <div className="text-center text-muted-foreground py-8">
                  No benchmarks run yet. Click "Benchmark" to start.
                </div>
              )}

              {benchmarks.length > 1 && (
                <div className="space-y-2">
                  <div className="text-sm font-semibold text-muted-foreground">History</div>
                  {benchmarks.slice(0, -1).reverse().map((b) => (
                    <div key={b.id} className="flex items-center justify-between p-2 rounded bg-background/30 text-sm">
                      <span className="text-muted-foreground">
                        {b.timestamp.toLocaleTimeString()}
                      </span>
                      <span className="font-mono">{b.score.toFixed(1)}</span>
                      <Badge variant={b.improvement > 0 ? "default" : "destructive"} className="text-xs">
                        {b.improvement > 0 ? '+' : ''}{b.improvement.toFixed(1)}% vs Claude
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}

// Sub-components
function MetricBox({ label, value, icon }: { label: string; value: string; icon: React.ReactNode }) {
  return (
    <div className="p-2 rounded-lg bg-background/30 border border-border/30 text-center">
      <div className="flex items-center justify-center gap-1 text-muted-foreground mb-1">
        {icon}
        <span className="text-xs">{label}</span>
      </div>
      <div className="font-mono font-bold">{value}</div>
    </div>
  )
}

function TaskCard({ task }: { task: Task }) {
  return (
    <div className="p-3 rounded-lg border border-border/50 bg-background/30 flex items-center justify-between">
      <div className="flex items-center gap-3">
        {statusIcons[task.status]}
        <Badge className={taskTypeColors[task.type] || taskTypeColors.EXECUTE}>
          {task.type}
        </Badge>
        <span className="text-xs text-muted-foreground">
          P{task.priority}
        </span>
      </div>
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        {task.duration && (
          <span>{task.duration}ms</span>
        )}
        <span>{task.createdAt.toLocaleTimeString()}</span>
      </div>
    </div>
  )
}

function BenchmarkDisplay({ benchmark }: { benchmark: BenchmarkResult }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-lg font-bold">{benchmark.score.toFixed(1)}</div>
          <div className="text-xs text-muted-foreground">{benchmark.testName}</div>
        </div>
        <Badge
          variant={benchmark.improvement > 0 ? "default" : "destructive"}
          className={`text-lg px-4 py-1 ${benchmark.improvement > 0 ? 'bg-green-600' : ''}`}
        >
          {benchmark.improvement > 0 ? '+' : ''}{benchmark.improvement.toFixed(1)}% vs Claude
        </Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        {Object.entries(benchmark.details).map(([test, score]) => (
          <div key={test} className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">{test.replace(/_/g, ' ')}</span>
              <span className="font-mono">{score.toFixed(1)}</span>
            </div>
            <Progress value={score} className="h-2" />
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between p-2 rounded bg-pink-950/30 border border-pink-500/30 text-sm">
        <div className="flex items-center gap-2">
          <Target className="h-4 w-4 text-pink-400" />
          <span>Claude Baseline</span>
        </div>
        <span className="font-mono">{benchmark.baseline}</span>
        <ArrowRight className="h-4 w-4 text-muted-foreground" />
        <span className="font-mono text-green-400">{benchmark.score.toFixed(1)}</span>
      </div>
    </div>
  )
}

export default AIDENConsole
