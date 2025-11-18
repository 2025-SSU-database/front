import { CreateWorkspacePayload, WorkspaceProfile } from '@/types/workspace';
import apiClient from '../client';
import { UpdateWorkspaceProfilePayload } from '@/types/workspace';

/**
 * 클라이언트 사이드에서 사용할 Workspace API
 * 
 * NextAuth 세션을 통해 인증을 처리합니다.
 * 
 * @example
 * ```tsx
 * 'use client';
 * 
 * import { getUserWorkspace } from '@/lib/api/workspace/client';
 * 
 * export default function WorkspaceComponent() {
 *   const [workspace, setWorkspace] = useState<WorkspaceProfile | null>(null);
 *   
 *   useEffect(() => {
 *     getUserWorkspace().then(setWorkspace);
 *   }, []);
 *   
 *   return <div>{workspace?.name}</div>;
 * }
 * ```
 */

/**
 * 사용자의 워크스페이스 정보 조회
 * 
 * @returns 워크스페이스 정보
 */
export const getUserWorkspaces = async (): Promise<WorkspaceProfile[]> => {
  const response = await apiClient.get<WorkspaceProfile[]>('/api/workspaces/my');
  return response.data;
};

export const createWorkspace = async (workspace: CreateWorkspacePayload): Promise<WorkspaceProfile> => {
  const response = await apiClient.post<WorkspaceProfile>('/api/workspaces', workspace);
  return response.data;
};

export const updateWorkspaceProfile = async (workspaceId: string, payload: UpdateWorkspaceProfilePayload): Promise<WorkspaceProfile> => {
  const response = await apiClient.patch<WorkspaceProfile>(`/api/workspaces/${workspaceId}`, payload);
  return response.data;
};