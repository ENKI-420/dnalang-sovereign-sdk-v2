/**
 * A3ML Engine - Anticipatory and Adaptive Anti-Money Laundering
 * =============================================================
 *
 * Core detection engine that implements:
 * 1. Transaction graph analysis for suspicious patterns
 * 2. Machine learning of new illicit behavior patterns
 * 3. Anticipatory risk prediction
 * 4. IPML (Illicit Pattern Markup Language) pattern representation
 *
 * DARPA Program: A3ML
 * Organization: Agile Defense Systems LLC
 */

import crypto from 'crypto';
import {
  TransactionVertex,
  TransactionEdge,
  IPMLPattern,
  A3MLAnalysisResult,
  A3MLValidationReport,
  AnticipationResult,
  LayeringResult,
  StructuringResult,
  QBYTE_CONSTANTS,
} from './qbyte-a3ml-spec';

// ═══════════════════════════════════════════════════════════════════════════════
// TRANSACTION GRAPH
// ═══════════════════════════════════════════════════════════════════════════════

export class TransactionGraph {
  private vertices: Map<string, TransactionVertex> = new Map();
  private adjacencyList: Map<string, Set<string>> = new Map();
  private edgeWeights: Map<string, Map<string, number>> = new Map();
  private temporalIndex: Map<number, string[]> = new Map(); // hour -> tx_ids

  /**
   * Add transaction to graph
   */
  addTransaction(tx: TransactionVertex): void {
    this.vertices.set(tx.tx_id, tx);

    // Add edges
    if (!this.adjacencyList.has(tx.sender)) {
      this.adjacencyList.set(tx.sender, new Set());
      this.edgeWeights.set(tx.sender, new Map());
    }
    this.adjacencyList.get(tx.sender)!.add(tx.receiver);

    // Update edge weight
    const senderEdges = this.edgeWeights.get(tx.sender)!;
    const currentWeight = senderEdges.get(tx.receiver) || 0;
    senderEdges.set(tx.receiver, currentWeight + tx.amount);

    // Temporal indexing
    const hour = Math.floor(tx.timestamp / 3600000);
    if (!this.temporalIndex.has(hour)) {
      this.temporalIndex.set(hour, []);
    }
    this.temporalIndex.get(hour)!.push(tx.tx_id);
  }

  /**
   * Get all neighbors of an address
   */
  getNeighbors(address: string): string[] {
    const outgoing = Array.from(this.adjacencyList.get(address) || []);
    const incoming: string[] = [];

    for (const [sender, receivers] of this.adjacencyList) {
      if (receivers.has(address)) {
        incoming.push(sender);
      }
    }

    return [...new Set([...outgoing, ...incoming])];
  }

  /**
   * Calculate PageRank-style centrality
   */
  calculateCentrality(address: string, damping: number = 0.85, iterations: number = 20): number {
    const addresses = new Set<string>();

    for (const [sender, receivers] of this.adjacencyList) {
      addresses.add(sender);
      for (const receiver of receivers) {
        addresses.add(receiver);
      }
    }

    const n = addresses.size;
    if (n === 0) return 0;

    const addressArray = Array.from(addresses);
    const ranks = new Map<string, number>();

    // Initialize
    for (const addr of addressArray) {
      ranks.set(addr, 1 / n);
    }

    // Iterate
    for (let i = 0; i < iterations; i++) {
      const newRanks = new Map<string, number>();

      for (const addr of addressArray) {
        let incomingRank = 0;

        for (const [sender, receivers] of this.adjacencyList) {
          if (receivers.has(addr)) {
            const outDegree = receivers.size;
            incomingRank += (ranks.get(sender) || 0) / outDegree;
          }
        }

        newRanks.set(addr, (1 - damping) / n + damping * incomingRank);
      }

      for (const [addr, rank] of newRanks) {
        ranks.set(addr, rank);
      }
    }

    return ranks.get(address) || 0;
  }

