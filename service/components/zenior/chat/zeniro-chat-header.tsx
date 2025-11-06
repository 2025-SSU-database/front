import { ArrowLeftRight } from "lucide-react"
import { ZeniorChatRing } from "./zenior-chat-ring"

interface ZeniorChatHeaderProps {
  isOpen: boolean
  toggleZenior: () => void
  toggleChatPosition: () => void
}
export const ZeniorChatHeader = ({ 
  isOpen, 
  toggleZenior,
  toggleChatPosition,
}: ZeniorChatHeaderProps) => {
  return (
    <div className="flex items-center justify-between mb-2">
      <div>
        <ZeniorChatRing onClick={toggleZenior} isOpen={isOpen}/>
      </div>
      <div 
        className={`cursor-pointer hover:opacity-70 transition-all duration-300 ease-in-out ${
          isOpen 
            ? 'opacity-100 translate-x-0' 
            : 'opacity-0 translate-x-4 pointer-events-none'
        }`}
        onClick={toggleChatPosition}
      >
        <ArrowLeftRight/>
      </div>
    </div>
  )
}