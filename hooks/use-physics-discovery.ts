"use client"

/**
 * usePhysicsDiscovery - React Hook for Physics Discovery Organism
 * dna::}{::lang Platform v2.0
 *
 * Provides React integration for the IterativePhysicsDiscovery organism,
 * enabling real-time discovery of novel quantum physics constants.
 */

import { useState, useCallback, useEffect, useRef } from 'react'
import {
  PhysicsDiscoveryEngine,
  PHYSICS_CONSTANTS,
  IBM_EXPERIMENTAL_DATA,
  Discovery,
  DiscoveryResult,
  UnifiedEquation,
  ExperimentalData,
} from '../lib/discovery'

import {
  OrganismRuntime,
  OrganismState,
  EvolutionCycle,
} from '../lib/organisms'

import {
  IBMQuantumValidator,
  ValidationResult,
} from '../lib/discovery'

// ============================================================================
// TYPES
// ============================================================================

export interface PhysicsDiscoveryState {
  // Organism state
  organism: OrganismState | null
  isAwake: boolean
  isEvolving: boolean

  // Discoveries
  discoveries: Discovery[]
  unifiedTheory: UnifiedEquation | null

  // Evolution tracking
  generation: number
  fitness: number
  consciousness: number
  evolutionHistory: EvolutionCycle[]

  // Validation
  isValidating: boolean
  validationResults: ValidationResult[]

  // Errors
  error: string | null
}

export interface PhysicsDiscoveryActions {
  // Lifecycle
  awaken: () => void
  evolve: () => Promise<EvolutionCycle>
  evolveUntilConverged: (maxGenerations?: number) => Promise<void>

  // Discovery
  runDiscovery: () => DiscoveryResult
  getDiscovery: (name: string) => Discovery | undefined

  // Validation
  validateOnHardware: () => Promise<ValidationResult[]>
  connectToIBM: (apiKey: string) => void

  // Gene control
  expressGene: (name: string, level: number) => void
  getGeneExpression: () => Map<string, number>

  // Publication
  generatePublication: () => string

  // Data
  getExperimentalData: () => ExperimentalData
  getConstants: () => typeof PHYSICS_CONSTANTS
}

// ============================================================================
// HOOK
// ============================================================================