  /**
   * Detect layering (money moving through multiple intermediaries)
   */
  detectLayering(startAddress: string, depth: number = 6): LayeringResult {
    const visited = new Set<string>();
    const paths: string[][] = [];

    const dfs = (current: string, path: string[], currentDepth: number): void => {
      if (currentDepth > depth) return;
      if (visited.has(current) && path.length > 2) {
        // Found a cycle or revisit - potential layering
        paths.push([...path, current]);
        return;
      }

      visited.add(current);
      path.push(current);

      const neighbors = this.adjacencyList.get(current);
      if (neighbors) {
        for (const neighbor of neighbors) {
          dfs(neighbor, [...path], currentDepth + 1);
        }
      }
    };

    dfs(startAddress, [], 0);

    // Analyze paths for layering characteristics
    const suspiciousChains = paths.filter(p => p.length >= 4);
    const intermediaries = new Set<string>();

    for (const chain of suspiciousChains) {
      for (let i = 1; i < chain.length - 1; i++) {
        intermediaries.add(chain[i]);
      }
    }

    // Calculate total value through chains
    let totalValue = 0;
    for (const chain of suspiciousChains) {
      for (let i = 0; i < chain.length - 1; i++) {
        const weight = this.edgeWeights.get(chain[i])?.get(chain[i + 1]) || 0;
        totalValue += weight;
      }
    }

    const detected = suspiciousChains.length > 0;
    const confidence = Math.min(0.95, suspiciousChains.length * 0.15 + intermediaries.size * 0.1);

    return {
      detected,
      layers: Math.max(...suspiciousChains.map(c => c.length), 0),
      intermediaries: Array.from(intermediaries),
      total_value: totalValue,
      confidence,
    };
  }

  /**
   * Detect structuring (breaking up transactions to avoid thresholds)
   */
  detectStructuring(address: string, windowHours: number = 24, threshold: number = 10000): StructuringResult {
    const now = Date.now();
    const windowStart = now - windowHours * 3600000;

    // Get transactions in window
    const txsInWindow: TransactionVertex[] = [];

    for (const [, tx] of this.vertices) {
      if (tx.timestamp >= windowStart && (tx.sender === address || tx.receiver === address)) {
        txsInWindow.push(tx);
      }
    }

    if (txsInWindow.length < 3) {
      return {
        detected: false,
        pattern: 'NONE',
        transactions_involved: 0,
        threshold_avoided: 0,
        confidence: 0,
      };
    }

    // Check for smurfing (multiple small transactions just below threshold)
    const amounts = txsInWindow.map(tx => tx.amount);
    const justBelowThreshold = amounts.filter(a => a >= threshold * 0.7 && a < threshold);

    if (justBelowThreshold.length >= 3) {
      const totalStructured = justBelowThreshold.reduce((a, b) => a + b, 0);
      return {
        detected: true,
        pattern: 'SMURFING',
        transactions_involved: justBelowThreshold.length,
        threshold_avoided: threshold,
        confidence: Math.min(0.95, justBelowThreshold.length * 0.2),
      };
    }

    // Check for splitting (one large transaction split into many small ones)
    const smallTxs = amounts.filter(a => a < threshold * 0.3);
    const totalSmall = smallTxs.reduce((a, b) => a + b, 0);

    if (smallTxs.length >= 5 && totalSmall >= threshold) {
      return {
        detected: true,
        pattern: 'SPLITTING',
        transactions_involved: smallTxs.length,
        threshold_avoided: threshold,
        confidence: Math.min(0.9, smallTxs.length * 0.1),
      };
    }

    // Check for timing patterns
    const timestamps = txsInWindow.map(tx => tx.timestamp).sort();
    const intervals: number[] = [];
    for (let i = 1; i < timestamps.length; i++) {
      intervals.push(timestamps[i] - timestamps[i - 1]);
    }

    // Regular intervals suggest automated structuring
    if (intervals.length >= 3) {
      const avgInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length;
      const variance = intervals.reduce((sum, i) => sum + Math.pow(i - avgInterval, 2), 0) / intervals.length;
      const stdDev = Math.sqrt(variance);

      if (stdDev / avgInterval < 0.2) {
        // Low coefficient of variation - regular timing
        return {
          detected: true,
          pattern: 'TIMING',
          transactions_involved: txsInWindow.length,
          threshold_avoided: threshold,
          confidence: Math.min(0.85, 1 - stdDev / avgInterval),
        };
      }
    }

    return {
      detected: false,
      pattern: 'NONE',
      transactions_involved: 0,
      threshold_avoided: 0,
      confidence: 0,
    };
  }

