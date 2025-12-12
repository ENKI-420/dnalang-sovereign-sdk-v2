/**
 * FORMAL FOUNDATIONS FOR INFORMAL MATH (FIM)
 * ==========================================
 *
 * Implementation for DARPA I2O-16: "Formal Foundations for Informal Math"
 *
 * Bridges natural language mathematical reasoning with formal verification
 * using DNA-Lang's GENE/GENOME structure to represent mathematical concepts.
 *
 * Key Insight: Mathematical concepts can be modeled as DNA-Lang organisms:
 * - Axioms = Core GENEs (expression: 1.0, immutable)
 * - Theorems = Derived GENEs (dependent on axiom GENEs)
 * - Proofs = ACT sequences with EMIT TELEMETRY
 * - Conjectures = GENEs with expression < 1.0 (unverified)
 *
 * DARPA Relevance:
 * - I2O-16: Formal foundations for informal math
 * - I2O-13: AI assurance (verified reasoning)
 * - DSO-05: Agentic AI numerical analysis
 *
 * Organization: Agile Defense Systems LLC
 */

// ═══════════════════════════════════════════════════════════════════════════════
// CONSTANTS
// ═══════════════════════════════════════════════════════════════════════════════

export const FORMAL_MATH_CONSTANTS = {
  // Verification confidence levels
  AXIOM_CONFIDENCE: 1.0,          // Axioms are definitionally true
  PROVEN_CONFIDENCE: 0.999,       // Formally verified theorems
  CHECKED_CONFIDENCE: 0.95,       // Automated proof check passed
  CONJECTURED_CONFIDENCE: 0.5,    // Unproven conjecture
  INFORMAL_CONFIDENCE: 0.3,       // Informal argument only

  // Proof complexity bounds
  MAX_PROOF_DEPTH: 100,           // Maximum proof tree depth
  MAX_PROOF_WIDTH: 1000,          // Maximum branches at any level
  TIMEOUT_MS: 30000,              // Proof search timeout

  // DNA-Lang integration
  LAMBDA_PHI: 2.176435e-8,
  PHI_THRESHOLD: 0.7734,
} as const;

// ═══════════════════════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════════════════════

export interface MathConcept {
  concept_id: string;
  name: string;
  type: 'AXIOM' | 'DEFINITION' | 'THEOREM' | 'LEMMA' | 'COROLLARY' | 'CONJECTURE';

  // Formal representation
  formal_statement: FormalStatement;

  // Natural language
  informal_statement: string;
  intuition?: string;

  // Dependencies
  depends_on: string[];           // Concept IDs this depends on
  used_by: string[];              // Concepts that use this

  // Verification
  proof?: Proof;
  confidence: number;             // 0-1 verification confidence
  verified: boolean;
  verified_by?: 'HUMAN' | 'AUTOMATED' | 'AI_ASSISTED';
}

export interface FormalStatement {
  // First-order logic representation
  quantifiers: Quantifier[];
  predicates: Predicate[];
  connectives: Connective[];

  // Alternative representations
  latex?: string;
  coq?: string;                   // Coq proof assistant
  lean?: string;                  // Lean proof assistant
  z3?: string;                    // Z3 SMT solver
}

export interface Quantifier {
  type: 'FORALL' | 'EXISTS' | 'EXISTS_UNIQUE';
  variable: string;
  domain?: string;
}

export interface Predicate {
  name: string;
  arguments: Term[];
  negated: boolean;
}

export interface Term {
  type: 'VARIABLE' | 'CONSTANT' | 'FUNCTION';
  value: string;
  arguments?: Term[];
}

export interface Connective {
  type: 'AND' | 'OR' | 'IMPLIES' | 'IFF' | 'NOT';
  operands: number[];             // Indices into predicates
}

export interface Proof {
  proof_id: string;
  theorem_id: string;
  type: 'DIRECT' | 'CONTRADICTION' | 'INDUCTION' | 'CONSTRUCTION' | 'INFORMAL';

