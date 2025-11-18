/* eslint-disable @typescript-eslint/no-explicit-any */

import { getSession } from 'next-auth/react';

/**
 * 클라이언트 사이드에서 사용할 baseURL 결정
 */
function getClientBaseURL(): string {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';
  
  // HTTP인 경우 프록시 경로 사용 (브라우저는 같은 도메인으로 요청)
  if (apiUrl.startsWith('http://')) {
    return '/api-proxy';
  }
  
  // HTTPS인 경우 직접 사용
  return apiUrl;
}

/**
 * 인증 헤더 가져오기
 */
async function getAuthHeaders(): Promise<HeadersInit> {
  const session = await getSession();
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };
  
  if (session && session.accessToken) {
    headers['Authorization'] = `Bearer ${session.accessToken}`;
  }
  
  return headers;
}

export interface ChatStreamRequest {
  message: string;
  thread_id?: string | null;
}

export interface ChatResumeRequest {
  thread_id: string;
  user_response: string;
  workspace_id?: string;  // Current workspace ID (optional)
}

export interface ChatEvent {
  thread_id?: string;
  configurable?: {
    thread_id?: string;
  };
  __interrupt__?: boolean;
  value?: string | any;
  [key: string]: any;
}

export type ChatEventCallback = (event: ChatEvent) => void;

/**
 * Chat 스트림 시작
 * 
 * @param request - 채팅 요청 데이터
 * @param onEvent - 이벤트 콜백 함수
 * @returns AbortController (스트림 취소용)
 */
export async function startChatStream(
  request: ChatStreamRequest,
  onEvent: ChatEventCallback
): Promise<AbortController> {
  const baseURL = getClientBaseURL();
  const headers = await getAuthHeaders();
  
  const abortController = new AbortController();
  
  try {
    const response = await fetch(`${baseURL}/agent/chat/stream`, {
      method: 'POST',
      headers,
      body: JSON.stringify(request),
      signal: abortController.signal,
    });

    if (!response.ok) {
      throw new Error(`서버 오류가 발생했습니다: ${response.statusText}`);
    }

    const reader = response.body?.getReader();
    if (!reader) {
      throw new Error('Response body가 없습니다');
    }

    const decoder = new TextDecoder();
    let buffer = '';

    // 스트림 읽기
    const readStream = async () => {
      try {
        while (true) {
          const { done, value } = await reader.read();
          
          if (done) {
            break;
          }

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = line.slice(6);
              
              if (data === '[DONE]') {
                onEvent({ __done__: true } as ChatEvent);
                return;
              }

              try {
                const event: ChatEvent = JSON.parse(data);
                onEvent(event);
              } catch (e) {
                console.error('JSON 파싱 오류:', e, 'raw:', data);
              }
            }
          }
        }
      } catch (error: any) {
        if (error.name !== 'AbortError') {
          throw error;
        }
      }
    };

    // 비동기로 스트림 읽기 시작 (await 하지 않음)
    readStream().catch((error) => {
      if (error.name !== 'AbortError') {
        console.error('스트림 읽기 오류:', error);
        onEvent({ error: error.message });
      }
    });
  } catch (error: any) {
    if (error.name !== 'AbortError') {
      throw error;
    }
  }

  return abortController;
}

/**
 * Interrupt 재개
 * 
 * @param request - 재개 요청 데이터
 * @param onEvent - 이벤트 콜백 함수
 * @returns AbortController (스트림 취소용)
 */
export async function resumeChatStream(
  request: ChatResumeRequest,
  onEvent: ChatEventCallback
): Promise<AbortController> {
  const baseURL = getClientBaseURL();
  const headers = await getAuthHeaders();
  
  const abortController = new AbortController();
  
  try {
    const response = await fetch(`${baseURL}/agent/chat/resume`, {
      method: 'POST',
      headers,
      body: JSON.stringify(request),
      signal: abortController.signal,
    });

    if (!response.ok) {
      throw new Error(`서버 오류가 발생했습니다: ${response.statusText}`);
    }

    const reader = response.body?.getReader();
    if (!reader) {
      throw new Error('Response body가 없습니다');
    }

    const decoder = new TextDecoder();
    let buffer = '';

    // 스트림 읽기
    const readStream = async () => {
      try {
        while (true) {
          const { done, value } = await reader.read();
          
          if (done) {
            break;
          }

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = line.slice(6);
              
              if (data === '[DONE]') {
                onEvent({ __done__: true } as ChatEvent);
                return;
              }

              try {
                const event: ChatEvent = JSON.parse(data);
                onEvent(event);
              } catch (e) {
                console.error('JSON 파싱 오류:', e);
              }
            }
          }
        }
      } catch (error: any) {
        if (error.name !== 'AbortError') {
          throw error;
        }
      }
    };

    // 비동기로 스트림 읽기 시작
    readStream().catch((error) => {
      if (error.name !== 'AbortError') {
        console.error('스트림 읽기 오류:', error);
        onEvent({ error: error.message });
      }
    });
  } catch (error: any) {
    if (error.name !== 'AbortError') {
      throw error;
    }
  }

  return abortController;
}

