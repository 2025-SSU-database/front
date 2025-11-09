'use client'

import { ResizablePanel } from "@/components/ui/resizable"
import { ZeniorChat } from "./zenior-chat"
import { ZeniorChatHeader } from "./zeniro-chat-header"
import { useState } from "react"

interface ZeniorPanelProps {
  toggleChatPosition: () => void
}

export const ZeniorPanel = ({ toggleChatPosition }: ZeniorPanelProps) => {
  const [isOpen, setIsOpen] = useState(false)

  const toggleZenior = () => {
    setIsOpen(prev => !prev)
  }

  return (
    <ResizablePanel
      defaultSize={isOpen ? 25 : 5}
      minSize={isOpen ? 20 : 5}
      maxSize={isOpen ? 35 : 5}
      className="overflow-hidden bg-white border-r border-gray-200 p-2 flex flex-col transition-all duration-300 ease-in-out"
      style={isOpen ? { minWidth: '400px', maxWidth: '500px' } : { minWidth: '60px', maxWidth: '60px' }}
    >
      <ZeniorChatHeader isOpen={isOpen} toggleZenior={toggleZenior} toggleChatPosition={toggleChatPosition} />
      <div 
        className={`flex-1 transition-all duration-300 ease-in-out ${
          isOpen 
            ? 'opacity-100 transform translate-x-0' 
            : 'opacity-0 transform -translate-x-4 pointer-events-none'
        }`}
      >
        {isOpen && <ZeniorChat />}
      </div>
    </ResizablePanel>
  )
}