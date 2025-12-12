/**
 * DARPA Programs API
 *
 * GET /api/darpa/programs - List all solutions
 * GET /api/darpa/programs?office=I2O - Filter by office
 * GET /api/darpa/programs?status=PROTOTYPE - Filter by status
 * GET /api/darpa/programs?search=quantum - Search solutions
 * GET /api/darpa/programs?id=ADS-I2O-001 - Get specific solution
 */

import { NextRequest, NextResponse } from 'next/server';
import {
  DARPA_OFFICES,
  CORE_CAPABILITIES,
  DARPA_SOLUTIONS,
  getSolutionsByOffice,
  getSolutionsByStatus,
  getSolutionsByClassification,
  getSolutionById,
  searchSolutions,
  type DARPAOffice,
  type DARPASolution,
} from '@/lib/darpa/program-solutions';
import { ClassificationLevel } from '@/lib/mesh/sovereign-mesh-protocol';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  const office = searchParams.get('office') as DARPAOffice | null;
  const status = searchParams.get('status') as DARPASolution['status'] | null;
  const classification = searchParams.get('classification') as ClassificationLevel | null;
  const search = searchParams.get('search');
  const id = searchParams.get('id');

  // Single solution lookup
  if (id) {
    const solution = getSolutionById(id);
    if (!solution) {
      return NextResponse.json({ error: 'Solution not found' }, { status: 404 });
    }
    return NextResponse.json({
      success: true,
      solution,
    });
  }

  // Apply filters
  let solutions = [...DARPA_SOLUTIONS];

  if (office) {
    solutions = getSolutionsByOffice(office);
  }

  if (status) {
    solutions = solutions.filter(s => s.status === status);
  }

  if (classification) {
    solutions = getSolutionsByClassification(classification);
  }

  if (search) {
    const searchResults = searchSolutions(search);
    solutions = solutions.filter(s => searchResults.includes(s));
  }

  // Summary stats
  const stats = {
    total_solutions: DARPA_SOLUTIONS.length,
    by_office: Object.fromEntries(
      Object.keys(DARPA_OFFICES).map(o => [o, getSolutionsByOffice(o as DARPAOffice).length])
    ),
    by_status: {
      CONCEPT: getSolutionsByStatus('CONCEPT').length,
      DEVELOPMENT: getSolutionsByStatus('DEVELOPMENT').length,
      PROTOTYPE: getSolutionsByStatus('PROTOTYPE').length,
      DEMONSTRATION: getSolutionsByStatus('DEMONSTRATION').length,
      DEPLOYMENT_READY: getSolutionsByStatus('DEPLOYMENT_READY').length,
    },
    by_trl: {
      low: solutions.filter(s => s.trl_current <= 3).length,
      medium: solutions.filter(s => s.trl_current >= 4 && s.trl_current <= 6).length,
      high: solutions.filter(s => s.trl_current >= 7).length,
    },
  };

  return NextResponse.json({
    success: true,
    organization: 'Agile Defense Systems LLC',
    contact: 'research@dnalang.dev',
    darpa_offices: DARPA_OFFICES,
    core_capabilities: CORE_CAPABILITIES,
    stats,
    filtered_count: solutions.length,
    solutions: solutions.map(s => ({
      solution_id: s.solution_id,
      solicitation_number: s.solicitation_number,
      program_name: s.program_name,
      office: s.office,
      title: s.title,
      abstract: s.abstract,
      trl_current: s.trl_current,
      trl_target: s.trl_target,
      status: s.status,
      classification: s.classification,
      key_innovations: s.key_innovations,
      zenodo_dois: s.zenodo_dois,
      demonstrations: s.demonstrations,
    })),
  });
}
