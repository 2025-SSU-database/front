"use client";

import { useMemo, useRef, useState } from "react";
import type { ChatModelAdapter } from "@assistant-ui/react";
import { getSession } from "next-auth/react";
import axios from "axios";

function getClientBaseURL(): string {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

  // HTTP인 경우 프록시 경로 사용 (브라우저는 같은 도메인으로 요청)
  if (apiUrl.startsWith('http://')) {
    return '/api-proxy';
  }

  // HTTPS인 경우 직접 사용
  return apiUrl;
}

// Create thread helper
async function createThread(accessToken: string): Promise<string> {
  const baseURL = getClientBaseURL();
  const response = await axios.post(
    `${baseURL}/agent/threads`,
    { metadata: {} },
    {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  return response.data.thread_id;
}

export function useAssistantAdapter(): ChatModelAdapter {
  const threadIdRef = useRef<string | null>(null);
  const runIdRef = useRef<string | null>(null);

  return useMemo(
    () => ({
      async *run({ messages, abortSignal }) {

        const session = await getSession();
        if (!session?.accessToken) {
          throw new Error("No access token found. Please log in.");
        }

        const accessToken = session.accessToken as string;

        if (!threadIdRef.current) {
          threadIdRef.current = await createThread(accessToken);
        }

        runIdRef.current = (typeof crypto !== "undefined" && crypto.randomUUID)
          ? crypto.randomUUID()
          : `${Date.now()}`;

        const stream = await fetch(
          `/api/agent/threads/${threadIdRef.current}/runs/stream`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${accessToken}`,
            },
            body: JSON.stringify({
              assistant_id: "default",
              input: {
                messages: messages,
              },
            }),
            signal: abortSignal,
          }
        );

        const buildToolCallContent = (tc: any) => ({
          type: "tool-call",
          toolCallId: tc.id,
          toolName: tc.name,
          args: {
            ...(tc.args || {}),
            threadId: threadIdRef.current,
            runId: runIdRef.current,
            toolCallId: tc.id,
          },
        });

        let content = ""
        const toolCllas: any[] = [];

        for await (const chunk of stream) {
          const delta = chunk.choices[0]?.delta;

        }

        try {
          while (true) {
            const { done, value } = await stream.body?.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split("\n");
            buffer = lines.pop() || "";

            for (const line of lines) {
              if (!line.trim()) continue;

              // Log all events for debugging
              if (line.startsWith("event: ")) {
                console.log("Stream event:", line.slice(7));
              }

              if (!line.startsWith("data: ")) continue;

              try {
                const data = JSON.parse(line.slice(6));

                // Check for interrupt or other events in data
                if (data.tasks || data.next) {
                  console.log("Graph interrupt/update:", data);

                  const toolCalls = data.tool_calls || [];
                  const interactiveCalls = toolCalls.filter(
                    (tc: any) =>
                      tc.name === "request_workspace_selection" ||
                      tc.name === "request_project_selection"
                  );

                  if (interactiveCalls.length) {
                    yield {
                      content: interactiveCalls.map(buildToolCallContent),
                    };
                    continue;
                  }

                  if (data.type === "tool_approval" && toolCalls.length) {
                    yield {
                      content: toolCalls.map(buildToolCallContent),
                    };

                    yield {
                      content: [{
                        type: "tool-call",
                        toolCallId: `approval-${Date.now()}`,
                        toolName: "request_approval",
                        args: {
                          toolCalls,
                          threadId: threadIdRef.current,
                          runId: runIdRef.current,
                        }
                      }]
                    };
                  }
                }

                // Handle message chunks from backend
                if (data.type === "ai") {
                  if (data.content) {
                    fullText += data.content;
                  }

                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  const content: any[] = [];
                  if (fullText) {
                    content.push({ type: "text", text: fullText });
                  }

                  if (data.tool_calls) {
                    for (const tc of data.tool_calls) {
                      content.push(buildToolCallContent(tc));
                    }
                  }

                  // Yield in assistant-ui expected format
                  if (content.length > 0) {
                    yield {
                      content: content,
                    };
                  }
                }
              } catch (e) {
                console.error("Failed to parse SSE data:", e);
              }
            }
          }
        } catch (e) {
          console.error("Stream error:", e);
        } finally {
          reader.releaseLock();
        }
      },
    }),
    []
  );
}
