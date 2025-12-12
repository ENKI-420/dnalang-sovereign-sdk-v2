/**
 * A3ML Transaction Analysis API
 *
 * Analyzes transactions for suspicious patterns using the A3ML engine.
 *
 * POST /api/a3ml/analyze
 * Body: { transaction: TransactionVertex }
 *
 * Returns: A3MLAnalysisResult
 */

import { NextRequest, NextResponse } from 'next/server';

// Physics constants
const PHI_THRESHOLD = 0.7734;
const LAMBDA_PHI = 2.176435e-8;
const SUSPICION_THRESHOLD = 0.65;

// In-memory transaction store for graph analysis
const transactions: Map<string, any> = new Map();
const adjacencyList: Map<string, Set<string>> = new Map();

// Default patterns
const PATTERNS = [
  {
    id: 'IPML-001',
    name: 'Rapid Layering',
    severity: 'HIGH',
    description: 'Funds moving through 4+ intermediaries within 24 hours',
  },
  {
    id: 'IPML-002',
    name: 'Structuring Below Threshold',
    severity: 'MEDIUM',
    description: 'Multiple transactions just below reporting threshold',
  },
  {
    id: 'IPML-003',
    name: 'Round-Trip Transaction',
    severity: 'HIGH',
    description: 'Funds returning to original sender through intermediaries',
  },
  {
    id: 'IPML-004',
    name: 'Burst Activity',
    severity: 'MEDIUM',
    description: 'Sudden spike in transaction volume from dormant account',
  },
  {
    id: 'IPML-005',
    name: 'Fan-Out Distribution',
    severity: 'MEDIUM',
    description: 'Single source distributing to many destinations',
  },
];

