'use client'

import { useState } from "react"
import { useRouter } from "next/navigation"
import { ArrowUp, CircleArrowUp } from "lucide-react"

type ChatMode = 'home' | 'project' | 'backlog' | 'sprint' | 'docs'

interface NavigationSuggestion {
  message: string
  targetPath: string
  label: string
}

interface ChatInputProps {
  mode: ChatMode
  projectId: string
}

export const ChatInput = ({ mode, projectId }: ChatInputProps) => {
  const router = useRouter()
  const [input, setInput] = useState('')
  const [navigationSuggestion, setNavigationSuggestion] = useState<NavigationSuggestion | null>(null)
  
  const placeholders: Record<ChatMode, string> = {
    home: "오늘 할 일은? 프로젝트 상태는?",
    project: "이 프로젝트에 대해 궁금한 점을 물어보세요",
    backlog: "백로그 관련 질문을 입력하세요",
    sprint: "스프린트 관련 질문을 입력하세요",
    docs: "문서 관련 질문을 입력하세요",
  }

  const handleSubmit = async () => {
    if (!input.trim()) return
    
    // TODO: AI API 호출
    // 임시로 간단한 로직으로 페이지 이동 제안 시뮬레이션
    const lowerInput = input.toLowerCase()
    
    if (mode !== 'home' && (lowerInput.includes('전체') || lowerInput.includes('오늘 업무'))) {
      setNavigationSuggestion({
        message: "전체 업무를 확인하려면 Home으로 이동하시겠어요?",
        targetPath: `/projects/${projectId}`,
        label: "Home으로 이동"
      })
    } else if (mode !== 'project' && (lowerInput.includes('프로젝트') || lowerInput.includes('진행률'))) {
      setNavigationSuggestion({
        message: "프로젝트 정보를 확인하려면 Project로 이동하시겠어요?",
        targetPath: `/projects/${projectId}/project`,
        label: "Project로 이동"
      })
    } else {
      // 일반 답변 처리
      console.log(`[${mode}] 질문:`, input)
    }
  }

  const handleNavigate = () => {
    if (navigationSuggestion) {
      router.push(navigationSuggestion.targetPath)
      setNavigationSuggestion(null)
      setInput('')
    }
  }

  return (
    <div className="w-full max-w-[380px]">
      <div className="w-full flex flex-row items-center border-2 border-gray-500 rounded-full px-5 py-3">
        <input 
          type="text" 
          className="flex-1 outline-none" 
          placeholder={placeholders[mode]}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
        />
        <div className="cursor-pointer" onClick={handleSubmit}>
          <CircleArrowUp size={24}/>
        </div>
      </div>
      
      {/* 페이지 이동 제안 UI */}
      {navigationSuggestion && (
        <div className="mt-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
          <p className="text-sm text-gray-700 mb-2">{navigationSuggestion.message}</p>
          <div className="flex gap-2">
            <button
              onClick={handleNavigate}
              className="px-4 py-1.5 bg-blue-500 text-white text-sm rounded-md hover:bg-blue-600"
            >
              {navigationSuggestion.label}
            </button>
            <button
              onClick={() => setNavigationSuggestion(null)}
              className="px-4 py-1.5 bg-gray-200 text-gray-700 text-sm rounded-md hover:bg-gray-300"
            >
              취소
            </button>
          </div>
        </div>
      )}
    </div>
  )
}