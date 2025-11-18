import { useCallback, useRef, useEffect } from 'react';
import { startChatStream, resumeChatStream, ChatEvent, ChatStreamRequest, ChatResumeRequest } from '@/lib/api/chat/client';
import { useChatContext } from '@/context/ChatContext';
import { useAppGlobalContext } from '@/context/AppGlobalContext';

export interface ChatMessage {
  type: 'user' | 'assistant' | 'system' | 'loading';
  text: string;
  timestamp?: Date;
  interruptType?: 'approval' | 'input'; // interrupt 타입
  projectId?: string; // 프로젝트 ID (이동 명령용)
}

export interface UseChatStreamReturn {
  messages: ChatMessage[];
  threadId: string | null;
  isStreaming: boolean;
  currentInterrupt: boolean;
  sendMessage: (message: string) => Promise<void>;
  resumeInterrupt: (response: string) => Promise<void>;
  clearMessages: () => void;
  error: string | null;
}

/**
 * Chat 스트림 Hook
 * 
 * SSE 스트리밍을 사용하여 채팅 기능을 제공합니다.
 * 채팅 상태는 ChatContext를 통해 전역으로 관리됩니다.
 */
export function useChatStream(): UseChatStreamReturn {
  const {
    messages,
    threadId,
    isStreaming,
    currentInterrupt,
    error,
    setMessages,
    setThreadId,
    setIsStreaming,
    setCurrentInterrupt,
    setError,
    clearMessages,
  } = useChatContext();
  
  // 현재 워크스페이스 ID 가져오기
  const { selectedWorkspaceID, workspaceId } = useAppGlobalContext();
  const currentWorkspaceId = selectedWorkspaceID || workspaceId || null;
  
  const abortControllerRef = useRef<AbortController | null>(null);
  const currentMessageRef = useRef<string>('');
  const isStreamingRef = useRef(false);

  // isStreaming 상태를 ref에 동기화
  useEffect(() => {
    isStreamingRef.current = isStreaming;
  }, [isStreaming]);

  // 이벤트 핸들러
  const handleEvent = useCallback((event: ChatEvent) => {
    // 스트림 완료 감지
    if ((event as any).__done__) {
      setIsStreaming(false);
      // 스트림 완료 시 interrupt 상태 리셋 (정상 완료된 경우)
      if (!event.__interrupt__) {
        setCurrentInterrupt(false);
      }
      return;
    }

    // thread_id 추출 (표시하지 않음)
    if (event.thread_id) {
      setThreadId(event.thread_id);
    } else if (event.configurable?.thread_id) {
      setThreadId(event.configurable.thread_id);
    } else if ((event as any).event_type === 'thread_id' && (event as any).thread_id) {
      setThreadId((event as any).thread_id);
    }

    // interrupt 감지 - 명시적인 interrupt 이벤트만 감지
    if (event.__interrupt__) {
      setCurrentInterrupt(true);
      setIsStreaming(false);
      
      // interrupt 타입 파싱
      let interruptType: 'approval' | 'input' | undefined;
      let interruptMessage: string;
      
      if (typeof event.__interrupt__ === 'object' && event.__interrupt__ !== null) {
        // 딕셔너리 형태인 경우
        interruptType = event.__interrupt__.type as 'approval' | 'input';
        interruptMessage = event.__interrupt__.message || JSON.stringify(event.__interrupt__, null, 2);
      } else {
        // 문자열인 경우 (레거시 지원)
        interruptMessage = String(event.__interrupt__);
      }
      
      setMessages((prev) => [
        ...prev,
        { 
          type: 'assistant', 
          text: interruptMessage, 
          timestamp: new Date(),
          interruptType: interruptType
        }
      ]);
      return;
    }

    // 에러 처리
    if (event.error) {
      setError(event.error);
      setIsStreaming(false);
      setMessages((prev) => [
        ...prev,
        { type: 'system', text: `오류: ${event.error}`, timestamp: new Date() }
      ]);
      return;
    }

    // thread_id 이벤트는 표시하지 않음 (추출만 함)
    if ((event as any).event_type === 'thread_id') {
      return;
    }

    // 실제 assistant 응답 추출 시도
    let assistantText: string | null = null;
    
    // 다양한 이벤트 구조에서 텍스트 추출 시도
    if ((event as any).content) {
      const content = (event as any).content;
      assistantText = typeof content === 'string' ? content : String(content);
    } else if ((event as any).text) {
      assistantText = String((event as any).text);
    } else if ((event as any).message) {
      assistantText = String((event as any).message);
    } else if ((event as any).model?.messages) {
      // model.messages 배열에서 content 추출
      const messages = (event as any).model.messages;
      if (Array.isArray(messages)) {
        // 배열의 모든 메시지에서 content 추출
        const contents: string[] = [];
        for (const msg of messages) {
          if (typeof msg === 'string') {
            contents.push(msg);
          } else if (msg?.content) {
            const content = msg.content;
            if (typeof content === 'string' && content.trim()) {
              contents.push(content);
            } else if (typeof content === 'object' && content !== null) {
              // content가 객체인 경우 (예: { type: 'text', text: '...' })
              if (content.text) {
                contents.push(String(content.text));
              } else {
                contents.push(JSON.stringify(content));
              }
            }
          } else if (msg && typeof msg === 'object') {
            // 다른 구조의 메시지 객체
            const text = msg.text || msg.value || JSON.stringify(msg);
            if (text && text !== '') {
              contents.push(String(text));
            }
          }
        }
        if (contents.length > 0) {
          assistantText = contents.join('');
        }
      }
    } else if ((event as any).chunk) {
      assistantText = String((event as any).chunk);
    } else if (event.value && typeof event.value === 'string') {
      assistantText = event.value;
    } else if ((event as any).delta?.content) {
      // delta 구조 지원
      assistantText = String((event as any).delta.content);
    } else if ((event as any).choices?.[0]?.delta?.content) {
      // OpenAI 스타일 구조
      assistantText = String((event as any).choices[0].delta.content);
    }

    // assistant 텍스트가 있으면 표시
    if (assistantText) {
      setMessages((prev) => {
        const lastMessage = prev[prev.length - 1];
        
        // 프로젝트 이동 명령 파싱
        const navigateMatch = assistantText.match(/\[NAVIGATE_TO_PROJECT:([a-f0-9-]+)\]/i);
        const projectId = navigateMatch ? navigateMatch[1] : undefined;
        
        // 이동 명령 제거 (표시하지 않음)
        const cleanText = assistantText.replace(/\[NAVIGATE_TO_PROJECT:[^\]]+\]/gi, '').trim();
        
        // 마지막 메시지가 assistant이고 스트리밍 중이면 누적, 아니면 새로 추가
        if (lastMessage?.type === 'assistant' && isStreamingRef.current) {
          const combinedText = lastMessage.text + cleanText;
          return [
            ...prev.slice(0, -1),
            { 
              type: 'assistant', 
              text: combinedText, 
              timestamp: new Date(),
              projectId: projectId || lastMessage.projectId
            }
          ];
        }
        return [
          ...prev,
          { 
            type: 'assistant', 
            text: cleanText, 
            timestamp: new Date(),
            projectId: projectId
          }
        ];
      });
      
      // 프로젝트 이동 명령이 있으면 처리
      const navigateMatch = assistantText.match(/\[NAVIGATE_TO_PROJECT:([a-f0-9-]+)\]/i);
      if (navigateMatch) {
        const projectId = navigateMatch[1];
        // 전역 이벤트 발생 (컴포넌트에서 처리)
        window.dispatchEvent(new CustomEvent('navigateToProject', { detail: { projectId } }));
      }
      
      return;
    }

    // assistant 텍스트가 없으면 모든 이벤트를 JSON으로 표시 (HTML 파일처럼)
    const eventText = JSON.stringify(event, null, 2);
    
    setMessages((prev) => {
      // 마지막 메시지가 system이고 [EVENT]로 시작하면 업데이트, 아니면 새로 추가
      const lastMessage = prev[prev.length - 1];
      if (lastMessage?.type === 'system' && lastMessage.text.startsWith('[EVENT]')) {
        return [
          ...prev.slice(0, -1),
          { type: 'system', text: `[EVENT]\n${eventText}`, timestamp: new Date() }
        ];
      }
      return [
        ...prev,
        { type: 'system', text: `[EVENT]\n${eventText}`, timestamp: new Date() }
      ];
    });
  }, []);

  // 메시지 전송
  const sendMessage = useCallback(async (message: string) => {
    if (!message.trim() || isStreaming) return;

    // 이전 스트림 취소
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    setError(null);
    // 새로운 메시지 전송 시 interrupt 상태 리셋 (일반 메시지인 경우)
    setCurrentInterrupt(false);
    setIsStreaming(true);
    currentMessageRef.current = message;

    // 사용자 메시지 추가
    setMessages((prev) => [
      ...prev,
      { type: 'user', text: message, timestamp: new Date() }
    ]);

    try {
      const request: ChatStreamRequest = {
        message,
        thread_id: threadId,
      };

      const abortController = await startChatStream(request, handleEvent);
      abortControllerRef.current = abortController;
    } catch (err: any) {
      console.error('메시지 전송 오류:', err);
      setError(err.message || '메시지 전송에 실패했습니다');
      setIsStreaming(false);
      setMessages((prev) => [
        ...prev,
        { type: 'system', text: `오류: ${err.message || '메시지 전송에 실패했습니다'}`, timestamp: new Date() }
      ]);
    }
  }, [threadId, isStreaming, handleEvent]);

  // Interrupt 재개
  const resumeInterrupt = useCallback(async (response: string) => {
    // interrupt 상태가 아니거나 스트리밍 중이면 resume 호출하지 않음
    if (!threadId || !currentInterrupt || isStreaming) {
      // interrupt 상태가 아닌데 resume을 시도한 경우 일반 메시지로 처리
      if (!currentInterrupt) {
        await sendMessage(response);
      }
      return;
    }

    // 이전 스트림 취소
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    setError(null);
    setCurrentInterrupt(false);  // resume 시작 시 interrupt 상태 리셋
    setIsStreaming(true);

    try {
      // 사용자가 "current", "yes", "y", "현재", "예"를 입력한 경우
      // 현재 워크스페이스 ID를 자동으로 전달
      const responseLower = response.trim().toLowerCase();
      const isCurrentWorkspace = responseLower in ["current", "yes", "y", "현재", "예"];
      
      // 워크스페이스 선택 interrupt인 경우에만 workspace_id 전달
      // (승인 interrupt에서는 전달하지 않음)
      // 메시지에서 "워크스페이스" 키워드가 있으면 워크스페이스 선택 interrupt로 간주
      const lastMessage = messages[messages.length - 1];
      const isWorkspaceSelection = lastMessage?.text?.includes("워크스페이스") || 
                                   lastMessage?.text?.includes("workspace");
      
      const request: ChatResumeRequest = {
        thread_id: threadId,
        user_response: response,
        // 워크스페이스 선택 interrupt이고 "current" 등을 입력한 경우에만 workspace_id 전달
        workspace_id: (isWorkspaceSelection && isCurrentWorkspace && currentWorkspaceId) 
          ? currentWorkspaceId 
          : undefined,
      };

      const abortController = await resumeChatStream(request, handleEvent);
      abortControllerRef.current = abortController;
    } catch (err: any) {
      console.error('Interrupt 재개 오류:', err);
      setError(err.message || 'Interrupt 재개에 실패했습니다');
      setIsStreaming(false);
      setMessages((prev) => [
        ...prev,
        { type: 'system', text: `오류: ${err.message || 'Interrupt 재개에 실패했습니다'}`, timestamp: new Date() }
      ]);
    }
  }, [threadId, currentInterrupt, isStreaming, handleEvent, currentWorkspaceId]);

  // 메시지 초기화는 Context의 clearMessages 사용

  // 컴포넌트 언마운트 시 스트림 정리
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  return {
    messages,
    threadId,
    isStreaming,
    currentInterrupt,
    sendMessage,
    resumeInterrupt,
    clearMessages,
    error,
  };
}

