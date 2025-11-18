import { Backlog, BacklogPayload, BacklogUpdatePayload, CreateBacklogPayload } from "@/types/backlog";
import apiClient from "../client";

export const getProjectBacklogs = async (workspaceId: string, projectId: string) => {
  const response = await apiClient.get<Backlog[]>(`/api/workspaces/${workspaceId}/projects/${projectId}/backlogs`);
  return response.data;
}

export const getBacklog = async (workspaceId: string, projectId: string, backlogId: string) => {
  const response = await apiClient.get<Backlog>(`/api/workspaces/${workspaceId}/projects/${projectId}/backlogs/${backlogId}`);
  return response.data;
}

/**
 * 백로그 생성
 * 
 * @param workspaceId - 워크스페이스 ID
 * @param projectId - 프로젝트 ID
 * @param payload - 백로그 생성 페이로드
 * @returns 백로그
 */
export const createBacklog = async (workspaceId: string, projectId: string, payload: BacklogPayload): Promise<Backlog> => {
  const response = await apiClient.post<Backlog>(`/api/workspaces/${workspaceId}/projects/${projectId}/backlogs`, payload);
  return response.data;
}

/**
 * 백로그 업데이트
 * 
 * @param workspaceId - 워크스페이스 ID
 * @param projectId - 프로젝트 ID
 * @param backlogId - 백로그 ID
 * @param payload - 백로그 업데이트 페이로드
 * @returns 백로그
 */
export const updateBacklog = async (
  workspaceId: string, 
  projectId: string, 
  backlogId: number, 
  payload: Omit<BacklogUpdatePayload, 'id'>
): Promise<Backlog> => {
  const response = await apiClient.patch<Backlog>(
    `/api/workspaces/${workspaceId}/projects/${projectId}/backlogs/${backlogId}`, 
    payload
  );
  return response.data;
}