/**
 * 환경 설정 유틸리티
 * 
 * 환경별 설정:
 * - dev: zenior.test (서브도메인 사용), Docker 미사용, 인증 활성화, Redis 선택적
 * - prod: 배포 환경, HTTPS, 서브도메인 사용, Docker 사용, 인증 활성화, Redis 활성화
 */

export type AppEnv = 'dev' | 'prod';

/**
 * 현재 앱 환경 반환
 * APP_ENV 환경 변수로 설정하며, 없으면 NODE_ENV 기반으로 추론
 */
export function getAppEnv(): AppEnv {
  const appEnv = process.env.APP_ENV as AppEnv;
  
  if (appEnv && ['dev', 'prod'].includes(appEnv)) {
    return appEnv;
  }
  
  // APP_ENV가 없으면 NODE_ENV 기반으로 추론
  if (process.env.NODE_ENV === 'production') {
    return 'prod';
  }
  
  // 기본값은 dev (개발 환경)
  return 'dev';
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
 * dev, prod 모든 환경에서 인증 활성화
 */
export function isAuthEnabled(): boolean {
  return true;
}

/**
 * Redis가 활성화되어 있는지 확인
 * REDIS_URL 환경 변수가 있으면 활성화
 */
export function isRedisEnabled(): boolean {
  return !!process.env.REDIS_URL;
}

/**
 * 현재 환경의 루트 도메인 반환
 */
export function getRootDomain(): string {
  const env = getAppEnv();
  
  switch (env) {
    case 'dev':
      const port = process.env.PORT || process.env.NEXT_PUBLIC_PORT || '3000';
      // 환경 변수가 없으면 zenior.test 사용 (쿠키 공유를 위해)
      return process.env.NEXT_PUBLIC_ROOT_DOMAIN || `zenior.test:${port}`;
    case 'prod':
      return process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'zenior.me';
    default:
      const defaultPort = process.env.PORT || process.env.NEXT_PUBLIC_PORT || '3000';
      return `zenior.test:${defaultPort}`;
  }
}

/**
 * 현재 환경의 프로토콜 반환
 */
export function getProtocol(): 'http' | 'https' {
  const env = getAppEnv();
  
  switch (env) {
    case 'dev':
      // dev 환경: zenior.test 사용, https (mkcert 사용)
      return 'https';
    case 'prod':
      // prod 환경: 배포 시 https
      return 'https';
    default:
      return 'http';
  }
}

