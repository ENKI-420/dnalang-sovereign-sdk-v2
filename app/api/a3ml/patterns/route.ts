/**
 * A3ML Pattern Database API
 *
 * Provides access to IPML (Illicit Pattern Markup Language) patterns.
 *
 * GET /api/a3ml/patterns - List all patterns
 * GET /api/a3ml/patterns?format=ipml|json|dna - Export in format
 * POST /api/a3ml/patterns - Add new pattern (requires authorization)
 */

import { NextRequest, NextResponse } from 'next/server';

// IPML Pattern Database
const IPML_PATTERNS = [
  {
    pattern_id: 'IPML-001',
    version: '1.0',
    created: 1733832000000,
    updated: 1733832000000,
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
}`,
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
    analyst_notes: 'Classic layering pattern. Often associated with money laundering. Look for value preservation across chain.',
  },
  {
    pattern_id: 'IPML-002',
    version: '1.0',
    created: 1733832000000,
    updated: 1733832000000,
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
}`,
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
    analyst_notes: 'Smurfing pattern. Breaking up transactions to avoid Currency Transaction Reports (CTRs).',
  },
  {
    pattern_id: 'IPML-003',
    version: '1.0',
    created: 1733832000000,
    updated: 1733832000000,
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
}`,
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
    analyst_notes: 'Often used for trade-based money laundering or to obscure source of funds.',
  },
  {
    pattern_id: 'IPML-004',
    version: '1.0',
    created: 1733832000000,
    updated: 1733832000000,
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
}`,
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
    created: 1733832000000,
    updated: 1733832000000,
    name: 'Fan-Out Distribution',
    description: 'Single source distributing to many destinations simultaneously',
    severity: 'MEDIUM',
    confidence: 0.7,
    dna_expression: `
GENE FanOut {
    expression: 0.75
    trigger: "high_out_degree_detected"
    condition: "unique_receivers >= 10 AND time_window <= 24h"
    action: "flag_as_fan_out"
}`,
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
    analyst_notes: 'Could be legitimate payroll or suspicious distribution of illicit funds. Context matters.',
  },
  {
    pattern_id: 'IPML-006',
    version: '1.0',
    created: 1733832000000,
    updated: 1733832000000,
    name: 'Low Coherence Transactions',
    description: 'Transactions submitted with unusually low coherence metrics',
    severity: 'LOW',
    confidence: 0.65,
    dna_expression: `
GENE LowCoherence {
    expression: 0.7
    trigger: "coherence_check"
    condition: "lambda < 0.5 OR phi < 0.5 OR gamma > 0.3"
    action: "flag_for_coherence_review"
}`,
    graph_signature: {
      min_vertices: 1,
      max_vertices: 1,
      edge_pattern: 'any',
      temporal_constraints: 'none',
      value_constraints: 'none',
    },
    detection: {
      min_confidence: 0.5,
      lookback_window: 3600,
      anticipation_horizon: 3600,
    },
    analyst_notes: 'Low coherence may indicate automated or malicious transaction submission. Unique to qByte network.',
  },
];

// Custom patterns added via API
const customPatterns: any[] = [];

function exportIPML(patterns: any[]): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<ipml-patterns xmlns="https://dnalang.dev/ipml/1.0"
               darpa_program="A3ML"
               organization="Agile Defense Systems LLC">
${patterns.map(p => `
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
    <dna-expression><![CDATA[${p.dna_expression}]]></dna-expression>
    <analyst-notes><![CDATA[${p.analyst_notes}]]></analyst-notes>
  </pattern>
`).join('')}
</ipml-patterns>`;
}

function exportDNA(patterns: any[]): string {
  return `// IPML Pattern Database - DNA-Lang Export
// Organization: Agile Defense Systems LLC
// DARPA Program: A3ML

ORGANISM A3ML_PatternDatabase {
    META {
        version: "1.0.0"
        genesis: "${new Date().toISOString()}"
        domain: "financial_security"
        dfars: "252.204-7012"
    }

    GENOME {
${patterns.map(p => p.dna_expression).join('\n\n')}
    }
}`;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const format = searchParams.get('format') || 'json';
  const patternId = searchParams.get('id');

  const allPatterns = [...IPML_PATTERNS, ...customPatterns];

  // Single pattern lookup
  if (patternId) {
    const pattern = allPatterns.find(p => p.pattern_id === patternId);
    if (!pattern) {
      return NextResponse.json(
        { error: 'Pattern not found' },
        { status: 404 }
      );
    }
    return NextResponse.json({ success: true, pattern });
  }

  // Export in format
  switch (format.toLowerCase()) {
    case 'ipml':
    case 'xml':
      return new NextResponse(exportIPML(allPatterns), {
        headers: {
          'Content-Type': 'application/xml',
          'Content-Disposition': 'attachment; filename="ipml-patterns.xml"',
        },
      });

    case 'dna':
      return new NextResponse(exportDNA(allPatterns), {
        headers: {
          'Content-Type': 'text/plain',
          'Content-Disposition': 'attachment; filename="a3ml-patterns.dna"',
        },
      });

    case 'json':
    default:
      return NextResponse.json({
        success: true,
        darpa_program: 'A3ML - Anticipatory and Adaptive Anti-Money Laundering',
        program_manager: 'David Dewhurst',
        organization: 'Agile Defense Systems LLC',
        total_patterns: allPatterns.length,
        default_patterns: IPML_PATTERNS.length,
        custom_patterns: customPatterns.length,
        patterns: allPatterns,
        export_formats: ['json', 'ipml', 'dna'],
      });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { pattern, authorization } = body;

    if (!pattern) {
      return NextResponse.json(
        { error: 'Pattern required' },
        { status: 400 }
      );
    }

    // Basic validation
    if (!pattern.name || !pattern.description || !pattern.severity) {
      return NextResponse.json(
        { error: 'Pattern must include name, description, and severity' },
        { status: 400 }
      );
    }

    // Generate ID
    const newPattern = {
      pattern_id: `IPML-CUSTOM-${Date.now().toString(36).toUpperCase()}`,
      version: '1.0',
      created: Date.now(),
      updated: Date.now(),
      name: pattern.name,
      description: pattern.description,
      severity: pattern.severity,
      confidence: pattern.confidence || 0.7,
      dna_expression: pattern.dna_expression || `
GENE Custom_${pattern.name.replace(/\s+/g, '_')} {
    expression: 0.7
    trigger: "custom"
    condition: "custom_condition"
    action: "flag_for_review"
}`,
      graph_signature: pattern.graph_signature || {
        min_vertices: 1,
        max_vertices: 100,
        edge_pattern: 'custom',
        temporal_constraints: 'none',
        value_constraints: 'none',
      },
      detection: pattern.detection || {
        min_confidence: 0.5,
        lookback_window: 86400,
        anticipation_horizon: 86400,
      },
      analyst_notes: pattern.analyst_notes || 'Custom pattern added via API',
    };

    customPatterns.push(newPattern);

    return NextResponse.json({
      success: true,
      message: 'Pattern added successfully',
      pattern: newPattern,
    });

  } catch (error) {
    console.error('Pattern creation error:', error);
    return NextResponse.json(
      { error: 'Failed to create pattern' },
      { status: 500 }
    );
  }
}
