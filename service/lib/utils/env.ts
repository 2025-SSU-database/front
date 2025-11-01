/**
 * 환경 설정 유틸리티
 * 
 * 환경별 설정:
 * - localhost: 앱만 실행, 인증 없음, 더미 데이터 사용, Redis 비활성화
 * - dev (zenior.test): Docker Compose로 실행, HTTPS, 인증 가능, Redis 활성화
 * - prod (zenior.me): 배포 환경, HTTPS, 인증 가능, Redis 활성화
 */

export type AppEnv = 'localhost' | 'dev' | 'prod';

/**
 * 현재 앱 환경 반환
 * APP_ENV 환경 변수로 설정하며, 없으면 NODE_ENV 기반으로 추론
 */
export function getAppEnv(): AppEnv {
  const appEnv = process.env.APP_ENV as AppEnv;
  
  if (appEnv && ['localhost', 'dev', 'prod'].includes(appEnv)) {
    return appEnv;
  }
  
  // APP_ENV가 없으면 NODE_ENV 기반으로 추론
  if (process.env.NODE_ENV === 'production') {
    return 'prod';
  }
  
  // 기본값은 localhost (개발 환경)
  return 'localhost';
}

/**
 * 현재 환경이 localhost인지 확인
 */
export function isLocalhostEnv(): boolean {
  return getAppEnv() === 'localhost';
}

/**
 * 현재 환경이 개발 환경(dev)인지 확인
 */
export function isDevEnv(): boolean {
  return getAppEnv() === 'dev';
}

/**
 * 현재 환경이 프로덕션 환경인지 확인
 */
export function isProdEnv(): boolean {
  return getAppEnv() === 'prod';
}

/**
 * 인증이 활성화되어 있는지 확인
 * localhost 환경에서는 인증이 비활성화됨
 */
export function isAuthEnabled(): boolean {
  console.log(isLocalhostEnv() ? "[warn] This envinorment is local. NOT FOR PRODUCTION OR STAGING" : "");
  return !isLocalhostEnv();
}

/**
 * Redis가 활성화되어 있는지 확인
 * localhost 환경에서는 Redis가 비활성화됨
 */
export function isRedisEnabled(): boolean {
  return !isLocalhostEnv();
}

/**
 * 현재 환경의 루트 도메인 반환
 */
export function getRootDomain(): string {
  const env = getAppEnv();
  
  switch (env) {
    case 'localhost':
      const port = process.env.PORT || process.env.NEXT_PUBLIC_PORT || '3000';
      return `localhost:${port}`;
    case 'dev':
      return process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'zenior.test';
    case 'prod':
      return 'zenior.me';
    default:
      const defaultPort = process.env.PORT || process.env.NEXT_PUBLIC_PORT || '3000';
      return `localhost:${defaultPort}`;
  }
}

/**
 * 현재 환경의 프로토콜 반환
 */
export function getProtocol(): 'http' | 'https' {
  const env = getAppEnv();
  
  switch (env) {
    case 'localhost':
      return 'http';
    case 'dev':
    case 'prod':
      return 'https';
    default:
      return 'http';
  }
}

