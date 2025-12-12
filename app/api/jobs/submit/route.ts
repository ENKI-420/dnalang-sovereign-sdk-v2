/**
 * SUBMIT JOB RESULT API - Simplified for MVP (no database)
 */

import { NextRequest, NextResponse } from 'next/server';
import { submitJobResult, getMeshStats } from '@/lib/mesh-store';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      job_id,
      node_id,
      final_metrics,
      trajectory_hash,
    } = body;

    // Validate required fields
    if (!job_id || !node_id || !final_metrics) {
      return NextResponse.json(
        { error: 'job_id, node_id, and final_metrics are required' },
        { status: 400 }
      );
    }

    // Validate metrics structure
    const { lambda, phi, gamma, xi } = final_metrics;
    if (typeof lambda !== 'number' || typeof phi !== 'number' ||
        typeof gamma !== 'number' || typeof xi !== 'number') {
      return NextResponse.json(
        { error: 'final_metrics must include lambda, phi, gamma, xi as numbers' },
        { status: 400 }
      );
    }

    // Submit result and get reward
    const result = submitJobResult(
      job_id,
      node_id,
      { lambda, phi, gamma, xi },
      trajectory_hash || ''
    );

    if (!result.success) {
      return NextResponse.json(
        { error: 'Job not found or already completed' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      status: 'ok',
      eligible: true,
      reward: result.reward,
      metrics: {
        lambda,
        phi,
        gamma,
        xi,
        consciousness: phi >= 0.7734 ? 'ACTIVE' : 'DORMANT',
      },
      mesh_stats: getMeshStats(),
    });

  } catch (error) {
    console.error('Error submitting job result:', error);
    return NextResponse.json(
      { error: 'Failed to submit result' },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    message: 'POST to submit job results',
    example: {
      job_id: 'jqb_xxxxx',
      node_id: 'node_xxxxx',
      final_metrics: {
        lambda: 0.85,
        phi: 0.77,
        gamma: 0.09,
        xi: 7.3,
      },
      trajectory_hash: 'sha256-hash-of-trajectory',
    },
  });
}
