"use client";

import {
  Thread as AssistantThread,
  makeAssistantToolUI,
  useAssistantRuntime
} from "@assistant-ui/react";
import { makeMarkdownText } from "@assistant-ui/react-markdown";
import { useSession } from "next-auth/react";
import { ToolApproval } from "./tool-approval";
import { WorkspaceSelector } from "./workspace-selector";
import { ProjectSelector } from "./project-selector";

async function resumeRunWithPayload({
  threadId,
  runId,
  accessToken,
  payload,
  runtime,
}: {
  threadId?: string | null;
  runId?: string | null;
  accessToken?: string | null;
  payload: Record<string, unknown>;
  runtime: ReturnType<typeof useAssistantRuntime>;
}) {
  if (!threadId) {
    throw new Error("Missing thread identifier");
  }

  if (!runtime) {
    throw new Error("Missing runtime");
  }

  const headers: HeadersInit = {
    "Content-Type": "application/json",
  };

  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  const response = await fetch(
    `/api/agent/threads/${threadId}/runs/${runId || "latest"}/resume`,
    {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
    }
  );

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || "Failed to resume run");
  }

  const reader = response.body?.getReader();
  if (!reader) return;

  const decoder = new TextDecoder();
  let fullText = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    const chunk = decoder.decode(value, { stream: true });
    const lines = chunk.split("\n");

    for (const line of lines) {
      if (!line.startsWith("data: ")) continue;

      const raw = line.slice(6);
      if (!raw.trim()) continue;
      try {
        const data = JSON.parse(raw);
        if (data.type === "ai" && data.content) {
          if (typeof data.content === "string") {
            fullText += data.content;
          } else if (Array.isArray(data.content)) {
            fullText += data.content
              .map((part) => {
                if (typeof part === "string") return part;
                if (typeof part === "object" && part !== null && "text" in part) {
                  return (part as { text?: string }).text || "";
                }
                return "";
              })
              .join("");
          }
        }
      } catch (error) {
        console.error("Error parsing resume chunk", error);
      }
    }
  }

  if (fullText.trim()) {
    runtime.thread.append({
      role: "assistant",
      content: [{ type: "text", text: fullText.trim() }],
    });
  }
}

const RequestApprovalTool = makeAssistantToolUI({
  toolName: "request_approval",
  render: ({ args }) => {
    const { data: session } = useSession();
    const runtime = useAssistantRuntime();

    return (
      <ToolApproval
        toolCalls={args.toolCalls as any}
        onApprove={async () => {
          if (!session?.accessToken || !args.threadId) return;

          try {
            await resumeRunWithPayload({
              threadId: args.threadId as string,
              runId: (args.runId as string) || "latest",
              accessToken: session.accessToken as string,
              payload: {
                resume: {
                  type: "tool_approval",
                  decision: "approve",
                  tool_calls: args.toolCalls,
                },
                tool_calls: args.toolCalls,
              },
              runtime,
            });
          } catch (e) {
            console.error(e);
          }
        }}
        onReject={async (reason) => {
          // Handle rejection - maybe cancel the run?
        }}
      />
    );
  },
});

const RequestWorkspaceSelectionTool = makeAssistantToolUI({
  toolName: "request_workspace_selection",
  render: ({ args, addResult }) => {
    const { data: session } = useSession();
    const runtime = useAssistantRuntime();
    const threadId = args.threadId as string | undefined;
    const runId = (args.runId as string) || "latest";

    return (
      <WorkspaceSelector
        onSelect={async (workspaceId) => {
          if (!session?.accessToken || !threadId) {
            throw new Error("세션 또는 스레드 정보가 없습니다.");
          }

          await resumeRunWithPayload({
            threadId,
            runId,
            accessToken: session.accessToken as string,
            payload: {
              resume: {
                type: "workspace_selection",
                workspace_id: workspaceId,
                tool_call_id: args.toolCallId,
              },
              workspace_id: workspaceId,
              tool_call_id: args.toolCallId,
            },
            runtime,
          });

          addResult({ workspaceId });
        }}
      />
    );
  },
});

const RequestProjectSelectionTool = makeAssistantToolUI({
  toolName: "request_project_selection",
  render: ({ args, addResult }) => {
    const { data: session } = useSession();
    const runtime = useAssistantRuntime();
    const threadId = args.threadId as string | undefined;
    const runId = (args.runId as string) || "latest";

    return (
      <ProjectSelector
        workspaceId={args.workspace_id as string}
        onSelect={async (projectId) => {
          if (!session?.accessToken || !threadId) {
            throw new Error("세션 또는 스레드 정보가 없습니다.");
          }

          await resumeRunWithPayload({
            threadId,
            runId,
            accessToken: session.accessToken as string,
            payload: {
              resume: {
                type: "project_selection",
                workspace_id: args.workspace_id,
                project_id: projectId,
                tool_call_id: args.toolCallId,
              },
              workspace_id: args.workspace_id,
              project_id: projectId,
              tool_call_id: args.toolCallId,
            },
            runtime,
          });

          addResult({ projectId });
        }}
      />
    );
  },
});

const MarkdownText = makeMarkdownText();

export function AssistantThreadComponent() {
  return (
    <AssistantThread
      welcome={{
        message: "안녕하세요! 무엇을 도와드릴까요?",
      }}
      assistantMessage={{
        components: {
          Text: MarkdownText,
          ToolFallback: RequestApprovalTool,
        },
      }}
      tools={[RequestApprovalTool, RequestWorkspaceSelectionTool, RequestProjectSelectionTool]}
    />
  );
}