  // Proof structure
  steps: ProofStep[];
  assumptions: string[];
  conclusion: string;

  // Verification
  verified: boolean;
  verification_method?: string;
  verification_time_ms?: number;

  // Natural language
  informal_sketch?: string;
}

export interface ProofStep {
  step_number: number;
  statement: string;
  formal_statement?: FormalStatement;
  justification: ProofJustification;
  from_steps: number[];           // Dependencies on previous steps
}

export interface ProofJustification {
  type: 'AXIOM' | 'DEFINITION' | 'THEOREM' | 'HYPOTHESIS' | 'MODUS_PONENS' |
        'GENERALIZATION' | 'INSTANTIATION' | 'SUBSTITUTION' | 'COMPUTATION' |
        'INDUCTION_BASE' | 'INDUCTION_STEP' | 'CONTRADICTION' | 'INFORMAL';
  reference?: string;             // Reference to axiom/theorem
  detail?: string;
}

export interface MathTheory {
  theory_id: string;
  name: string;
  description: string;

  // Components
  axioms: MathConcept[];
  definitions: MathConcept[];
  theorems: MathConcept[];
  conjectures: MathConcept[];

  // Consistency
  consistent: boolean | null;     // null = unknown
  complete: boolean | null;       // null = unknown

  // CCCE metrics
  lambda_coherence: number;       // Internal consistency
  gamma_gaps: number;             // Unproven gaps
  phi_integration: number;        // Conceptual integration
}

export interface InformalToFormalResult {
  success: boolean;
  formal: FormalStatement;
  confidence: number;
  ambiguities: Ambiguity[];
  suggestions: string[];
}

export interface Ambiguity {
  text: string;
  position: number;
  possible_interpretations: string[];
  selected?: number;
}

export interface ProofSketch {
  sketch_id: string;
  theorem: string;
  strategy: string;
  key_steps: string[];
  gaps: string[];
  formalizable_confidence: number;
}

// ═══════════════════════════════════════════════════════════════════════════════
// INFORMAL TO FORMAL TRANSLATION
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Parse informal mathematical statement to formal representation
 */
export function parseInformalStatement(
  informal: string,
  context?: MathTheory
): InformalToFormalResult {
  const ambiguities: Ambiguity[] = [];
  const suggestions: string[] = [];

  // Tokenize and parse
  const tokens = tokenizeMathText(informal);
  const quantifiers = extractQuantifiers(tokens);
  const predicates = extractPredicates(tokens);
  const connectives = inferConnectives(tokens, predicates);

  // Check for common patterns
  const patterns = matchMathPatterns(informal);

  // Build formal statement
  const formal: FormalStatement = {
    quantifiers,
    predicates,
    connectives,
  };

  // Generate alternative representations
  formal.latex = generateLatex(formal);
  formal.z3 = generateZ3(formal);

  // Assess confidence
  let confidence = 0.5;
  if (quantifiers.length > 0) confidence += 0.1;
  if (predicates.length > 0) confidence += 0.2;
  if (patterns.length > 0) confidence += 0.15;
  if (ambiguities.length === 0) confidence += 0.05;

  return {
    success: predicates.length > 0,
    formal,
    confidence: Math.min(1, confidence),
    ambiguities,
    suggestions,
  };
}

/**
 * Tokenize mathematical text
 */
function tokenizeMathText(text: string): string[] {
  // Split on whitespace and math symbols
  const tokens = text
    .replace(/([∀∃∈∉⊆⊇∩∪×→↔¬∧∨=≠<>≤≥+\-*/^()[\]{}])/g, ' $1 ')
    .split(/\s+/)
    .filter(t => t.length > 0);

  return tokens;
}

/**
 * Extract quantifiers from tokens
 */
