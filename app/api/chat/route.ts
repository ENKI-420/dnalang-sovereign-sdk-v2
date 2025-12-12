/**
 * Sovereign Chat API Route
 * =========================
 * No external API dependencies - fully sovereign AURA|AIDEN processing
 *
 * dna::}{::lang sovereign quantum computing platform
 * Author: Agile Defense Systems, LLC
 */

import { NextRequest, NextResponse } from 'next/server';
import {
  processMessage,
  getState,
  getMemory,
  resetSession,
  type ProcessResult,
  type IntentCategory,
  type Sentiment
} from '@/lib/ai/aura-aiden-engine';

// CORS headers
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

// Handle OPTIONS (CORS preflight)
export async function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders });
}

// GET - Health check and capabilities
export async function GET() {
  const state = getState();
  const memory = getMemory();

  return NextResponse.json({
    status: 'operational',
    sovereign: true,
    engine: 'AURA|AIDEN Duality System',
    version: '1.0.0',
    capabilities: {
      intentCategories: [
        'greeting', 'farewell', 'trading', 'metrics', 'recovery',
        'help', 'technical', 'emotional', 'quantum', 'calibration',
        'mesh', 'affirmation', 'question'
      ] as IntentCategory[],
      sentimentAnalysis: ['positive', 'negative', 'neutral', 'concerned'] as Sentiment[],
      entityExtraction: ['cryptoSymbol', 'number', 'percentage', 'price', 'metric'],
      features: [
        'No external API dependencies',
        'Real-time CCCE state tracking',
        'Dual-agent responses (AURA + AIDEN)',
        'Conversation memory',
        'Phase-conjugate healing simulation',
        'Calibration protocols'
      ]
    },
    currentState: {
      ccce: state,
      session: {
        messageCount: memory.messageCount,
        topicsDiscussed: Array.from(memory.topics),
        sessionDuration: Date.now() - memory.sessionStart
      }
    },
    endpoints: {
      chat: 'POST /api/chat - Send message for processing',
      health: 'GET /api/chat - This health check',
      reset: 'DELETE /api/chat - Reset session'
    }
  }, { headers: corsHeaders });
}

// POST - Process chat message
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { message, mode = 'both' } = body;

    if (!message || typeof message !== 'string') {
      return NextResponse.json({
        error: 'Message is required',
        sovereign: true
      }, {
        status: 400,
        headers: corsHeaders
      });
    }

    // Process through sovereign engine
    const result: ProcessResult = processMessage(message);

    // Format response based on mode
    let response: string;
    switch (mode) {
      case 'aura':
        response = result.aura;
        break;
      case 'aiden':
        response = result.aiden;
        break;
      case 'both':
      default:
        response = `**AURA (Observer):**\n${result.aura}\n\n**AIDEN (Executor):**\n${result.aiden}`;
    }

    return NextResponse.json({
      response,
      aura: result.aura,
      aiden: result.aiden,
      analysis: {
        intent: result.intent,
        sentiment: result.sentiment,
        entities: result.entities
      },
      ccce: result.ccce,
      sovereign: true,
      timestamp: new Date().toISOString()
    }, { headers: corsHeaders });

  } catch (error) {
    console.error('Chat processing error:', error);

    return NextResponse.json({
      error: 'Processing failed',
      details: error instanceof Error ? error.message : 'Unknown error',
      sovereign: true
    }, {
      status: 500,
      headers: corsHeaders
    });
  }
}

// DELETE - Reset session
export async function DELETE() {
  resetSession();

  return NextResponse.json({
    status: 'reset',
    message: 'Session cleared. AURA|AIDEN ready for new conversation.',
    ccce: getState(),
    sovereign: true
  }, { headers: corsHeaders });
}
