import 'next-auth';

/**
 * NextAuth 타입 확장
 * 
 * 기본 NextAuth 타입에 커스텀 필드를 추가합니다.
 */
declare module 'next-auth' {
  /**
   * Session 인터페이스
   * 
   * 클라이언트에서 사용할 세션 정보를 정의합니다.
   */
  interface Session {
    /** 토큰 갱신 에러 */
    error?: string;
    /** 사용자 정보 */
    user: {
      /** 사용자 고유 ID */
      id: string;
      /** 이메일 주소 */
      email: string;
      /** 사용자 이름 */
      name?: string;
      /** 프로필 이미지 URL */
      image?: string;
    };
    /** 워크스페이스 정보 */
    workspace?: {
      /** 워크스페이스 ID */
      id: string;
      /** 워크스페이스 서브도메인 */
      subdomain: string;
      /** 워크스페이스 이름 */
      name?: string;
    };
  }

  /**
   * User 인터페이스
   * 
   * 로그인 시 반환되는 사용자 정보를 정의합니다.
   */
  interface User {
    /** 사용자 고유 ID */
    id: string;
    /** 이메일 주소 */
    email: string;
    /** 사용자 이름 */
    name?: string;
    /** 프로필 이미지 URL */
    image?: string;
  }
}

/**
 * JWT 타입 확장
 * 
 * JWT 토큰에 저장할 커스텀 필드를 추가합니다.
 */
declare module 'next-auth/jwt' {
  interface JWT {
    /** Cognito Access Token (서버측에서만 접근) */
    accessToken?: string;
    /** Access Token 만료 시간 (timestamp) */
    accessTokenExpires?: number;
    /** 사용자 ID */
    userId?: string;
    /** 토큰 갱신 에러 */
    error?: string;
    /** 워크스페이스 정보 */
    workspace?: {
      /** 워크스페이스 ID */
      id: string;
      /** 워크스페이스 서브도메인 */
      subdomain: string;
      /** 워크스페이스 이름 */
      name?: string;
    };
    // Refresh Token은 Redis에 저장되므로 JWT에 포함하지 않음
  }
}

