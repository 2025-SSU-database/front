'use client'

import { CircleArrowUp, Loader2 } from "lucide-react"
import { useState, useEffect, useRef } from "react"
import { useChatStream } from "@/hooks/chat/useChatStream"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { useAppGlobalContext } from "@/context/AppGlobalContext"

export const ZeniorChat = () => {
  const [input, setInput] = useState('')
  const router = useRouter()
  const { selectedWorkspaceID, workspaceId } = useAppGlobalContext()
  const currentWorkspaceId = selectedWorkspaceID || workspaceId
  const {
    messages,
    isStreaming,
    currentInterrupt,
    sendMessage,
    resumeInterrupt,
    error,
  } = useChatStream()
  
  // 현재 interrupt 타입 확인
  const currentInterruptMessage = [...messages].reverse().find(
    (msg) => msg.type === 'assistant' && msg.interruptType
  )
  const interruptType = currentInterruptMessage?.interruptType
  
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const scrollContainerRef = useRef<HTMLDivElement>(null)

  // 메시지가 추가될 때마다 스크롤을 맨 아래로
  useEffect(() => {
    if (scrollContainerRef.current && messagesEndRef.current) {
      scrollContainerRef.current.scrollTo({
        top: scrollContainerRef.current.scrollHeight,
        behavior: 'smooth'
      })
    }
  }, [messages, isStreaming])

  const handleSubmit = async () => {
    const message = input.trim()
    if (!message) return

    setInput('')

    // interrupt 상태이고 스트리밍 중이 아닐 때만 resume 호출
    if (currentInterrupt && !isStreaming) {
      await resumeInterrupt(message)
    } else {
      await sendMessage(message)
    }
  }
  
  // 승인형 interrupt 처리
  const handleApprove = async () => {
    if (currentInterrupt && !isStreaming) {
      await resumeInterrupt("yes")
    }
  }
  
  const handleCancel = async () => {
    if (currentInterrupt && !isStreaming) {
      await resumeInterrupt("no")
    }
  }
  
  // 프로젝트 이동 처리
  useEffect(() => {
    const handleNavigate = (event: CustomEvent<{ projectId: string }>) => {
      const { projectId } = event.detail
      // 프로젝트 페이지로 이동 (workspaceId 필요)
      if (currentWorkspaceId) {
        router.push(`/workspace/${currentWorkspaceId}/project/${projectId}`)
      } else {
        console.warn('워크스페이스 ID가 없어 프로젝트로 이동할 수 없습니다.')
      }
    }
    
    window.addEventListener('navigateToProject', handleNavigate as EventListener)
    return () => {
      window.removeEventListener('navigateToProject', handleNavigate as EventListener)
    }
  }, [router, currentWorkspaceId])

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Messages */}
      <div ref={scrollContainerRef} className="flex-1 min-h-0 overflow-y-auto">
        <div className="p-4 space-y-3">
          {messages.length === 0 && (
            <div className="flex justify-center items-center h-full text-gray-400 text-sm">
              메시지를 입력하여 대화를 시작하세요
            </div>
          )}
          {messages.map((message, idx) => (
            <div 
              key={idx}
              className="animate-in fade-in slide-in-from-bottom-2 duration-300"
              style={{ animationDelay: `${idx * 50}ms` }}
            >
              {message.type === 'user' && (
                <div className="flex justify-end py-1">
                  <div className="bg-white border border-gray-200 rounded-lg px-3 py-2.5 max-w-[85%] transition-all hover:shadow-md">
                    <p className="text-[14px] text-black leading-normal whitespace-pre-wrap break-words">{message.text}</p>
                  </div>
                </div>
              )}
              {message.type === 'assistant' && (
                <div className="flex flex-col justify-start py-1 gap-2">
                  <p className="text-[14px] text-black leading-normal max-w-[90%] whitespace-pre-wrap break-words">{message.text}</p>
                  {/* 프로젝트 이동 버튼 */}
                  {message.projectId && currentWorkspaceId && (
                    <Button
                      onClick={() => router.push(`/workspace/${currentWorkspaceId}/project/${message.projectId}`)}
                      className="w-fit text-sm"
                      variant="default"
                    >
                      프로젝트로 이동
                    </Button>
                  )}
                </div>
              )}
              {message.type === 'system' && (
                <div className="flex justify-start py-1">
                  <p className="text-[14px] text-black leading-normal max-w-[90%] transition-all whitespace-pre-wrap break-words">{message.text}</p>
                </div>
              )}
              {message.type === 'loading' && (
                <div className="bg-[#ececec] rounded-lg px-3 py-2.5 w-full transition-all animate-pulse">
                  <p className="text-[14px] text-black leading-normal">{message.text}</p>
                </div>
              )}
            </div>
          ))}
          {isStreaming && (
            <div className="flex justify-start py-1">
              <div className="bg-[#ececec] rounded-lg px-3 py-2.5 inline-flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                <p className="text-[14px] text-black leading-normal">처리 중...</p>
              </div>
            </div>
          )}
          {error && (
            <div className="flex justify-start py-1">
              <div className="bg-red-50 border border-red-200 rounded-lg px-3 py-2.5 max-w-[85%]">
                <p className="text-[14px] text-red-600 leading-normal">{error}</p>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input */}
      <div className="p-4 border-t flex-shrink-0">
        {/* 승인형 interrupt인 경우 Accept/Cancel 버튼 표시 */}
        {currentInterrupt && interruptType === 'approval' && !isStreaming && (
          <div className="flex gap-2 mb-3">
            <Button
              onClick={handleApprove}
              className="flex-1"
              variant="default"
            >
              승인
            </Button>
            <Button
              onClick={handleCancel}
              className="flex-1"
              variant="outline"
            >
              취소
            </Button>
          </div>
        )}
        
        {/* 입력란 (항상 표시) */}
        <div className="w-full flex items-center border-2 border-[rgba(0,0,0,0.2)] rounded-full px-5 py-3 hover:border-[rgba(0,0,0,0.3)] focus-within:border-[rgba(0,0,0,0.4)] transition-all duration-200">
          <input 
            type="text" 
            className="flex-1 outline-none bg-transparent text-[14px] placeholder:text-[#9b9b9b] transition-all" 
            placeholder={currentInterrupt && interruptType === 'input' ? "응답을 입력하세요..." : "Ask to zenior"}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSubmit()}
            disabled={isStreaming && !currentInterrupt}
          />
          <button 
            className="cursor-pointer text-gray-600 hover:text-black hover:scale-110 active:scale-95 transition-all duration-200 flex-shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={handleSubmit}
            disabled={isStreaming && !currentInterrupt}
          >
            {isStreaming && !currentInterrupt ? (
              <Loader2 className="w-6 h-6 animate-spin" />
            ) : (
              <CircleArrowUp size={24} />
            )}
          </button>
        </div>
      </div>
    </div>
  )
}