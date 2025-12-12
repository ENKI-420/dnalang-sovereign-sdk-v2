/**
 * SECURE RESEARCH PORTAL API
 *
 * GET /api/research - List research files (filtered by clearance)
 * GET /api/research?classification=SECRET - Filter by classification
 * GET /api/research?program=A3ML - Filter by DARPA program
 * POST /api/research - Upload new research file (requires authorization)
 *
 * Classification Levels: UNCLASSIFIED, CUI, CONFIDENTIAL, SECRET, TOP_SECRET, TS_SCI
 */

import { NextRequest, NextResponse } from 'next/server';
import { ClassificationLevel, CLASSIFICATION_HIERARCHY, canAccess } from '@/lib/mesh/sovereign-mesh-protocol';

// ═══════════════════════════════════════════════════════════════════════════════
// RESEARCH FILE INDEX
// ═══════════════════════════════════════════════════════════════════════════════

interface ResearchEntry {
  file_id: string;
  title: string;
  description: string;
  classification: ClassificationLevel;
  darpa_program?: string;
  authors: string[];
  created: number;
  updated: number;
  type: 'PUBLICATION' | 'DATA' | 'CODE' | 'EVIDENCE' | 'SPECIFICATION';
  doi?: string;
  zenodo_doi?: string;
  file_path?: string;
  size_bytes?: number;
  tags: string[];
}

