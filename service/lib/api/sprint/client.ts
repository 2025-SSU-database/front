import { Sprint, CreateSprintPayload } from "@/types/sprint";
import apiClient from "../client";

/**
 * 스프린트 생성
 * @param workspaceId - 워크스페이스 ID
 * @param projectId - 프로젝트 ID
 * @param payload - 스프린트 생성 페이로드
 * @returns 생성된 스프린트
 */
export const createSprint = async (workspaceId: string, projectId: string, payload: CreateSprintPayload): Promise<Sprint> => {
  const response = await apiClient.post<Sprint>(`/api/workspaces/${workspaceId}/projects/${projectId}/sprints`, payload);
  return response.data;
}

export const getSprints = async (workspaceId: string, projectId: string): Promise<Sprint[]> => {
  const response = await apiClient.get<Sprint[]>(`/api/workspaces/${workspaceId}/projects/${projectId}/sprints`);
  return response.data;
}