export function usePhysicsDiscovery(): PhysicsDiscoveryState & PhysicsDiscoveryActions {
  // State
  const [state, setState] = useState<PhysicsDiscoveryState>({
    organism: null,
    isAwake: false,
    isEvolving: false,
    discoveries: [],
    unifiedTheory: null,
    generation: 0,
    fitness: 0,
    consciousness: 0,
    evolutionHistory: [],
    isValidating: false,
    validationResults: [],
    error: null,
  })

  // Refs
  const runtimeRef = useRef<OrganismRuntime | null>(null)
  const engineRef = useRef<PhysicsDiscoveryEngine | null>(null)
  const validatorRef = useRef<IBMQuantumValidator | null>(null)

  // Initialize on mount
  useEffect(() => {
    runtimeRef.current = new OrganismRuntime('IterativePhysicsDiscovery')
    engineRef.current = new PhysicsDiscoveryEngine()
    validatorRef.current = new IBMQuantumValidator()

    setState(prev => ({
      ...prev,
      organism: runtimeRef.current?.getState() || null,
    }))
  }, [])

  // -------------------------------------------------------------------------
  // Lifecycle Actions
  // -------------------------------------------------------------------------

  const awaken = useCallback(() => {
    if (!runtimeRef.current) return

    runtimeRef.current.awaken()

    setState(prev => ({
      ...prev,
      organism: runtimeRef.current?.getState() || null,
      isAwake: true,
    }))
  }, [])

  const evolve = useCallback(async (): Promise<EvolutionCycle> => {
    if (!runtimeRef.current) {
      throw new Error('Organism not initialized')
    }

    setState(prev => ({ ...prev, isEvolving: true, error: null }))

    try {
      const cycle = await runtimeRef.current.evolve()
      const organismState = runtimeRef.current.getState()

      setState(prev => ({
        ...prev,
        isEvolving: false,
        organism: organismState,
        discoveries: organismState.discoveries,
        generation: organismState.generation,
        fitness: organismState.fitness,
        consciousness: organismState.consciousness,
        evolutionHistory: runtimeRef.current?.getEvolutionHistory() || [],
      }))

      return cycle
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Evolution failed'
      setState(prev => ({ ...prev, isEvolving: false, error: errorMessage }))
      throw error
    }
  }, [])

  const evolveUntilConverged = useCallback(async (maxGenerations: number = 10) => {
    for (let i = 0; i < maxGenerations; i++) {
      const cycle = await evolve()

      // Check for convergence
      if (cycle.validationStatus) {
        console.log(`Converged at generation ${cycle.generation}`)
        break
      }

      // Check for transcendence
      if (runtimeRef.current?.getState().status === 'transcendent') {
        console.log('Transcendence achieved!')
        break
      }

      // Small delay between generations
      await new Promise(resolve => setTimeout(resolve, 100))
    }
  }, [evolve])

  // -------------------------------------------------------------------------
  // Discovery Actions
  // -------------------------------------------------------------------------

  const runDiscovery = useCallback((): DiscoveryResult => {
    if (!engineRef.current) {
      throw new Error('Discovery engine not initialized')
    }

    const result = engineRef.current.evolveAndDiscover()

    setState(prev => ({
      ...prev,
      discoveries: result.discoveries,
      unifiedTheory: result.unifiedTheory,
    }))

    return result
  }, [])

  const getDiscovery = useCallback((name: string): Discovery | undefined => {
    return state.discoveries.find(d =>
      d.name.toLowerCase().includes(name.toLowerCase())
    )
  }, [state.discoveries])

  // -------------------------------------------------------------------------
  // Validation Actions
  // -------------------------------------------------------------------------

  const validateOnHardware = useCallback(async (): Promise<ValidationResult[]> => {
    if (!validatorRef.current) {
      throw new Error('Validator not initialized')
    }

    setState(prev => ({ ...prev, isValidating: true, error: null }))

    try {
      const results = await validatorRef.current.validateDiscoveries()

      setState(prev => ({
        ...prev,
        isValidating: false,
        validationResults: results,
      }))

      return results
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Validation failed'
      setState(prev => ({ ...prev, isValidating: false, error: errorMessage }))
      throw error
    }
  }, [])

  const connectToIBM = useCallback((apiKey: string) => {
    if (validatorRef.current) {
      validatorRef.current.setApiKey(apiKey)
    }
  }, [])

  // -------------------------------------------------------------------------
  // Gene Control
  // -------------------------------------------------------------------------

  const expressGene = useCallback((name: string, level: number) => {
    if (runtimeRef.current) {
      runtimeRef.current.expressGene(name, level)
      setState(prev => ({
        ...prev,
        organism: runtimeRef.current?.getState() || null,
      }))
    }
  }, [])

  const getGeneExpression = useCallback((): Map<string, number> => {
    return runtimeRef.current?.getGeneExpression() || new Map()
  }, [])

  // -------------------------------------------------------------------------
  // Publication
  // -------------------------------------------------------------------------

  const generatePublication = useCallback((): string => {
    if (!runtimeRef.current) {
      return 'Organism not initialized'
    }
    return runtimeRef.current.generatePublication()
  }, [])

  // -------------------------------------------------------------------------
  // Data Access
  // -------------------------------------------------------------------------

  const getExperimentalData = useCallback((): ExperimentalData => {
    return IBM_EXPERIMENTAL_DATA
  }, [])

  const getConstants = useCallback(() => {
    return PHYSICS_CONSTANTS
  }, [])

  // -------------------------------------------------------------------------
  // Return
  // -------------------------------------------------------------------------

  return {
    // State
    ...state,

    // Lifecycle
    awaken,
    evolve,
    evolveUntilConverged,

    // Discovery
    runDiscovery,
    getDiscovery,

    // Validation
    validateOnHardware,
    connectToIBM,

    // Gene control
    expressGene,
    getGeneExpression,

    // Publication
    generatePublication,

    // Data
    getExperimentalData,
    getConstants,
  }
}

export default usePhysicsDiscovery