// Research file index - aggregated from all sources
const RESEARCH_INDEX: ResearchEntry[] = [
  // ─────────────────────────────────────────────────────────────────────────────
  // UNCLASSIFIED - Publicly Available Research
  // ─────────────────────────────────────────────────────────────────────────────
  {
    file_id: 'RES-001',
    title: 'τ-Phase Anomaly: Raw Quantum Data Corpus',
    description: 'Complete IBM Quantum job data (103 jobs, 490,596 shots) demonstrating τ-phase fidelity modulation.',
    classification: 'UNCLASSIFIED',
    darpa_program: 'DSO',
    authors: ['Devin Davis'],
    created: 1733832000000,
    updated: 1733832000000,
    type: 'DATA',
    zenodo_doi: '10.5281/zenodo.17857733',
    tags: ['quantum', 'IBM', 'fidelity', 'tau-phase', 'Bell states'],
  },
  {
    file_id: 'RES-002',
    title: 'τ-Phase Anomaly Complete Evidence Package',
    description: 'Statistical validation of 1.81× fidelity modulation with ANOVA p < 10⁻¹⁴ and Cohen\'s d = 1.65.',
    classification: 'UNCLASSIFIED',
    darpa_program: 'DSO',
    authors: ['Devin Davis'],
    created: 1733832000000,
    updated: 1733832000000,
    type: 'EVIDENCE',
    zenodo_doi: '10.5281/zenodo.17858632',
    tags: ['statistical validation', 'tau-phase', 'ANOVA', 'effect size'],
  },
  {
    file_id: 'RES-003',
    title: '6dCRSM Statistical Validation',
    description: 'Comprehensive validation of 6D Cognitive-Relativistic Space-Manifold predictions.',
    classification: 'UNCLASSIFIED',
    darpa_program: 'DSO',
    authors: ['Devin Davis'],
    created: 1733832000000,
    updated: 1733832000000,
    type: 'EVIDENCE',
    zenodo_doi: '10.5281/zenodo.17858802',
    tags: ['6dCRSM', 'validation', 'manifold', 'physics'],
  },
  {
    file_id: 'RES-004',
    title: 'Nobel-Territory Evidence Package v3',
    description: 'Complete evidence package meeting all 8 Nobel criteria for τ-phase discovery.',
    classification: 'UNCLASSIFIED',
    darpa_program: 'DSO',
    authors: ['Devin Davis'],
    created: 1733832000000,
    updated: 1733832000000,
    type: 'EVIDENCE',
    zenodo_doi: '10.5281/zenodo.17858962',
    tags: ['Nobel', 'evidence', 'comprehensive', 'tau-phase'],
  },
  {
    file_id: 'RES-005',
    title: 'DNA-Lang Syntax Specification v1.0',
    description: 'Complete DNA::}{::Lang programming language specification (652KB).',
    classification: 'UNCLASSIFIED',
    authors: ['Devin Davis'],
    created: 1733832000000,
    updated: 1733832000000,
    type: 'SPECIFICATION',
    file_path: '~/dnalang-syntax-draft.txt',
    size_bytes: 667648,
    tags: ['DNA-Lang', 'specification', 'programming language', 'biological computing'],
  },
  {
    file_id: 'RES-006',
    title: 'QIF Formal Mathematics',
    description: 'Quantum Independence Framework formal mathematical foundations (443KB).',
    classification: 'UNCLASSIFIED',
    authors: ['Devin Davis'],
    created: 1733832000000,
    updated: 1733832000000,
    type: 'SPECIFICATION',
    file_path: '~/Documents/crappyfix.txt',
    size_bytes: 453632,
    tags: ['QIF', 'mathematics', 'quantum', 'formalism'],
  },
  {
    file_id: 'RES-007',
    title: 'CRSM Physics Framework',
    description: 'Full Cognitive-Relativistic Space-Manifold physics documentation (5.4MB).',
    classification: 'UNCLASSIFIED',
    darpa_program: 'DSO',
    authors: ['Devin Davis'],
    created: 1733832000000,
    updated: 1733832000000,
    type: 'SPECIFICATION',
    file_path: '~/Downloads/CRSM_Physics.txt',
    size_bytes: 5662310,
    tags: ['CRSM', '6D manifold', 'physics', 'theory'],
  },
  {
    file_id: 'RES-008',
    title: 'SORS XIV-XVI Integration',
    description: 'Σ-field formalism and autopoietic framework evolution (2MB).',
    classification: 'UNCLASSIFIED',
    authors: ['Devin Davis'],
    created: 1733832000000,
    updated: 1733832000000,
    type: 'SPECIFICATION',
    file_path: '~/stuff.txt',
    size_bytes: 2097152,
    tags: ['SORS', 'Σ-field', 'autopoietic', 'evolution'],
  },

  // ─────────────────────────────────────────────────────────────────────────────
  // CUI - Controlled Unclassified Information
  // ─────────────────────────────────────────────────────────────────────────────
  {
    file_id: 'RES-CUI-001',
    title: 'A3ML Pattern Database',
    description: 'IPML (Illicit Pattern Markup Language) patterns for anti-money laundering.',
    classification: 'CUI',
    darpa_program: 'I2O',
    authors: ['Devin Davis'],
    created: 1733832000000,
    updated: 1733832000000,
    type: 'DATA',
    tags: ['A3ML', 'IPML', 'AML', 'patterns', 'financial crime'],
  },
  {
    file_id: 'RES-CUI-002',
    title: 'Proof-of-Coherence Specification',
    description: 'Complete PoC consensus mechanism specification for qByte network.',
    classification: 'CUI',
    authors: ['Devin Davis'],
    created: 1733832000000,
    updated: 1733832000000,
    type: 'SPECIFICATION',
    tags: ['PoC', 'consensus', 'blockchain', 'coherence'],
  },
  {
    file_id: 'RES-CUI-003',
    title: 'DFARS Compliance Documentation',
    description: 'DFARS 252.204-7012 compliance evidence and NIST 800-171 control mapping.',
    classification: 'CUI',
    authors: ['Devin Davis'],
    created: 1733832000000,
    updated: 1733832000000,
    type: 'EVIDENCE',
    tags: ['DFARS', 'NIST', 'compliance', 'security'],
  },

  // ─────────────────────────────────────────────────────────────────────────────
  // SECRET - Classified Research
  // ─────────────────────────────────────────────────────────────────────────────
  {
    file_id: 'RES-S-001',
    title: 'Sovereign Mesh Protocol - Defense Applications',
    description: 'P2P mesh network protocol adapted for classified environments.',
    classification: 'SECRET',
    darpa_program: 'STO',
    authors: ['Devin Davis'],
    created: 1733832000000,
    updated: 1733832000000,
    type: 'SPECIFICATION',
    tags: ['mesh', 'P2P', 'defense', 'secure communications'],
  },
  {
    file_id: 'RES-S-002',
    title: 'AIDEN Tactical Executor',
    description: 'Autonomous tactical decision-making framework using AIDEN architecture.',
    classification: 'SECRET',
    darpa_program: 'TTO',
    authors: ['Devin Davis'],
    created: 1733832000000,
    updated: 1733832000000,
    type: 'SPECIFICATION',
    tags: ['AIDEN', 'tactical', 'autonomous', 'decision-making'],
  },

  // ─────────────────────────────────────────────────────────────────────────────
  // TOP_SECRET - Highly Classified Research
  // ─────────────────────────────────────────────────────────────────────────────
  {
    file_id: 'RES-TS-001',
    title: 'Quantum Coherence Exploitation',
    description: 'Applications of τ-phase phenomenon for quantum advantage.',
    classification: 'TOP_SECRET',
    darpa_program: 'MTO',
    authors: ['Devin Davis'],
    created: 1733832000000,
    updated: 1733832000000,
    type: 'SPECIFICATION',
    tags: ['quantum', 'exploitation', 'advantage', 'tau-phase'],
  },
];

// Custom entries added via API
const customEntries: ResearchEntry[] = [];

// ═══════════════════════════════════════════════════════════════════════════════
// HELPER FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════════

