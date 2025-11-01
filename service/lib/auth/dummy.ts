import { dummyUsers } from '@/lib/dummy/dummy-users';
import type { User } from 'next-auth';
import type { Organization } from '@/types/organization';

/**
 * localhost 환경에서 사용할 더미 사용자 정보
 */
export function getDummyUser(): User {
  // 첫 번째 더미 사용자 반환
  return {
    id: dummyUsers[0].id,
    email: dummyUsers[0].email,
    name: dummyUsers[0].name,
    image: dummyUsers[0].avatar,
  };
}

/**
 * localhost 환경에서 사용할 더미 워크스페이스 정보
 */
export function getDummyWorkspace(): Organization {
  return {
    id: 'acme-id',
    subdomain: 'acme',
    name: 'ACME Workspace',
  };
}

/**
 * 사용자 정보를 기반으로 워크스페이스 조회
 * localhost 환경에서는 더미 워크스페이스 반환
 * dev/prod 환경에서는 실제 API 호출 (추후 구현)
 */
export async function fetchUserWorkspace(
  accessToken?: string
): Promise<Organization | null> {
  const { isLocalhostEnv } = await import('@/lib/utils/env');
  
  // localhost 환경에서는 더미 워크스페이스 반환
  if (isLocalhostEnv()) {
    return getDummyWorkspace();
  }
  
  // dev/prod 환경에서는 실제 API 호출
  // TODO: 백엔드 API 연동
  // const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
  // const response = await fetch(`${apiUrl}/api/user/workspace`, {
  //   headers: {
  //     Authorization: `Bearer ${accessToken}`,
  //   },
  // });
  // 
  // if (!response.ok) {
  //   return null;
  // }
  // 
  // return await response.json();
  
  // 임시로 더미 워크스페이스 반환
  return getDummyWorkspace();
}