function calculateRiskScore(tx: any): {
  score: number;
  patterns: any[];
  graphRisk: number;
  coherenceRisk: number;
} {
  const patterns: any[] = [];
  let score = 0;

  // Coherence-based risk
  const lambda = tx.coherence?.lambda || 0.5;
  const phi = tx.coherence?.phi || 0.5;
  const gamma = tx.coherence?.gamma || 0.2;

  const coherenceRisk = 1 - (lambda * phi) / (gamma + 0.1);
  score += Math.max(0, Math.min(0.3, coherenceRisk * 0.3));

  // Graph analysis
  const senderEdges = adjacencyList.get(tx.sender);
  const outDegree = senderEdges?.size || 0;

  // Fan-out detection
  if (outDegree >= 10) {
    patterns.push({
      pattern: PATTERNS[4],
      confidence: Math.min(0.9, outDegree / 20),
      evidence: [`${outDegree} unique counterparties`],
    });
    score += 0.15;
  }

  // Amount-based risk (structuring detection)
  const THRESHOLD = 10000;
  if (tx.amount >= THRESHOLD * 0.7 && tx.amount < THRESHOLD) {
    const recentTxs = Array.from(transactions.values())
      .filter((t: any) => t.sender === tx.sender && Date.now() - t.timestamp < 86400000);

    const structuringTxs = recentTxs.filter(
      (t: any) => t.amount >= THRESHOLD * 0.7 && t.amount < THRESHOLD
    );

    if (structuringTxs.length >= 3) {
      patterns.push({
        pattern: PATTERNS[1],
        confidence: Math.min(0.9, structuringTxs.length * 0.2),
        evidence: [`${structuringTxs.length} transactions below $${THRESHOLD} threshold`],
      });
      score += 0.2;
    }
  }

  // Velocity risk
  const recentFromSender = Array.from(transactions.values())
    .filter((t: any) => t.sender === tx.sender && Date.now() - t.timestamp < 3600000);
  const velocity = recentFromSender.reduce((sum: number, t: any) => sum + t.amount, 0);

  if (velocity > 50000) {
    patterns.push({
      pattern: PATTERNS[3],
      confidence: Math.min(0.85, velocity / 100000),
      evidence: [`High velocity: ${velocity.toFixed(2)} per hour`],
    });
    score += 0.15;
  }

  // Normalize
  score = Math.min(1, score);

  return {
    score,
    patterns,
    graphRisk: outDegree / 50,
    coherenceRisk,
  };
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { transaction } = body;

    if (!transaction) {
      return NextResponse.json(
        { error: 'Transaction required' },
        { status: 400 }
      );
    }

    // Generate tx_id if not provided
    const tx = {
      tx_id: transaction.tx_id || `tx_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      timestamp: transaction.timestamp || Date.now(),
      sender: transaction.sender || 'unknown',
      receiver: transaction.receiver || 'unknown',
      amount: transaction.amount || 0,
      currency: transaction.currency || 'QBYTE',
      coherence: transaction.coherence || {
        lambda: 0.85,
        phi: 0.75,
        gamma: 0.1,
        xi: 6.375,
      },
    };

    // Add to graph
    transactions.set(tx.tx_id, tx);
    if (!adjacencyList.has(tx.sender)) {
      adjacencyList.set(tx.sender, new Set());
    }
    adjacencyList.get(tx.sender)!.add(tx.receiver);

    // Analyze
    const analysis = calculateRiskScore(tx);

    // Determine recommendation
    let recommendation: string;
    if (analysis.score < 0.3) {
      recommendation = 'APPROVE';
    } else if (analysis.score < SUSPICION_THRESHOLD) {
      recommendation = 'FLAG';
    } else if (analysis.score < 0.85) {
      recommendation = 'HOLD';
    } else {
      recommendation = 'REJECT';
    }

    // Generate explanation
    const explanationLines = [
      `Transaction ${tx.tx_id.slice(0, 12)}... analyzed.`,
      `Risk Score: ${(analysis.score * 100).toFixed(1)}%`,
      `Coherence Risk: ${(analysis.coherenceRisk * 100).toFixed(1)}%`,
      `Graph Risk: ${(analysis.graphRisk * 100).toFixed(1)}%`,
      '',
    ];

    if (analysis.patterns.length > 0) {
      explanationLines.push('Pattern Matches:');
      for (const match of analysis.patterns) {
        explanationLines.push(`  - ${match.pattern.name} (${(match.confidence * 100).toFixed(0)}% confidence)`);
        explanationLines.push(`    ${match.evidence.join(', ')}`);
      }
    } else {
      explanationLines.push('No suspicious patterns detected.');
    }

    return NextResponse.json({
      success: true,
      tx_id: tx.tx_id,
      risk_score: analysis.score,
      confidence: Math.max(...analysis.patterns.map((p: any) => p.confidence), 0.8),
      patterns_matched: analysis.patterns,
      graph_context: {
        sender_degree: adjacencyList.get(tx.sender)?.size || 0,
        coherence_risk: analysis.coherenceRisk,
        graph_risk: analysis.graphRisk,
      },
      recommendation,
      explanation: explanationLines.join('\n'),
      a3ml: {
        program: 'A3ML - Anticipatory and Adaptive Anti-Money Laundering',
        program_manager: 'David Dewhurst',
        organization: 'Agile Defense Systems LLC',
      },
    });

  } catch (error) {
    console.error('A3ML analysis error:', error);
    return NextResponse.json(
      { error: 'Analysis failed' },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    service: 'A3ML Transaction Analysis',
    version: '1.0.0',
    darpa_program: 'A3ML - Anticipatory and Adaptive Anti-Money Laundering',
    program_manager: 'David Dewhurst',
    organization: 'Agile Defense Systems LLC',
    capabilities: [
      'Real-time transaction risk scoring',
      'Pattern matching against IPML database',
      'Graph-based relationship analysis',
      'Coherence-aware risk assessment',
    ],
    thresholds: {
      suspicion: SUSPICION_THRESHOLD,
      phi: PHI_THRESHOLD,
    },
    transactions_analyzed: transactions.size,
    unique_addresses: adjacencyList.size,
  });
}
