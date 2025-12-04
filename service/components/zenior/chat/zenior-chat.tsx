'use client'

import { useAuth } from "@/hooks/auth/useAuth";
import { createThread } from "@/lib/api/chat/create-thread";
import { Thread } from "@/components/assistant-ui/thread";
import { 
  AssistantRuntimeProvider, 
  AssistantTransportConnectionMetadata,
  unstable_createMessageConverter as createMessageConverter,
  useAssistantTransportRuntime,
} from "@assistant-ui/react";
import {
  convertLangChainMessages,
  LangChainMessage,
} from "@assistant-ui/react-langgraph";
import { useEffect, useRef } from "react";
import { SelectWorkspaceTool } from "../tool/select-workspace-tool";
import { SelectProjectTool } from "../tool/select-project-tool";

type State = {
  messages: LangChainMessage[];
};

const LangChainMessageConverter = createMessageConverter(
  convertLangChainMessages,
);

const converter = (
  state: State,
  connectionMetadata: AssistantTransportConnectionMetadata,
) => {
  const optimisticStateMessages = connectionMetadata.pendingCommands.map(
    (c): LangChainMessage[] => {
      if (c.type === "add-message") {
        return [
          {
            type: "human" as const,
            content: [
              {
                type: "text" as const,
                text: c.message.parts
                  .map((p) => (p.type === "text" ? p.text : ""))
                  .join("\n"),
              },
            ],
          },
        ];
      }

      if (c.type === "add-tool-result") {
        return [
          {
            type: "tool" as const,
            tool_call_id: c.toolCallId,
            content: JSON.stringify(c.result),
            name: c.toolName,
            status: "success" as const,
          }
        ]
      }
      
      return [];
    },
  );

  const messages = [...state.messages, ...optimisticStateMessages.flat()];
  return {
    messages: LangChainMessageConverter.toThreadMessages(messages),
    isRunning: connectionMetadata.isSending || false,
  };
};

export const ZeniorChat = () => {
  const { session, isAuthenticated } = useAuth();
  const token = session?.accessToken;

  const threadId = useRef<string | null>(null);

  const runtime = useAssistantTransportRuntime({
    initialState: {
      messages: [],
    },
    api: "/api-proxy/agent/assistant",
    converter,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${session?.accessToken}`,
    },
    body: {
      threadId: threadId.current,
    },
    onResponse: () => {
      console.log("Response received from server");
    },
    onFinish: () => {
      console.log("Conversation completed");
    },
    onError: (error: Error) => {
      console.error("Assistant transport error:", error);
    },
    onCancel: () => {
      console.log("Request cancelled");
    },
  })

  useEffect(() => {
    if (isAuthenticated && !threadId.current && token) {
      console.log("🧵 Creating Thread...");

      createThread(token)
        .then((id) => {
          console.log("✅ Thread Created:", id);
          threadId.current = id;
        })
        .catch(() => {
          console.error("Failed to create thread");
        });
    }
  }, [isAuthenticated, token, threadId]);

  return (
    <div className="h-full flex flex-col overflow-hidden zenior-chat">
      <AssistantRuntimeProvider runtime={runtime}>
        <Thread />
        <SelectWorkspaceTool />
        <SelectProjectTool />
      </AssistantRuntimeProvider>
    </div>
  )
}