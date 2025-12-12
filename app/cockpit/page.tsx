"use client"

import { CockpitIDE } from "@/components/cockpit-ide"
import { PhaseConjugateVisualization } from "@/components/phase-conjugate-visualization"

export default function CockpitPage() {
  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      <PhaseConjugateVisualization />
      <CockpitIDE />
    </div>
  )
}
