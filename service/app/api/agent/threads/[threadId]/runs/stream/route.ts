import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';

export const runtime = 'nodejs'; // Default to nodejs, edge might support streaming better but nodejs with iterator works in Next 15
export const dynamic = 'force-dynamic'; // Ensure this route is never cached
export const maxDuration = 300; // Set a long timeout for streaming (in seconds)

function iteratorToStream(iterator: any) {
  return new ReadableStream({
    async pull(controller) {
      const { value, done } = await iterator.read();
      if (done) {
        controller.close();
      } else {
        controller.enqueue(value);
      }
    },
  });
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ threadId: string }> }
) {
  try {
    let accessToken: string | undefined;

    // 1. Check Authorization header first (Explicitly passed from client)
    const authHeader = req.headers.get('authorization');
    if (authHeader && authHeader.startsWith('Bearer ')) {
      accessToken = authHeader.substring(7);
    }

    // 2. Fallback to session cookie (NextAuth)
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

    const { threadId } = await params;
    const body = await req.json();

    // Determine backend URL
    // We prefer to hit the agent service directly if possible to avoid gateway buffering.
    // In Docker: http://agent:8000
    // On Host: http://localhost:8000
    
    // Default fallback
    const backendBaseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    let targetUrl = '';

    // If we are in the same network as the agent (e.g. Docker), we might want to use the service name.
    // But simpler heuristic:
    // If the client code was calling /agent/threads..., it expects the gateway to route /agent -> agent service.
    // Here, we are the proxy. We want to call the agent service.
    
    // If NEXT_PUBLIC_API_URL points to Gateway (8080), we should append /agent.
    // BUT if the gateway buffers, we want to bypass it.
    
    // Try to guess if we can hit agent directly.
    // Only if we explicitly know the agent URL.
    
    if (process.env.AGENT_SERVICE_URL) {
        targetUrl = `${process.env.AGENT_SERVICE_URL}/threads/${threadId}/runs/stream`;
    } else {
        // Use the public API URL logic
        // If it's localhost:8000, it's likely the agent direct (no /agent prefix).
        // If it's localhost:8080, it's likely the gateway (needs /agent prefix).
        
        if (backendBaseUrl.includes(':8000')) {
            targetUrl = `${backendBaseUrl}/threads/${threadId}/runs/stream`;
        } else {
            // Assume gateway or production URL, append /agent
            // Remove trailing slash from backendBaseUrl if present
            const baseUrl = backendBaseUrl.replace(/\/$/, '');
            targetUrl = `${baseUrl}/agent/threads/${threadId}/runs/stream`;
        }
    }

    console.log(`[StreamProxy] Forwarding to: ${targetUrl}`);

    const response = await fetch(targetUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`,
        // Add accept header
        'Accept': 'text/event-stream',
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
       const errorText = await response.text();
       console.error(`[StreamProxy] Backend error ${response.status}: ${errorText}`);
       return new NextResponse(errorText, { status: response.status });
    }

    if (!response.body) {
        return new NextResponse('No response body', { status: 500 });
    }

    // Return the stream
    // Next.js 15 supports returning the Web Stream directly
    // However, if response.body is a Node.js Readable, we might need to convert it or pass it correctly.
    // Using the iterator helper just in case, but response.body from fetch is usually a Web Stream in Next.js environment.
    
    return new NextResponse(response.body, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache, no-transform',
        'Connection': 'keep-alive',
        'X-Accel-Buffering': 'no', // Hint to Nginx
        'Content-Encoding': 'none', // Prevent compression
      },
    });

  } catch (error) {
    console.error('[StreamProxy] Error:', error);
    return new NextResponse(JSON.stringify({ error: 'Internal Server Error' }), { status: 500 });
  }
}