  /**
   * Find clusters of connected addresses
   */
  findClusters(): string[][] {
    const visited = new Set<string>();
    const clusters: string[][] = [];

    const bfs = (start: string): string[] => {
      const cluster: string[] = [];
      const queue = [start];

      while (queue.length > 0) {
        const current = queue.shift()!;
        if (visited.has(current)) continue;

        visited.add(current);
        cluster.push(current);

        const neighbors = this.getNeighbors(current);
        for (const neighbor of neighbors) {
          if (!visited.has(neighbor)) {
            queue.push(neighbor);
          }
        }
      }

      return cluster;
    };

    // Get all addresses
    const allAddresses = new Set<string>();
    for (const [sender, receivers] of this.adjacencyList) {
      allAddresses.add(sender);
      for (const receiver of receivers) {
        allAddresses.add(receiver);
      }
    }

    // Find clusters
    for (const address of allAddresses) {
      if (!visited.has(address)) {
        const cluster = bfs(address);
        if (cluster.length > 0) {
          clusters.push(cluster);
        }
      }
    }

    return clusters;
  }

  /**
   * Get transaction velocity (rate of money movement)
   */
  getVelocity(address: string, windowHours: number = 24): number {
    const now = Date.now();
    const windowStart = now - windowHours * 3600000;

    let totalVolume = 0;
    let txCount = 0;

    for (const [, tx] of this.vertices) {
      if (tx.timestamp >= windowStart && (tx.sender === address || tx.receiver === address)) {
        totalVolume += tx.amount;
        txCount++;
      }
    }

    // Volume per hour
    return totalVolume / windowHours;
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// IPML PATTERN DATABASE
// ═══════════════════════════════════════════════════════════════════════════════

export class IPMLPatternDatabase {
  private patterns: Map<string, IPMLPattern> = new Map();

  constructor() {
    // Load default patterns
    this.loadDefaultPatterns();
  }

  private loadDefaultPatterns(): void {
    const defaultPatterns: IPMLPattern[] = [
      {
        pattern_id: 'IPML-001',
        version: '1.0',
        created: Date.now(),
        updated: Date.now(),
        name: 'Rapid Layering',
        description: 'Funds moving through 4+ intermediaries within 24 hours',
        severity: 'HIGH',
        confidence: 0.85,
        dna_expression: `
          GENE RapidLayering {
            expression: 0.9
            trigger: "transaction_chain_detected"
            condition: "chain.length >= 4 AND chain.duration_hours <= 24"
            action: "flag_as_layering"
          }
        `,
        graph_signature: {
          min_vertices: 4,
          max_vertices: 20,
          edge_pattern: 'A->B->C->D(->...)',
          temporal_constraints: 'all_edges_within_24h',
          value_constraints: 'value_preserved_within_10%',
        },
        detection: {
          min_confidence: 0.75,
          lookback_window: 86400,
          anticipation_horizon: 86400,
        },
        analyst_notes: 'Classic layering pattern. Often associated with money laundering.',
      },
      {
        pattern_id: 'IPML-002',
        version: '1.0',
        created: Date.now(),
        updated: Date.now(),
        name: 'Structuring Below Threshold',
        description: 'Multiple transactions just below reporting threshold',
        severity: 'MEDIUM',
        confidence: 0.8,
        dna_expression: `
          GENE Structuring {
            expression: 0.85
            trigger: "multiple_transactions_same_sender"
            condition: "count >= 3 AND all_amounts_between(0.7*threshold, threshold)"
            action: "flag_as_structuring"
          }
        `,
        graph_signature: {
          min_vertices: 2,
          max_vertices: 10,
          edge_pattern: 'A->B (repeated)',
          temporal_constraints: 'within_24h',
          value_constraints: '0.7*threshold <= amount < threshold',
        },
        detection: {
          min_confidence: 0.7,
          lookback_window: 86400,
          anticipation_horizon: 172800,
        },
        analyst_notes: 'Smurfing pattern. Breaking up transactions to avoid CTRs.',
      },
      {
        pattern_id: 'IPML-003',
        version: '1.0',
        created: Date.now(),
        updated: Date.now(),
        name: 'Round-Trip Transaction',
        description: 'Funds returning to original sender through intermediaries',
        severity: 'HIGH',
        confidence: 0.9,
        dna_expression: `
          GENE RoundTrip {
            expression: 0.95
            trigger: "cycle_detected"
            condition: "start_address == end_address AND intermediaries >= 2"
            action: "flag_as_round_trip"
          }
        `,
        graph_signature: {
          min_vertices: 3,
          max_vertices: 10,
          edge_pattern: 'A->B->...->A',
          temporal_constraints: 'within_7d',
          value_constraints: 'return_value >= 0.8*sent_value',
        },
        detection: {
          min_confidence: 0.8,
          lookback_window: 604800,
          anticipation_horizon: 604800,
        },
        analyst_notes: 'Often used for trade-based money laundering or to obscure source.',
      },
      {
        pattern_id: 'IPML-004',
        version: '1.0',
        created: Date.now(),
        updated: Date.now(),
        name: 'Burst Activity',
        description: 'Sudden spike in transaction volume from dormant account',
        severity: 'MEDIUM',
        confidence: 0.75,
        dna_expression: `
          GENE BurstActivity {
            expression: 0.8
            trigger: "volume_spike_detected"
            condition: "current_velocity > 10 * historical_avg_velocity"
            action: "flag_as_burst"
          }
        `,
        graph_signature: {
          min_vertices: 1,
          max_vertices: 50,
          edge_pattern: 'A->many',
          temporal_constraints: 'spike_within_1h_after_dormancy_30d',
          value_constraints: 'volume >= 10x_historical_avg',
        },
        detection: {
          min_confidence: 0.65,
          lookback_window: 2592000,
          anticipation_horizon: 86400,
        },
        analyst_notes: 'Dormant accounts suddenly becoming active may indicate account takeover or criminal use.',
      },
      {
        pattern_id: 'IPML-005',
        version: '1.0',
        created: Date.now(),
        updated: Date.now(),
        name: 'Fan-Out Distribution',
        description: 'Single source distributing to many destinations',
        severity: 'MEDIUM',
        confidence: 0.7,
        dna_expression: `
          GENE FanOut {
            expression: 0.75
            trigger: "high_out_degree_detected"
            condition: "unique_receivers >= 10 AND time_window <= 24h"
            action: "flag_as_fan_out"
          }
        `,
        graph_signature: {
          min_vertices: 10,
          max_vertices: 100,
          edge_pattern: 'A->B, A->C, A->D, ...',
          temporal_constraints: 'all_within_24h',
          value_constraints: 'similar_amounts_within_20%',
        },
        detection: {
          min_confidence: 0.6,
          lookback_window: 86400,
          anticipation_horizon: 86400,
        },
        analyst_notes: 'Could be legitimate payroll or suspicious distribution of illicit funds.',
      },
    ];

    for (const pattern of defaultPatterns) {
      this.patterns.set(pattern.pattern_id, pattern);
    }
  }

  getPattern(id: string): IPMLPattern | undefined {
    return this.patterns.get(id);
  }

  getAllPatterns(): IPMLPattern[] {
    return Array.from(this.patterns.values());
  }

  addPattern(pattern: IPMLPattern): void {
    this.patterns.set(pattern.pattern_id, pattern);
  }

  /**
   * Export patterns in various formats
   */
  export(format: 'IPML' | 'JSON' | 'DNA'): string {
    const patterns = this.getAllPatterns();

    switch (format) {
      case 'JSON':
        return JSON.stringify(patterns, null, 2);

      case 'DNA':
        return patterns.map(p => p.dna_expression).join('\n\n');

      case 'IPML':
      default:
        return patterns.map(p => `
<!-- IPML Pattern: ${p.pattern_id} -->
<pattern id="${p.pattern_id}" version="${p.version}" severity="${p.severity}">
  <name>${p.name}</name>
  <description>${p.description}</description>
  <confidence>${p.confidence}</confidence>
  <graph-signature>
    <vertices min="${p.graph_signature.min_vertices}" max="${p.graph_signature.max_vertices}"/>
    <edge-pattern>${p.graph_signature.edge_pattern}</edge-pattern>
    <temporal>${p.graph_signature.temporal_constraints}</temporal>
    <value>${p.graph_signature.value_constraints}</value>
  </graph-signature>
  <detection>
    <min-confidence>${p.detection.min_confidence}</min-confidence>
    <lookback>${p.detection.lookback_window}s</lookback>
    <anticipation>${p.detection.anticipation_horizon}s</anticipation>
  </detection>
  <analyst-notes><![CDATA[${p.analyst_notes}]]></analyst-notes>
</pattern>
        `).join('\n');
    }
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// A3ML ENGINE
// ═══════════════════════════════════════════════════════════════════════════════

export class A3MLEngine {
  private graph: TransactionGraph;
  private patternDb: IPMLPatternDatabase;

  constructor() {
    this.graph = new TransactionGraph();
    this.patternDb = new IPMLPatternDatabase();
  }

  /**
   * Analyze a single transaction
   */
  async analyzeTransaction(tx: TransactionVertex): Promise<A3MLAnalysisResult> {
    // Add to graph
    this.graph.addTransaction(tx);

    // Calculate risk components
    const senderCentrality = this.graph.calculateCentrality(tx.sender);
    const receiverCentrality = this.graph.calculateCentrality(tx.receiver);
    const layering = this.graph.detectLayering(tx.sender);
    const structuring = this.graph.detectStructuring(tx.sender);
    const velocity = this.graph.getVelocity(tx.sender);

    // Match against patterns
    const patternMatches: Array<{
      pattern: IPMLPattern;
      confidence: number;
      evidence: string[];
    }> = [];

    for (const pattern of this.patternDb.getAllPatterns()) {
      const matchResult = this.matchPattern(tx, pattern, layering, structuring, velocity);
      if (matchResult.matched) {
        patternMatches.push({
          pattern,
          confidence: matchResult.confidence,
          evidence: matchResult.evidence,
        });
      }
    }

    // Calculate overall risk score
    let riskScore = 0;

    // Base coherence risk (low coherence = higher risk)
    const coherenceRisk = 1 - (tx.coherence.lambda * tx.coherence.phi) / (tx.coherence.gamma + 0.1);
    riskScore += Math.max(0, Math.min(0.3, coherenceRisk * 0.3));

    // Graph position risk
    const centralityRisk = Math.max(senderCentrality, receiverCentrality) * 0.2;
    riskScore += centralityRisk;

    // Pattern match risk
    for (const match of patternMatches) {
      const severityWeight = {
        LOW: 0.1,
        MEDIUM: 0.2,
        HIGH: 0.3,
        CRITICAL: 0.4,
      }[match.pattern.severity];
      riskScore += match.confidence * severityWeight;
    }

    // Velocity risk
    if (velocity > 10000) {
      riskScore += Math.min(0.2, velocity / 100000);
    }

    // Layering risk
    if (layering.detected) {
      riskScore += layering.confidence * 0.25;
    }

    // Structuring risk
    if (structuring.detected) {
      riskScore += structuring.confidence * 0.2;
    }

    // Cap at 1.0
    riskScore = Math.min(1, riskScore);

    // Determine recommendation
    let recommendation: 'APPROVE' | 'FLAG' | 'HOLD' | 'REJECT';
    if (riskScore < 0.3) {
      recommendation = 'APPROVE';
    } else if (riskScore < 0.65) {
      recommendation = 'FLAG';
    } else if (riskScore < 0.85) {
      recommendation = 'HOLD';
    } else {
      recommendation = 'REJECT';
    }

    // Generate explanation
    const explanation = this.generateExplanation(
      tx,
      riskScore,
      patternMatches,
      layering,
      structuring,
      velocity
    );

    return {
      tx_id: tx.tx_id,
      risk_score: riskScore,
      confidence: Math.min(...patternMatches.map(m => m.confidence), 0.9),
      patterns_matched: patternMatches,
      graph_context: {
        sender_centrality: senderCentrality,
        receiver_centrality: receiverCentrality,
        path_risk: layering.detected ? layering.confidence : 0,
      },
      recommendation,
      explanation,
    };
  }

  /**
   * Match transaction against pattern
   */
  private matchPattern(
    tx: TransactionVertex,
    pattern: IPMLPattern,
    layering: LayeringResult,
    structuring: StructuringResult,
    velocity: number
  ): { matched: boolean; confidence: number; evidence: string[] } {
    const evidence: string[] = [];
    let confidence = 0;

    switch (pattern.pattern_id) {
      case 'IPML-001': // Rapid Layering
        if (layering.detected && layering.layers >= 4) {
          evidence.push(`${layering.layers} layers detected`);
          evidence.push(`${layering.intermediaries.length} intermediaries`);
          confidence = layering.confidence;
        }
        break;

      case 'IPML-002': // Structuring
        if (structuring.detected && structuring.pattern === 'SMURFING') {
          evidence.push(`${structuring.transactions_involved} transactions below threshold`);
          confidence = structuring.confidence;
        }
        break;

      case 'IPML-003': // Round-Trip
        // Would need more context to detect round-trips
        break;

      case 'IPML-004': // Burst Activity
        if (velocity > 10000) {
          evidence.push(`High velocity: ${velocity.toFixed(2)} per hour`);
          confidence = Math.min(0.9, velocity / 50000);
        }
        break;

      case 'IPML-005': // Fan-Out
        const neighbors = this.graph.getNeighbors(tx.sender);
        if (neighbors.length >= 10) {
          evidence.push(`${neighbors.length} unique counterparties`);
          confidence = Math.min(0.85, neighbors.length / 20);
        }
        break;
    }

    return {
      matched: confidence >= pattern.detection.min_confidence,
      confidence,
      evidence,
    };
  }

  /**
   * Generate human-readable explanation
   */
  private generateExplanation(
    tx: TransactionVertex,
    riskScore: number,
    patterns: Array<{ pattern: IPMLPattern; confidence: number; evidence: string[] }>,
    layering: LayeringResult,
    structuring: StructuringResult,
    velocity: number
  ): string {
    const lines: string[] = [];

    lines.push(`Transaction ${tx.tx_id.slice(0, 8)}... analyzed.`);
    lines.push(`Overall Risk Score: ${(riskScore * 100).toFixed(1)}%`);
    lines.push('');

    if (patterns.length > 0) {
      lines.push('Pattern Matches:');
      for (const match of patterns) {
        lines.push(`  - ${match.pattern.name} (${(match.confidence * 100).toFixed(0)}% confidence)`);
        for (const e of match.evidence) {
          lines.push(`      Evidence: ${e}`);
        }
      }
      lines.push('');
    }

    if (layering.detected) {
      lines.push(`Layering Detected: ${layering.layers} layers, ${layering.intermediaries.length} intermediaries`);
    }

    if (structuring.detected) {
      lines.push(`Structuring Detected: ${structuring.pattern} pattern with ${structuring.transactions_involved} transactions`);
    }

    if (velocity > 1000) {
      lines.push(`High Velocity: ${velocity.toFixed(2)} qBYTE/hour`);
    }

    lines.push('');
    lines.push(`Coherence: Λ=${tx.coherence.lambda.toFixed(3)}, Φ=${tx.coherence.phi.toFixed(3)}, Γ=${tx.coherence.gamma.toFixed(3)}`);

    return lines.join('\n');
  }

  /**
   * Anticipate future risk
   */
  async anticipateRisk(address: string, horizonHours: number = 24): Promise<AnticipationResult> {
    const velocity = this.graph.getVelocity(address, 24);
    const neighbors = this.graph.getNeighbors(address);
    const layering = this.graph.detectLayering(address);
    const structuring = this.graph.detectStructuring(address);

    // Predict based on current patterns
    const warnings: Array<{ type: string; probability: number; description: string }> = [];

    if (velocity > 5000) {
      warnings.push({
        type: 'HIGH_VELOCITY_CONTINUATION',
        probability: 0.7,
        description: 'Current high transaction rate likely to continue',
      });
    }

    if (layering.detected) {
      warnings.push({
        type: 'LAYERING_PROGRESSION',
        probability: layering.confidence,
        description: `Funds may continue through ${layering.intermediaries.length}+ additional intermediaries`,
      });
    }

    if (structuring.detected) {
      warnings.push({
        type: 'STRUCTURING_CONTINUATION',
        probability: structuring.confidence,
        description: 'Structuring pattern likely to continue to avoid thresholds',
      });
    }

    // Predict number of transactions
    const predictedTransactions = Math.ceil(velocity / 1000 * horizonHours);

    // Calculate predicted risk
    let predictedRisk = 0;
    for (const warning of warnings) {
      predictedRisk += warning.probability * 0.2;
    }
    predictedRisk = Math.min(1, predictedRisk);

    return {
      address,
      horizon: horizonHours * 3600,
      predicted_transactions: predictedTransactions,
      predicted_risk_score: predictedRisk,
      warnings,
      confidence: Math.max(...warnings.map(w => w.probability), 0.5),
    };
  }

  /**
   * Learn new pattern from suspicious transactions
   */
  async learnPattern(transactions: TransactionVertex[]): Promise<IPMLPattern | null> {
    if (transactions.length < 5) {
      return null; // Need minimum transactions to learn pattern
    }

    // Extract features
    const amounts = transactions.map(tx => tx.amount);
    const avgAmount = amounts.reduce((a, b) => a + b, 0) / amounts.length;

    const timestamps = transactions.map(tx => tx.timestamp).sort();
    const intervals: number[] = [];
    for (let i = 1; i < timestamps.length; i++) {
      intervals.push(timestamps[i] - timestamps[i - 1]);
    }
    const avgInterval = intervals.length > 0
      ? intervals.reduce((a, b) => a + b, 0) / intervals.length
      : 0;

    const senders = new Set(transactions.map(tx => tx.sender));
    const receivers = new Set(transactions.map(tx => tx.receiver));

    // Determine pattern type
    let patternType = 'UNKNOWN';
    if (senders.size === 1 && receivers.size >= 5) {
      patternType = 'FAN_OUT';
    } else if (senders.size >= 5 && receivers.size === 1) {
      patternType = 'FAN_IN';
    } else if (avgInterval < 60000 && transactions.length >= 10) {
      patternType = 'RAPID_BURST';
    }

    // Create new pattern
    const pattern: IPMLPattern = {
      pattern_id: `IPML-LEARNED-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
      version: '1.0',
      created: Date.now(),
      updated: Date.now(),
      name: `Learned ${patternType} Pattern`,
      description: `Automatically learned pattern from ${transactions.length} suspicious transactions`,
      severity: 'MEDIUM',
      confidence: 0.6,
      dna_expression: `
        GENE Learned_${patternType} {
          expression: 0.7
          trigger: "pattern_match"
          condition: "avg_amount ~= ${avgAmount.toFixed(2)} AND avg_interval ~= ${avgInterval.toFixed(0)}ms"
          action: "flag_for_review"
        }
      `,
      graph_signature: {
        min_vertices: Math.min(senders.size, receivers.size),
        max_vertices: senders.size + receivers.size,
        edge_pattern: patternType === 'FAN_OUT' ? '1->many' : patternType === 'FAN_IN' ? 'many->1' : 'complex',
        temporal_constraints: `avg_interval_${avgInterval.toFixed(0)}ms`,
        value_constraints: `avg_amount_${avgAmount.toFixed(2)}`,
      },
      detection: {
        min_confidence: 0.5,
        lookback_window: 86400,
        anticipation_horizon: 86400,
      },
      analyst_notes: `Automatically generated pattern. Review recommended.`,
    };

    // Add to database
    this.patternDb.addPattern(pattern);

    return pattern;
  }

  /**
   * Export patterns
   */
  exportPatterns(format: 'IPML' | 'JSON' | 'DNA'): string {
    return this.patternDb.export(format);
  }
}

export default A3MLEngine;