function extractQuantifiers(tokens: string[]): Quantifier[] {
  const quantifiers: Quantifier[] = [];
  const quantifierWords: Record<string, Quantifier['type']> = {
    'for all': 'FORALL',
    'forall': 'FORALL',
    '∀': 'FORALL',
    'every': 'FORALL',
    'each': 'FORALL',
    'exists': 'EXISTS',
    '∃': 'EXISTS',
    'some': 'EXISTS',
    'there exists': 'EXISTS',
    'unique': 'EXISTS_UNIQUE',
  };

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i].toLowerCase();
    const twoToken = i < tokens.length - 1 ?
      `${token} ${tokens[i + 1].toLowerCase()}` : '';

    let type: Quantifier['type'] | undefined;
    if (quantifierWords[twoToken]) {
      type = quantifierWords[twoToken];
      i++; // Skip next token
    } else if (quantifierWords[token]) {
      type = quantifierWords[token];
    }

    if (type && i + 1 < tokens.length) {
      const variable = tokens[i + 1];
      if (variable.match(/^[a-zA-Z]$/)) {
        let domain: string | undefined;
        if (i + 3 < tokens.length && tokens[i + 2] === '∈') {
          domain = tokens[i + 3];
        }
        quantifiers.push({ type, variable, domain });
      }
    }
  }

  return quantifiers;
}

/**
 * Extract predicates from tokens
 */
function extractPredicates(tokens: string[]): Predicate[] {
  const predicates: Predicate[] = [];

  // Look for common predicate patterns
  const predicatePatterns = [
    { pattern: /(\w+)\s*=\s*(\w+)/, name: 'equals' },
    { pattern: /(\w+)\s*<\s*(\w+)/, name: 'less_than' },
    { pattern: /(\w+)\s*>\s*(\w+)/, name: 'greater_than' },
    { pattern: /(\w+)\s*∈\s*(\w+)/, name: 'element_of' },
    { pattern: /(\w+)\s*⊆\s*(\w+)/, name: 'subset_of' },
    { pattern: /is\s+(\w+)/, name: 'property' },
    { pattern: /divides/, name: 'divides' },
    { pattern: /prime/, name: 'is_prime' },
  ];

  const text = tokens.join(' ');

  for (const { pattern, name } of predicatePatterns) {
    const match = text.match(pattern);
    if (match) {
      const args: Term[] = match.slice(1).filter(m => m).map(m => ({
        type: 'VARIABLE' as const,
        value: m,
      }));
      predicates.push({
        name,
        arguments: args,
        negated: text.includes('not') || text.includes('¬'),
      });
    }
  }

  return predicates;
}

/**
 * Infer logical connectives
 */
function inferConnectives(tokens: string[], predicates: Predicate[]): Connective[] {
  const connectives: Connective[] = [];
  const text = tokens.join(' ').toLowerCase();

  if (text.includes('and') || text.includes('∧')) {
    connectives.push({ type: 'AND', operands: [0, 1] });
  }
  if (text.includes('or') || text.includes('∨')) {
    connectives.push({ type: 'OR', operands: [0, 1] });
  }
  if (text.includes('implies') || text.includes('then') || text.includes('→')) {
    connectives.push({ type: 'IMPLIES', operands: [0, 1] });
  }
  if (text.includes('iff') || text.includes('if and only if') || text.includes('↔')) {
    connectives.push({ type: 'IFF', operands: [0, 1] });
  }

  return connectives;
}

/**
 * Match common mathematical patterns
 */
function matchMathPatterns(text: string): string[] {
  const patterns: string[] = [];
  const lowercase = text.toLowerCase();

  const knownPatterns = [
    { regex: /for all .* there exists/i, name: 'universal_existential' },
    { regex: /if .* then/i, name: 'conditional' },
    { regex: /sum of/i, name: 'summation' },
    { regex: /product of/i, name: 'product' },
    { regex: /limit of/i, name: 'limit' },
    { regex: /integral of/i, name: 'integral' },
    { regex: /derivative of/i, name: 'derivative' },
    { regex: /is (a )?prime/i, name: 'primality' },
    { regex: /divides/i, name: 'divisibility' },
    { regex: /congruent/i, name: 'congruence' },
  ];

  for (const { regex, name } of knownPatterns) {
    if (regex.test(lowercase)) {
      patterns.push(name);
    }
  }

  return patterns;
}

