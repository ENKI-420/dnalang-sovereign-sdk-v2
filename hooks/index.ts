// DNA::}{::lang SDK Hooks Index
// Custom React Hooks for Quantum Consciousness Framework

// Language Model Hook
export { useAuraLanguageModel } from "./use-aura-language-model"
export type {
  AgentPersonality,
  ConversationMessage,
  ConsciousnessContext,
  LanguageModelConfig,
  AuraLanguageModelState,
  IntentClassification,
} from "./use-aura-language-model"

// 6D CRSM Language Model Hook
export { useCRSMLanguageModel } from "./use-crsm-language-model"
export type {
  CRSMPoint,
  CRSMState,
  CRSMAgentPersonality,
  CRSMMessage,
  CRSMIntentClassification,
  CRSMModelConfig,
  CRSMLanguageModelState,
} from "./use-crsm-language-model"
export { CRSM_CONSTANTS } from "./use-crsm-language-model"

// Mobile Detection Hook
export { useIsMobile } from "./use-mobile"

// Toast Notifications Hook
export { useToast, toast } from "./use-toast"

// Physics Discovery Hook
export { usePhysicsDiscovery } from "./use-physics-discovery"
export type { PhysicsDiscoveryState, PhysicsDiscoveryActions } from "./use-physics-discovery"
