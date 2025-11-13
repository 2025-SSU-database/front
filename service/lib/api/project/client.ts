import apiClient from "../client";
import { Project, ProjectCreatePayload, ProjectUpdatePayload } from "@/types/project";

/**
 * 프로젝트 목록 조회
 * 
 * @param workspaceId - 워크스페이스 ID
 * @returns 프로젝트 목록
 */
export const getProjects = async (workspaceId: string) => {
  const response = await apiClient.get<Project[]>(`/api/workspaces/${workspaceId}/projects`);
  return response.data;
}

/**
 * 프로젝트 조회
 * 
 * @param workspaceId - 워크스페이스 ID
 * @param projectId - 프로젝트 ID
 * @returns 프로젝트
 */
export const getProject = async (workspaceId: string, projectId: string) => {
  const response = await apiClient.get<Project>(`/api/workspaces/${workspaceId}/projects/${projectId}`);
  return response.data;
}

/**
 * 프로젝트 업데이트
 * 
 * @param workspaceId - 워크스페이스 ID
 * @param projectId - 프로젝트 ID
 * @param payload - 프로젝트 업데이트 페이로드
 * @returns 프로젝트
 */
export const updateProject = async (workspaceId: string, projectId: string, payload: ProjectUpdatePayload): Promise<Project> => {
  const response = await apiClient.patch<Project>(`/api/workspaces/${workspaceId}/projects/${projectId}`, payload);
  return response.data;
}

/**
 * 프로젝트 삭제
 * 
 * @param workspaceId - 워크스페이스 ID
 * @param projectId - 프로젝트 ID
 * @returns 프로젝트
 */
export const deleteProject = async (workspaceId: string, projectId: string): Promise<void> => {
  await apiClient.delete<void>(`/api/workspaces/${workspaceId}/projects/${projectId}`);
}

/**
 * 프로젝트 생성
 * 
 * @param workspaceId - 워크스페이스 ID
 * @param payload - 프로젝트 생성 페이로드
 * @returns 프로젝트
 */
export const createProject = async (workspaceId: string, payload: ProjectCreatePayload): Promise<Project> => {
  const response = await apiClient.post<Project>(`/api/workspaces/${workspaceId}/projects`, payload);
  return response.data;
}