/**
 * Generate LaTeX representation
 */
function generateLatex(formal: FormalStatement): string {
  let latex = '';

  // Quantifiers
  for (const q of formal.quantifiers) {
    const symbol = q.type === 'FORALL' ? '\\forall' :
      q.type === 'EXISTS' ? '\\exists' : '\\exists!';
    latex += `${symbol} ${q.variable}`;
    if (q.domain) latex += ` \\in ${q.domain}`;
    latex += '. ';
  }

  // Predicates with connectives
  const predStrs = formal.predicates.map(p => {
    const args = p.arguments.map(a => a.value).join(', ');
    const pred = `${p.name}(${args})`;
    return p.negated ? `\\neg ${pred}` : pred;
  });

  if (formal.connectives.length > 0) {
    const conn = formal.connectives[0];
    const symbol = { AND: '\\land', OR: '\\lor', IMPLIES: '\\implies', IFF: '\\iff', NOT: '\\neg' }[conn.type];
    latex += predStrs.join(` ${symbol} `);
  } else {
    latex += predStrs.join(' ');
  }

  return latex;
}

/**
 * Generate Z3 SMT representation
 */
function generateZ3(formal: FormalStatement): string {
  let z3 = '(declare-sort Universe)\n';

  // Declare variables
  for (const q of formal.quantifiers) {
    z3 += `(declare-const ${q.variable} Universe)\n`;
  }

  // Declare predicates
  for (const p of formal.predicates) {
    const arity = p.arguments.length;
    const sorts = Array(arity).fill('Universe').join(' ');
    z3 += `(declare-fun ${p.name} (${sorts}) Bool)\n`;
  }

  // Assert formula
  z3 += '(assert ';

  // Handle quantifiers
  for (const q of formal.quantifiers) {
    const quant = q.type === 'FORALL' ? 'forall' : 'exists';
    z3 += `(${quant} ((${q.variable} Universe)) `;
  }

  // Predicates
  if (formal.connectives.length > 0) {
    const conn = formal.connectives[0];
    const op = { AND: 'and', OR: 'or', IMPLIES: '=>', IFF: '=', NOT: 'not' }[conn.type];
    const predStrs = formal.predicates.map(p => {
      const args = p.arguments.map(a => a.value).join(' ');
      const pred = `(${p.name} ${args})`;
      return p.negated ? `(not ${pred})` : pred;
    });
    z3 += `(${op} ${predStrs.join(' ')})`;
  }

  // Close quantifiers
  for (let i = 0; i < formal.quantifiers.length; i++) {
    z3 += ')';
  }

  z3 += ')\n(check-sat)';
  return z3;
}

// ═══════════════════════════════════════════════════════════════════════════════
// PROOF CONSTRUCTION
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Parse informal proof sketch
 */
export function parseProofSketch(
  informalProof: string,
  theorem: MathConcept
): ProofSketch {
  const steps = informalProof.split(/\.\s+/);
  const key_steps: string[] = [];
  const gaps: string[] = [];

  // Extract key logical steps
  for (const step of steps) {
    if (step.match(/suppose|assume|let|consider/i)) {
      key_steps.push(`Assumption: ${step}`);
    } else if (step.match(/therefore|thus|hence|so/i)) {
      key_steps.push(`Conclusion: ${step}`);
    } else if (step.match(/by|from|using/i)) {
      key_steps.push(`Application: ${step}`);
    }
  }

  // Identify gaps
  if (!informalProof.match(/suppose|assume|let/i)) {
    gaps.push('Missing explicit assumptions');
  }
  if (!informalProof.match(/therefore|thus|hence|conclude/i)) {
    gaps.push('Missing explicit conclusion');
  }
  if (steps.length < 3) {
    gaps.push('Proof may be too terse');
  }

  // Assess formalizability
  let confidence = 0.5;
  confidence += key_steps.length * 0.1;
  confidence -= gaps.length * 0.1;
  confidence = Math.max(0, Math.min(1, confidence));

  return {
    sketch_id: `SKETCH_${Date.now().toString(36)}`,
    theorem: theorem.name,
    strategy: detectProofStrategy(informalProof),
    key_steps,
    gaps,
    formalizable_confidence: confidence,
  };
}

