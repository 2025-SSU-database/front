'use client'

import { ChevronLeft, ChevronRight } from "lucide-react"

interface ZeniorChatRingProps {
  onClick: () => void
  isOpen: boolean
}

export const ZeniorChatRing = ({ onClick, isOpen }: ZeniorChatRingProps) => {
  return (
    <button 
      onClick={onClick}
      className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 transition-all duration-200 cursor-pointer"
    >
      <div className="transition-transform duration-300 ease-in-out">
        {isOpen ? (
          <ChevronLeft size={20} className="animate-in fade-in slide-in-from-right-2" />
        ) : (
          <ChevronRight size={20} className="animate-in fade-in slide-in-from-left-2" />
        )}
      </div>
      <span 
        className={`text-sm font-medium transition-all duration-300 ease-in-out overflow-hidden ${
          isOpen 
            ? 'max-w-[100px] opacity-100' 
            : 'max-w-0 opacity-0'
        }`}
      >
        닫기
      </span>
    </button>
  )
}