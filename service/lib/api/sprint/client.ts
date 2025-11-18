import { Sprint } from "@/types/sprint";
import apiClient from "../client";

/**
 * 스프린트 목록 조회
 * @param workspaceId - 워크스페이스 ID
 * @param projectId - 프로젝트 ID
 * @returns 스프린트 목록
 */
export const getSprints = async (workspaceId: string, projectId: string) => {
  const response = await apiClient.get<Sprint[]>(`/api/workspaces/${workspaceId}/projects/${projectId}/sprints`);
  return response.data;
}