'use client'

import { createContext, useContext, useState, useCallback, useRef, useEffect, ReactNode } from 'react';
import { ChatMessage } from '@/hooks/chat/useChatStream';

interface ChatContextType {
  messages: ChatMessage[];
  threadId: string | null;
  isStreaming: boolean;
  currentInterrupt: boolean;
  error: string | null;
  setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  setThreadId: React.Dispatch<React.SetStateAction<string | null>>;
  setIsStreaming: React.Dispatch<React.SetStateAction<boolean>>;
  setCurrentInterrupt: React.Dispatch<React.SetStateAction<boolean>>;
  setError: React.Dispatch<React.SetStateAction<string | null>>;
  clearMessages: () => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export const ChatContextProvider = ({ children }: { children: ReactNode }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [threadId, setThreadId] = useState<string | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [currentInterrupt, setCurrentInterrupt] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const clearMessages = useCallback(() => {
    setMessages([]);
    setThreadId(null);
    setCurrentInterrupt(false);
    setError(null);
  }, []);

  return (
    <ChatContext.Provider
      value={{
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
      }}
    >
      {children}
    </ChatContext.Provider>
  );
};

export const useChatContext = () => {
  const context = useContext(ChatContext);
  if (context === undefined) {
    throw new Error('useChatContext must be used within a ChatContextProvider');
  }
  return context;
};

