/**
 * NODE REGISTRATION API - Simplified for MVP (no database)
 */

import { NextRequest, NextResponse } from 'next/server';
import { registerNode } from '@/lib/mesh-store';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { label, hardware_type, public_key } = body;

    // For MVP, accept any registration (no auth required)
    const node = registerNode(
      label || 'mesh-node',
      hardware_type || 'cpu',
      public_key || Math.random().toString(36).substring(2, 34)
    );

    return NextResponse.json({
      status: 'ok',
      node_id: node.node_id,
      message: 'Node registered successfully',
      node: {
        id: node.node_id,
        label: node.label,
        hardware_type: node.hardware_type,
        status: node.status,
      },
      config: {
        poll_interval_ms: 5000,
        job_timeout_ms: 300000,
        api_base: 'https://dnalang-sdk.vercel.app',
      },
    });

  } catch (error) {
    console.error('Error registering node:', error);
    return NextResponse.json(
      { error: 'Failed to register node' },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    message: 'POST to register a node',
    example: {
      label: 'my-phone',
      hardware_type: 'cpu',
      public_key: 'optional-32-char-key',
    },
  });
}
