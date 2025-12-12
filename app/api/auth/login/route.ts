/**
 * SECURE RESEARCH PORTAL - Authentication API
 *
 * POST /api/auth/login
 * Body: { email: string, password: string }
 *
 * Returns session token and user profile with clearance level
 */

import { NextRequest, NextResponse } from 'next/server';
import { login } from '@/lib/auth/research-portal-auth';
import { sign } from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'qbyte-sovereign-secret-ads-2024';

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password required' },
        { status: 400 }
      );
    }

    // Use secure portal authentication
    const result = await login(email, password);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error },
        { status: 401 }
      );
    }

    // Generate JWT with role and clearance
    const token = sign(
      {
        userId: result.user?.user_id,
        email: result.user?.email,
        role: result.user?.role,
        clearance: result.user?.clearance,
      },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    const response = NextResponse.json({
      success: true,
      user: result.user,
      session: {
        id: result.session?.session_id,
        expires: result.session?.expires,
      },
      organization: 'Agile Defense Systems LLC',
    });

    // Set secure cookies
    response.cookies.set('auth-token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 60 * 60 * 24,
      path: '/',
    });

    if (result.session) {
      response.cookies.set('session-id', result.session.session_id, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 60 * 60,
        path: '/',
      });
    }

    return response;

  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'Authentication failed' },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    service: 'Agile Defense Systems Research Portal',
    endpoint: 'POST /api/auth/login',
    body: {
      email: 'string (required)',
      password: 'string (required)',
    },
    response: {
      success: 'boolean',
      user: {
        user_id: 'string',
        email: 'string',
        role: 'PUBLIC | RESEARCHER | DEVELOPER | ADMIN | MASTER_ADMIN',
        clearance: 'UNCLASSIFIED | CUI | CONFIDENTIAL | SECRET | TOP_SECRET | TS_SCI',
        permissions: 'string[]',
      },
      session: { id: 'string', expires: 'number' },
    },
    master_admin: 'research@dnalang.dev',
    organization: 'Agile Defense Systems LLC',
  });
}
