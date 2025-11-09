'use client'

import { useState } from "react"
import { useRouter } from "next/navigation"
import { CircleArrowUp } from "lucide-react"

type ChatMode = 'home' | 'project' | 'backlog' | 'sprint' | 'docs'

interface NavigationSuggestion {
  message: string
  targetPath: string
  label: string
}

interface ChatInputProps {
  mode: ChatMode
  disable: boolean
  handleSubmit: () => void
}

export const ChatInput = ({ 
  mode, 
  handleSubmit, 
  disable 
}: ChatInputProps) => {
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

  const handleNavigate = () => {
    if (navigationSuggestion) {
      router.push(navigationSuggestion.targetPath)
      setNavigationSuggestion(null)
      setInput('')
    }
  }

  return (
    <div className="w-full">
      <div className="w-full flex flex-row items-center border-2 border-gray-500 rounded-full px-5 py-3">
        <input 
          type="text" 
          className="flex-1 outline-none bg-transparent" 
          placeholder={placeholders[mode]}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && !disable && handleSubmit()}
          disabled={disable}
        />
        <div 
          className={`cursor-pointer ${disable ? 'text-gray-500 cursor-not-allowed' : 'text-black'}`}
          onClick={handleSubmit}
        >
          <CircleArrowUp size={24} />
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