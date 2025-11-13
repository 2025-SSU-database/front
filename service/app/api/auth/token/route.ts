import { NextResponse } from 'next/server';
import { getAccessToken } from '@/lib/auth/server';

/**
 * 클라이언트에서 Access Token을 가져오는 API Route
 * 
 * 보안상의 이유로 Access Token은 서버에서만 접근 가능하며,
 * 이 API route를 통해 클라이언트에 제공됩니다.
 */
export async function GET() {
  try {
    const accessToken = await getAccessToken();
    
    if (!accessToken) {
      return NextResponse.json(
        { error: 'No access token found' },
        { status: 401 }
      );
    }
    
    return NextResponse.json({ accessToken });
  } catch (error) {
    console.error('Error getting access token:', error);
    return NextResponse.json(
      { error: 'Failed to get access token' },
      { status: 500 }
    );
  }
}

