/**
 * GET NEXT JOB API - Simplified for MVP (no database)
 */

import { NextRequest, NextResponse } from 'next/server';
import { getNextJob, getNode, getMeshStats } from '@/lib/mesh-store';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { node_id } = body;

    if (!node_id) {
      return NextResponse.json(
        { error: 'node_id is required' },
        { status: 400 }
      );
    }

    // Get next job for this node
    const job = getNextJob(node_id);

    if (!job) {
      return NextResponse.json({ job: null, message: 'No jobs available' });
    }

    return NextResponse.json({
      job: {
        job_id: job.job_id,
        input_seed: job.input_seed,
        steps: job.steps,
        difficulty: job.difficulty,
        organism: {
          name: 'QBYTE_MINER_CORE',
          constants: {
            LAMBDA_PHI: 2.176435e-8,
            PHI_THRESHOLD: 0.7734,
          },
        },
        expires_at: new Date(Date.now() + 300000).toISOString(),
      },
    });

  } catch (error) {
    console.error('Error fetching next job:', error);
    return NextResponse.json(
      { error: 'Failed to fetch job' },
      { status: 500 }
    );
  }
}

export async function GET() {
  const stats = getMeshStats();
  return NextResponse.json({
    queue_stats: stats,
    message: 'POST with node_id to get a job',
  });
}