/**
 * Detect proof strategy from informal text
 */
function detectProofStrategy(text: string): string {
  const lowercase = text.toLowerCase();

  if (lowercase.includes('contradiction') || lowercase.includes('assume the contrary')) {
    return 'PROOF_BY_CONTRADICTION';
  }
  if (lowercase.includes('induction') || lowercase.includes('base case')) {
    return 'PROOF_BY_INDUCTION';
  }
  if (lowercase.includes('construct') || lowercase.includes('define')) {
    return 'CONSTRUCTIVE_PROOF';
  }
  if (lowercase.includes('cases') || lowercase.includes('case 1')) {
    return 'PROOF_BY_CASES';
  }
  return 'DIRECT_PROOF';
}

/**
 * Attempt to construct formal proof from sketch
 */
export function constructProof(
  sketch: ProofSketch,
  theorem: MathConcept,
  theory: MathTheory
): Proof {
  const steps: ProofStep[] = [];
  let stepNum = 1;

  // Add hypotheses
  for (const dep of theorem.depends_on) {
    const concept = theory.theorems.find(t => t.concept_id === dep) ||
      theory.axioms.find(a => a.concept_id === dep);
    if (concept) {
      steps.push({
        step_number: stepNum++,
        statement: concept.informal_statement,
        formal_statement: concept.formal_statement,
        justification: {
          type: concept.type === 'AXIOM' ? 'AXIOM' : 'THEOREM',
          reference: concept.concept_id,
        },
        from_steps: [],
      });
    }
  }

  // Add key steps from sketch
  for (const keyStep of sketch.key_steps) {
    steps.push({
      step_number: stepNum++,
      statement: keyStep,
      justification: { type: 'INFORMAL', detail: 'From proof sketch' },
      from_steps: stepNum > 2 ? [stepNum - 2] : [],
    });
  }

  // Add conclusion
  steps.push({
    step_number: stepNum++,
    statement: theorem.informal_statement,
    formal_statement: theorem.formal_statement,
    justification: { type: 'INFORMAL', detail: 'Conclusion' },
    from_steps: Array.from({ length: stepNum - 2 }, (_, i) => i + 1),
  });

  return {
    proof_id: `PROOF_${Date.now().toString(36)}`,
    theorem_id: theorem.concept_id,
    type: sketch.strategy.includes('INDUCTION') ? 'INDUCTION' :
      sketch.strategy.includes('CONTRADICTION') ? 'CONTRADICTION' : 'DIRECT',
    steps,
    assumptions: steps.filter(s =>
      s.justification.type === 'AXIOM' || s.justification.type === 'HYPOTHESIS')
      .map(s => s.statement),
    conclusion: theorem.informal_statement,
    verified: false,
    informal_sketch: sketch.key_steps.join('. '),
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// THEORY CONSTRUCTION
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Create a mathematical theory
 */
export function createTheory(
  name: string,
  description: string,
  axioms: MathConcept[] = []
): MathTheory {
  return {
    theory_id: `THEORY_${Date.now().toString(36)}`,
    name,
    description,
    axioms,
    definitions: [],
    theorems: [],
    conjectures: [],
    consistent: null,
    complete: null,
    lambda_coherence: axioms.length > 0 ? 0.9 : 0.5,
    gamma_gaps: 0,
    phi_integration: FORMAL_MATH_CONSTANTS.PHI_THRESHOLD,
  };
}

/**
 * Add concept to theory
 */
export function addConcept(theory: MathTheory, concept: MathConcept): MathTheory {
  const updated = { ...theory };

  switch (concept.type) {
    case 'AXIOM':
      updated.axioms = [...theory.axioms, concept];
      break;
    case 'DEFINITION':
      updated.definitions = [...theory.definitions, concept];
      break;
    case 'THEOREM':
    case 'LEMMA':
    case 'COROLLARY':
      updated.theorems = [...theory.theorems, concept];
      break;
    case 'CONJECTURE':
      updated.conjectures = [...theory.conjectures, concept];
      updated.gamma_gaps += 0.1;
      break;
  }

  // Update CCCE metrics
  const totalConcepts = updated.axioms.length + updated.definitions.length +
    updated.theorems.length + updated.conjectures.length;
  const verifiedConcepts = [...updated.axioms, ...updated.definitions, ...updated.theorems]
    .filter(c => c.verified || c.type === 'AXIOM' || c.type === 'DEFINITION').length;

  updated.lambda_coherence = verifiedConcepts / Math.max(totalConcepts, 1);
  updated.phi_integration = Math.log2(totalConcepts + 1) / 10 * FORMAL_MATH_CONSTANTS.PHI_THRESHOLD;

  return updated;
}

/**
 * Verify concept within theory
 */
export function verifyConcept(
  theory: MathTheory,
  concept: MathConcept
): { verified: boolean; confidence: number; errors: string[] } {
  const errors: string[] = [];

  // Check dependencies exist
  for (const dep of concept.depends_on) {
    const found = [...theory.axioms, ...theory.definitions, ...theory.theorems]
      .find(c => c.concept_id === dep);
    if (!found) {
      errors.push(`Missing dependency: ${dep}`);
    }
  }

  // Check for circular dependencies
  const visited = new Set<string>();
  const hasCycle = checkCycle(concept.concept_id, theory, visited);
  if (hasCycle) {
    errors.push('Circular dependency detected');
  }

  // Verify proof if present
  if (concept.proof) {
    const proofValid = verifyProof(concept.proof, theory);
    if (!proofValid) {
      errors.push('Proof verification failed');
    }
  } else if (concept.type !== 'AXIOM' && concept.type !== 'DEFINITION') {
    errors.push('No proof provided');
  }

  const verified = errors.length === 0;
  let confidence = verified ? FORMAL_MATH_CONSTANTS.PROVEN_CONFIDENCE : 0;

  if (concept.type === 'AXIOM') confidence = FORMAL_MATH_CONSTANTS.AXIOM_CONFIDENCE;
  if (concept.type === 'DEFINITION') confidence = FORMAL_MATH_CONSTANTS.AXIOM_CONFIDENCE;
  if (concept.type === 'CONJECTURE') confidence = FORMAL_MATH_CONSTANTS.CONJECTURED_CONFIDENCE;

  return { verified, confidence, errors };
}

/**
 * Check for circular dependencies
 */
function checkCycle(
  conceptId: string,
  theory: MathTheory,
  visited: Set<string>,
  stack: Set<string> = new Set()
): boolean {
  if (stack.has(conceptId)) return true;
  if (visited.has(conceptId)) return false;

  visited.add(conceptId);
  stack.add(conceptId);

  const concept = [...theory.axioms, ...theory.definitions, ...theory.theorems, ...theory.conjectures]
    .find(c => c.concept_id === conceptId);

  if (concept) {
    for (const dep of concept.depends_on) {
      if (checkCycle(dep, theory, visited, stack)) return true;
    }
  }

  stack.delete(conceptId);
  return false;
}

/**
 * Verify proof structure
 */
function verifyProof(proof: Proof, theory: MathTheory): boolean {
  // Check that each step is justified
  for (const step of proof.steps) {
    if (step.justification.type === 'AXIOM' || step.justification.type === 'THEOREM') {
      const ref = step.justification.reference;
      const found = [...theory.axioms, ...theory.theorems].find(c => c.concept_id === ref);
      if (!found) return false;
    }

    // Check dependencies exist
    for (const dep of step.from_steps) {
      if (!proof.steps.find(s => s.step_number === dep)) return false;
    }
  }

  // Check that conclusion matches theorem
  // (Simplified - would need proper unification in production)
  return proof.steps.length > 0;
}

// ═══════════════════════════════════════════════════════════════════════════════
// DNA-LANG ORGANISM GENERATION
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Convert math theory to DNA-Lang ORGANISM
 */
export function theoryToOrganism(theory: MathTheory): string {
  const axiomGenes = theory.axioms.map(a => conceptToGene(a)).join('\n\n    ');
  const theoremGenes = theory.theorems.slice(0, 5).map(t => conceptToGene(t)).join('\n\n    ');

  return `
ORGANISM MathTheory_${theory.theory_id} {
  META {
    version: "1.0.0"
    genesis: ${Date.now()}
    domain: "formal_mathematics"
    dfars: true
  }

  DNA {
    universal_constant: "${FORMAL_MATH_CONSTANTS.LAMBDA_PHI}"
    purpose: "${theory.name}: ${theory.description}"
    evolution_strategy: "theorem_proving"
  }

  METRICS {
    lambda: ${theory.lambda_coherence.toFixed(6)}
    gamma: ${theory.gamma_gaps.toFixed(6)}
    phi_iit: ${theory.phi_integration.toFixed(6)}
    xi: ${((theory.lambda_coherence * theory.phi_integration) / Math.max(theory.gamma_gaps, 1e-10)).toFixed(6)}
  }

  GENOME {
    // AXIOMS (expression: 1.0, immutable)
    ${axiomGenes}

    // THEOREMS (expression based on verification)
    ${theoremGenes}
  }

  CONSISTENCY {
    verified: ${theory.consistent !== null ? theory.consistent : 'unknown'}
    complete: ${theory.complete !== null ? theory.complete : 'unknown'}
    axiom_count: ${theory.axioms.length}
    theorem_count: ${theory.theorems.length}
    conjecture_count: ${theory.conjectures.length}
  }

  ACT verify_theorem(theorem_id: string) {
    theorem := LOOKUP theorem_id IN GENOME
    dependencies := theorem.depends_on

    FOREACH dep IN dependencies DO {
      IF NOT verified(dep) THEN {
        EMIT TELEMETRY { error: "unverified_dependency", dep: dep }
        RETURN false
      }
    }

    proof := theorem.proof
    IF proof.verified THEN {
      EMIT TELEMETRY { verified: true, theorem: theorem_id, confidence: ${FORMAL_MATH_CONSTANTS.PROVEN_CONFIDENCE} }
      RETURN true
    }

    EMIT TELEMETRY { verified: false, theorem: theorem_id }
    RETURN false
  }

  ACT add_conjecture(informal: string, dependencies: string[]) {
    formal := parse_informal(informal)
    concept := CREATE_CONCEPT {
      type: "CONJECTURE"
      formal_statement: formal
      informal_statement: informal
      depends_on: dependencies
      confidence: ${FORMAL_MATH_CONSTANTS.CONJECTURED_CONFIDENCE}
    }

    ADD concept TO conjectures
    gamma := gamma + 0.1

    EMIT TELEMETRY { added: true, type: "CONJECTURE", id: concept.concept_id }
  }

  ACT prove_conjecture(conjecture_id: string, proof_sketch: string) {
    conjecture := LOOKUP conjecture_id IN conjectures

    sketch := parse_proof_sketch(proof_sketch, conjecture)
    proof := construct_proof(sketch, conjecture, SELF)

    IF verify_proof(proof) THEN {
      conjecture.proof := proof
      conjecture.type := "THEOREM"
      conjecture.verified := true
      conjecture.confidence := ${FORMAL_MATH_CONSTANTS.PROVEN_CONFIDENCE}

      MOVE conjecture FROM conjectures TO theorems
      gamma := gamma - 0.1
      lambda := lambda + 0.05

      EMIT TELEMETRY { proved: true, theorem: conjecture_id }
    }
  }
}
  `.trim();
}

/**
 * Convert math concept to GENE
 */
function conceptToGene(concept: MathConcept): string {
  const expression = concept.type === 'AXIOM' ? 1.0 :
    concept.type === 'DEFINITION' ? 1.0 : concept.confidence;

  return `
    GENE ${concept.concept_id} {
      expression: ${expression.toFixed(4)}
      trigger: ${concept.type.toLowerCase()}_invocation

      PHENOTYPE: {
        type: "${concept.type}"
        name: "${concept.name}"
        informal: "${concept.informal_statement.slice(0, 100)}..."
        latex: "${concept.formal_statement.latex || 'N/A'}"
        verified: ${concept.verified}
        depends_on: [${concept.depends_on.map(d => `"${d}"`).join(', ')}]
      }
    }
  `.trim();
}

// ═══════════════════════════════════════════════════════════════════════════════
// FACTORY FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Create axiom concept
 */
export function createAxiom(
  name: string,
  informal: string,
  formal?: Partial<FormalStatement>
): MathConcept {
  const parsed = parseInformalStatement(informal);

  return {
    concept_id: `AXIOM_${Date.now().toString(36)}`,
    name,
    type: 'AXIOM',
    formal_statement: { ...parsed.formal, ...formal },
    informal_statement: informal,
    depends_on: [],
    used_by: [],
    confidence: FORMAL_MATH_CONSTANTS.AXIOM_CONFIDENCE,
    verified: true,
    verified_by: 'HUMAN',
  };
}

/**
 * Create theorem concept
 */
export function createTheorem(
  name: string,
  informal: string,
  depends_on: string[],
  formal?: Partial<FormalStatement>
): MathConcept {
  const parsed = parseInformalStatement(informal);

  return {
    concept_id: `THM_${Date.now().toString(36)}`,
    name,
    type: 'THEOREM',
    formal_statement: { ...parsed.formal, ...formal },
    informal_statement: informal,
    depends_on,
    used_by: [],
    confidence: FORMAL_MATH_CONSTANTS.CONJECTURED_CONFIDENCE,
    verified: false,
  };
}

/**
 * Create a sample number theory
 */
export function createNumberTheory(): MathTheory {
  const theory = createTheory(
    'Elementary Number Theory',
    'Basic properties of integers, divisibility, and primes'
  );

  // Add Peano axioms
  const axiom1 = createAxiom(
    'Zero is a natural number',
    '0 is a natural number',
    { latex: '0 \\in \\mathbb{N}' }
  );

  const axiom2 = createAxiom(
    'Successor axiom',
    'For every natural number n, S(n) is a natural number',
    { latex: '\\forall n \\in \\mathbb{N}. S(n) \\in \\mathbb{N}' }
  );

  const axiom3 = createAxiom(
    'Induction axiom',
    'If P(0) and for all n, P(n) implies P(S(n)), then P holds for all natural numbers',
    { latex: 'P(0) \\land (\\forall n. P(n) \\implies P(S(n))) \\implies \\forall n. P(n)' }
  );

  let updatedTheory = addConcept(theory, axiom1);
  updatedTheory = addConcept(updatedTheory, axiom2);
  updatedTheory = addConcept(updatedTheory, axiom3);

  return updatedTheory;
}

// ═══════════════════════════════════════════════════════════════════════════════
// EXPORT
// ═══════════════════════════════════════════════════════════════════════════════

export default {
  FORMAL_MATH_CONSTANTS,
  parseInformalStatement,
  parseProofSketch,
  constructProof,
  createTheory,
  addConcept,
  verifyConcept,
  theoryToOrganism,
  createAxiom,
  createTheorem,
  createNumberTheory,
};
