import type { Organization } from '@/types/organization';

/**
 * Fallback 더미 워크스페이스 정보
 * 백엔드 API가 준비될 때까지 임시로 사용
 */
export function getDummyWorkspace(): Organization {
  return {
    id: 'workspace-id',
    subdomain: 'workspace',
    name: 'Default Workspace',
  };
}

/**
 * 사용자 정보를 기반으로 워크스페이스 조회
 * 실제 API 호출 (추후 구현)
 */
export async function fetchUserWorkspace(
  accessToken?: string
): Promise<Organization | null> {
  // TODO: 백엔드 API 연동
  // const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
  // try {
  //   const response = await fetch(`${apiUrl}/api/user/workspace`, {
  //     headers: {
  //       Authorization: `Bearer ${accessToken}`,
  //     },
  //   });
  //   
  //   if (!response.ok) {
  //     console.error('Failed to fetch user workspace:', response.statusText);
  //     return null;
  //   }
  //   
  //   const data = await response.json();
  //   return data;
  // } catch (error) {
  //   console.error('Error fetching user workspace:', error);
  //   return null;
  // }
  
  // 임시로 더미 워크스페이스 반환 (백엔드 API 준비 전)
  console.log('Using dummy workspace (API not implemented yet)');
  return getDummyWorkspace();
}

