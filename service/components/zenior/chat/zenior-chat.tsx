'use client'

import { AssistantRuntimeProvider, useLocalRuntime } from "@assistant-ui/react"
import { useAssistantAdapter } from "./assistant-adapter"
import { AssistantThreadComponent } from "./assistant-thread"
import "@assistant-ui/react/styles/index.css"

export const ZeniorChat = () => {
  const adapter = useAssistantAdapter()
  const runtime = useLocalRuntime(adapter)

  return (
    <div className="h-full flex flex-col overflow-hidden">
      <AssistantRuntimeProvider runtime={runtime}>
        <div className="flex-1 min-h-0 overflow-hidden">
          <AssistantThreadComponent />
        </div>
      </AssistantRuntimeProvider>
    </div>
  )
}