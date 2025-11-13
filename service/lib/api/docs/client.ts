import { Doc } from "@/types/doc";
import apiClient from "../client";

export const getDocs = async (workspaceId: string, projectId: string) => {
  const response = await apiClient.get<Doc[]>(`/api/workspaces/${workspaceId}/projects/${projectId}/docs`);
  return response.data;
}