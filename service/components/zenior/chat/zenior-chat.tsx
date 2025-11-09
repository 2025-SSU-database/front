'use client'

import { ScrollArea } from "@/components/ui/scroll-area"
import { CircleArrowUp } from "lucide-react"
import { useState } from "react"

interface ZeniorChatProps {
}

export const ZeniorChat = ({  }: ZeniorChatProps) => {
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState([
    { type: 'user', text: '오늘 주요 업무 사항 알려줘' },
    { type: 'system', text: 'OO님의 오늘 주요 업무사항을 파악 중이에요.' },
    { type: 'loading', text: '스프린트 확인 중...' },
    { type: 'loading', text: '우선 순위 확인 중...' },
    { type: 'system', text: '오늘 주요 업무사항을 파악했어요. 이번주 Week4 스프린트에서 남은 백로그를 처리해야해요.' }
  ])

  const handleSubmit = () => {
    if (input.trim()) {
      // Handle submit logic
      setInput('')
    }
  }

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Messages */}
      <ScrollArea className="flex-1 min-h-0">
        <div className="p-4 space-y-3">
          {messages.map((message, idx) => (
            <div 
              key={idx}
              className="animate-in fade-in slide-in-from-bottom-2 duration-300"
              style={{ animationDelay: `${idx * 50}ms` }}
            >
              {message.type === 'user' && (
                <div className="flex justify-end py-1">
                  <div className="bg-white border border-gray-200 rounded-lg px-3 py-2.5 max-w-[85%] transition-all hover:shadow-md">
                    <p className="text-[14px] text-black leading-normal">{message.text}</p>
                  </div>
                </div>
              )}
              {message.type === 'system' && (
                <div className="flex justify-start py-1">
                  <p className="text-[14px] text-black leading-normal max-w-[90%] transition-all">{message.text}</p>
                </div>
              )}
              {message.type === 'loading' && (
                <div className="bg-[#ececec] rounded-lg px-3 py-2.5 w-full transition-all animate-pulse">
                  <p className="text-[14px] text-black leading-normal">{message.text}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </ScrollArea>

      {/* Input */}
      <div className="p-4 border-t flex-shrink-0">
        <div className="w-full flex items-center border-2 border-[rgba(0,0,0,0.2)] rounded-full px-5 py-3 hover:border-[rgba(0,0,0,0.3)] focus-within:border-[rgba(0,0,0,0.4)] transition-all duration-200">
          <input 
            type="text" 
            className="flex-1 outline-none bg-transparent text-[14px] placeholder:text-[#9b9b9b] transition-all" 
            placeholder="Ask to zenior"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
          />
          <button 
            className="cursor-pointer text-gray-600 hover:text-black hover:scale-110 active:scale-95 transition-all duration-200 flex-shrink-0"
            onClick={handleSubmit}
          >
            <CircleArrowUp size={24} />
          </button>
        </div>
      </div>
    </div>
  )
}