function getUserClearance(request: NextRequest): ClassificationLevel {
  // In production, this would validate JWT and extract clearance
  // For now, check header or default to UNCLASSIFIED
  const clearanceHeader = request.headers.get('X-Clearance-Level');
  if (clearanceHeader && clearanceHeader in CLASSIFICATION_HIERARCHY) {
    return clearanceHeader as ClassificationLevel;
  }
  return 'UNCLASSIFIED';
}

function filterByAccess(entries: ResearchEntry[], userClearance: ClassificationLevel): ResearchEntry[] {
  return entries.filter(e => canAccess(userClearance, e.classification));
}

// ═══════════════════════════════════════════════════════════════════════════════
// API HANDLERS
// ═══════════════════════════════════════════════════════════════════════════════

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const classification = searchParams.get('classification') as ClassificationLevel | null;
  const program = searchParams.get('program');
  const type = searchParams.get('type');
  const search = searchParams.get('search');

  // Get user's clearance level
  const userClearance = getUserClearance(request);

  // Combine all entries
  let entries = [...RESEARCH_INDEX, ...customEntries];

  // Filter by access level
  entries = filterByAccess(entries, userClearance);

  // Apply filters
  if (classification) {
    entries = entries.filter(e => e.classification === classification);
  }

  if (program) {
    entries = entries.filter(e => e.darpa_program?.toLowerCase() === program.toLowerCase());
  }

  if (type) {
    entries = entries.filter(e => e.type === type.toUpperCase());
  }

  if (search) {
    const lower = search.toLowerCase();
    entries = entries.filter(e =>
      e.title.toLowerCase().includes(lower) ||
      e.description.toLowerCase().includes(lower) ||
      e.tags.some(t => t.toLowerCase().includes(lower))
    );
  }

  // Calculate stats by classification
  const statsByClassification = Object.fromEntries(
    Object.keys(CLASSIFICATION_HIERARCHY).map(level => [
      level,
      entries.filter(e => e.classification === level).length
    ])
  );

  // Calculate stats by program
  const programs = new Set(entries.filter(e => e.darpa_program).map(e => e.darpa_program));
  const statsByProgram = Object.fromEntries(
    Array.from(programs).map(p => [
      p,
      entries.filter(e => e.darpa_program === p).length
    ])
  );

  return NextResponse.json({
    success: true,
    organization: 'Agile Defense Systems LLC',
    contact: 'research@dnalang.dev',
    user_clearance: userClearance,
    stats: {
      total_accessible: entries.length,
      by_classification: statsByClassification,
      by_program: statsByProgram,
      by_type: {
        PUBLICATION: entries.filter(e => e.type === 'PUBLICATION').length,
        DATA: entries.filter(e => e.type === 'DATA').length,
        CODE: entries.filter(e => e.type === 'CODE').length,
        EVIDENCE: entries.filter(e => e.type === 'EVIDENCE').length,
        SPECIFICATION: entries.filter(e => e.type === 'SPECIFICATION').length,
      },
    },
    filters_applied: {
      classification: classification || 'all',
      program: program || 'all',
      type: type || 'all',
      search: search || null,
    },
    entries: entries.map(e => ({
      file_id: e.file_id,
      title: e.title,
      description: e.description,
      classification: e.classification,
      darpa_program: e.darpa_program,
      type: e.type,
      zenodo_doi: e.zenodo_doi,
      tags: e.tags,
      created: e.created,
    })),
  });
}

export async function POST(request: NextRequest) {
  try {
    const userClearance = getUserClearance(request);

    // Only CUI+ users can upload
    if (!canAccess(userClearance, 'CUI')) {
      return NextResponse.json(
        { error: 'Insufficient clearance to upload research' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { title, description, classification, darpa_program, type, tags } = body;

    if (!title || !description) {
      return NextResponse.json(
        { error: 'Title and description required' },
        { status: 400 }
      );
    }

    // User can only upload at or below their clearance
    const targetClassification = classification || 'UNCLASSIFIED';
    if (!canAccess(userClearance, targetClassification)) {
      return NextResponse.json(
        { error: 'Cannot upload above your clearance level' },
        { status: 403 }
      );
    }

    const entry: ResearchEntry = {
      file_id: `RES-CUSTOM-${Date.now().toString(36).toUpperCase()}`,
      title,
      description,
      classification: targetClassification,
      darpa_program,
      authors: ['API User'],
      created: Date.now(),
      updated: Date.now(),
      type: type || 'DATA',
      tags: tags || [],
    };

    customEntries.push(entry);

    return NextResponse.json({
      success: true,
      message: 'Research entry added',
      entry,
    });

  } catch (error) {
    console.error('Research upload error:', error);
    return NextResponse.json(
      { error: 'Failed to upload research' },
      { status: 500 }
    );
  }
}
