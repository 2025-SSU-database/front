import { createServerApiClient } from '../client';
import type { WorkspaceProfile } from '@/types/workspace';

/**
 * 서버 사이드에서 사용할 Workspace API
 * 
 * Access Token을 헤더에 포함하여 백엔드 API를 호출합니다.
 * 
 * @example
 * ```tsx
 * import { getAccessToken } from '@/lib/auth/server';
 * import { getUserWorkspace } from '@/lib/api/workspace/server';
 * 
 * export default async function Page() {
 *   const accessToken = await getAccessToken();
 *   const workspace = await getUserWorkspace(accessToken);
 *   return <div>{workspace?.name}</div>;
 * }
 * ```
 */

/**
 * 사용자의 워크스페이스 정보 조회
 * 
 * @param accessToken - Access Token (Bearer 토큰)
 * @returns 워크스페이스 정보 또는 null
 */
export const getUserWorkspace = async (
  accessToken?: string
): Promise<WorkspaceProfile | null> => {
  if (!accessToken) {
    console.error('No access token provided');
    return null;
  }

  try {
    const apiClient = createServerApiClient(accessToken);
    const response = await apiClient.get<WorkspaceProfile>('/api/workspaces/my');
    return response.data;
  } catch (error) {
    console.error('Error fetching user workspace:', error);
    return null;
  }
}

