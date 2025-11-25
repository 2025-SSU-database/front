import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 300;

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ threadId: string; runId: string }> }
) {
  try {
    let accessToken: string | undefined;

    // 1. Check Authorization header first
    const authHeader = req.headers.get('authorization');
    if (authHeader && authHeader.startsWith('Bearer ')) {
      accessToken = authHeader.substring(7);
    }

    // 2. Fallback to session cookie
    if (!accessToken) {
      const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
      accessToken = token?.accessToken as string | undefined;
    }

    if (!accessToken) {
      return new NextResponse(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const { threadId, runId } = await params;
    const body = await req.json();

    // Determine backend URL
    const backendBaseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    let targetUrl = '';

    if (process.env.AGENT_SERVICE_URL) {
      targetUrl = `${process.env.AGENT_SERVICE_URL}/threads/${threadId}/runs/${runId}/resume`;
    } else {
      if (backendBaseUrl.includes(':8000')) {
        targetUrl = `${backendBaseUrl}/threads/${threadId}/runs/${runId}/resume`;
      } else {
        const baseUrl = backendBaseUrl.replace(/\/$/, '');
        targetUrl = `${baseUrl}/agent/threads/${threadId}/runs/${runId}/resume`;
      }
    }

    console.log(`[ResumeProxy] Forwarding to: ${targetUrl}`);

    const response = await fetch(targetUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`,
        'Accept': 'text/event-stream',
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[ResumeProxy] Backend error ${response.status}: ${errorText}`);
      return new NextResponse(errorText, { status: response.status });
    }

    if (!response.body) {
      return new NextResponse('No response body', { status: 500 });
    }

    return new NextResponse(response.body, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache, no-transform',
        'Connection': 'keep-alive',
        'X-Accel-Buffering': 'no',
        'Content-Encoding': 'none',
      },
    });

  } catch (error) {
    console.error('[ResumeProxy] Error:', error);
    return new NextResponse(JSON.stringify({ error: 'Internal Server Error' }), { status: 500 });
  }
}
