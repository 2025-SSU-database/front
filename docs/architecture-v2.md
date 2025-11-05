# 프로젝트 아키텍처 문서 v2

> **Note**: 2025년 11월 환경 구성 변경 후 업데이트된 문서입니다.

## 환경 구성 요약

프로젝트는 **2가지 환경**으로 구성됩니다:

| 구분 | dev | prod |
|------|-----|------|
| **실행 방식** | yarn dev | Docker Compose |
| **도메인** | localhost:3000 | zenior.me |
| **프로토콜** | HTTP | HTTPS |
| **서브도메인** | **사용 안함** | *.zenior.me |
| **인증** | AWS Cognito | AWS Cognito |
| **Redis** | **사용 안함** | **필수** |
| **Refresh Token** | **사용 안함** (만료 시 재로그인) | Redis 저장 (자동 갱신) |
| **Nginx** | 불필요 | 필요 (리버스 프록시) |

---

## 인증 아키텍처

### 공통 원칙

**모든 환경에서 실제 AWS Cognito 인증 사용**
- 더미 인증 제거
- 통일된 인증 플로우
- 중앙 집중식 로그인 (루트 도메인)
- 서브도메인 세션 공유

### 인증 플로우

```mermaid
graph TB
    Start[사용자 접근] --> SubdomainCheck{서브도메인 확인}
    
    subgraph "루트 도메인 접근"
        SubdomainCheck --> |루트 도메인| Landing[랜딩 페이지]
        Landing --> LoginBtn[로그인 버튼 클릭]
        LoginBtn --> Cognito[AWS Cognito 인증]
        Cognito --> Callback[인증 콜백]
    end
    
    subgraph "서브도메인 직접 접속"
        SubdomainCheck --> |서브도메인| WorkspaceDirect[워크스페이스 접속]
        WorkspaceDirect --> AuthCheck{인증 확인}
        AuthCheck --> |인증됨| AllowAccess[접근 허용]
        AuthCheck --> |미인증| RedirectLogin[루트 도메인 로그인<br/>callbackUrl 포함]
        RedirectLogin --> LoginBtn
    end
    
    subgraph "토큰 관리"
        Callback --> JWTCallback[JWT Callback]
        JWTCallback --> EnvCheck{환경 확인}
        EnvCheck --> |prod| SaveRefresh[Refresh Token<br/>Redis 저장]
        EnvCheck --> |dev| SkipRefresh[Refresh Token<br/>저장 안함]
        SaveRefresh --> FetchWorkspace[워크스페이스 조회]
        SkipRefresh --> FetchWorkspace
        FetchWorkspace --> CreateSession[세션 생성<br/>Access Token만]
        CreateSession --> SetCookie[쿠키 설정<br/>상위 도메인]
        SetCookie --> WorkspaceRedirect[워크스페이스로<br/>리다이렉트]
        WorkspaceRedirect --> AllowAccess
    end
    
    AllowAccess --> App[애플리케이션]
```

### 쿠키 설정

**dev 환경:**
```typescript
{
  domain: undefined,        // localhost만 사용 (서브도메인 없음)
  secure: false,            // HTTP
  httpOnly: true,
  sameSite: 'lax'
}
```

**prod 환경:**
```typescript
{
  domain: '.zenior.me',     // *.zenior.me 서브도메인 공유
  secure: true,             // HTTPS
  httpOnly: true,
  sameSite: 'lax'
}
```

### 토큰 관리 방식

**dev 환경 (간소화):**
- ❌ Redis 사용 안함
- ❌ Refresh Token 사용 안함
- ✅ Access Token만 사용 (~1시간 유효)
- 🔄 만료 시 재로그인 필요

**prod 환경 (최적화):**
- ✅ Redis 사용
- ✅ Refresh Token 사용 (30일 유효)
- 🔄 Access Token 자동 갱신
- 🔒 JWT 크기 최소화

---

## Dev 환경 (localhost)

### 실행 방법

```bash
./dev.sh
```

### 환경 구성

```mermaid
graph LR
    Browser[브라우저] --> NextDev[Next.js Dev Server<br/>localhost:3000]
    NextDev --> Middleware[Middleware<br/>인증 체크]
    Middleware --> Cognito[AWS Cognito]
    
    style NextDev fill:#90caf9
    style Cognito fill:#f48fb1
```

**특징:**
- Next.js 개발 서버 직접 실행
- Hot reload 지원
- Docker 불필요
- 실제 Cognito 인증 테스트 가능
- **서브도메인 사용 안함** (localhost:3000만 사용)
- **Redis 사용 안함**
- **Refresh Token 미사용** (Access Token 만료 시 재로그인)

---

## Prod 환경 (zenior.me)

### 실행 방법

```bash
./prd.sh
```

### 환경 구성

```mermaid
graph LR
    Browser[브라우저<br/>HTTPS] --> Nginx[Nginx<br/>리버스 프록시]
    Nginx --> NextApp[Next.js App<br/>Docker Container]
    NextApp --> Middleware[Middleware<br/>인증 체크]
    Middleware --> Cognito[AWS Cognito]
    NextApp --> Redis[(Redis<br/>Docker Container)]
    
    style Nginx fill:#4caf50
    style NextApp fill:#90caf9
    style Cognito fill:#f48fb1
    style Redis fill:#ffccbc
```

**특징:**
- Docker Compose로 전체 스택 실행
- Nginx SSL 종료
- 프로덕션 모드 빌드
- Redis 필수
- 고가용성 구성

---

## 인증 상세 플로우

### 시나리오 1: 루트 도메인 로그인

**dev 환경 (localhost - 서브도메인 없음):**
```
1. 사용자가 localhost:3000 접속
   ↓
2. 로그인 버튼 클릭
   ↓
3. AWS Cognito 인증 페이지로 리다이렉트
   ↓
4. 사용자 로그인 (Cognito)
   ↓
5. 콜백 → auth.config.ts의 jwt callback
   - Refresh Token 저장 안함
   - Access Token → JWT에 저장
   - 워크스페이스 정보 조회
   ↓
6. 쿠키 생성 (domain: undefined, localhost만)
   ↓
7. localhost:3000/projects로 리다이렉트
   ↓
8. 인증됨
```

**prod 환경 (zenior.me - 서브도메인 사용):**
```
1. 사용자가 zenior.me 접속
   ↓
2. 로그인 버튼 클릭
   ↓
3. AWS Cognito 인증 페이지로 리다이렉트
   ↓
4. 사용자 로그인 (Cognito)
   ↓
5. 콜백 → auth.config.ts의 jwt callback
   - Refresh Token → Redis 저장
   - Access Token → JWT에 저장
   - 워크스페이스 정보 조회
   ↓
6. 쿠키 생성 (domain: .zenior.me, 서브도메인 공유)
   ↓
7. 워크스페이스 서브도메인으로 리다이렉트
   (예: workspace.zenior.me/projects)
   ↓
8. 세션 쿠키가 서브도메인에서도 유효 → 인증됨
```

### 시나리오 2: 서브도메인 직접 접속 (prod 환경만)

> **Note**: dev 환경(localhost)에서는 서브도메인을 사용하지 않으므로 이 시나리오는 prod 환경에서만 적용됩니다.

```
1. 사용자가 workspace.zenior.me/projects 직접 접속
   ↓
2. middleware.ts에서 인증 체크
   - subdomain 감지: "workspace"
   - token 확인: 없음
   ↓
3. authorized callback: false 반환
   ↓
4. 루트 도메인 로그인으로 리다이렉트
   URL: zenior.me/login?callbackUrl=https://workspace.zenior.me/projects
   ↓
5. 사용자 로그인 (시나리오 1과 동일)
   ↓
6. 로그인 후 middleware에서 callbackUrl 확인
   ↓
7. callbackUrl로 리다이렉트
   → workspace.zenior.me/projects
   ↓
8. 이제 token 있음 → 접근 허용
```

### 시나리오 3: 다른 워크스페이스 접속 (prod 환경만)

> **Note**: dev 환경(localhost)에서는 서브도메인을 사용하지 않으므로 이 시나리오는 prod 환경에서만 적용됩니다.

```
1. workspace.zenior.me에 로그인된 상태
   ↓
2. another-workspace.zenior.me 접속
   ↓
3. middleware에서 인증 체크
   - subdomain: "another-workspace"
   - token: 있음 (쿠키가 .zenior.me로 설정되어 공유됨)
   ↓
4. authorized: true
   ↓
5. 바로 접근 가능! (추가 로그인 불필요)
```

---

## 주요 파일 구조

### 환경 설정
- `lib/utils/env.ts`: 환경 감지 (dev/prod)
- `lib/utils/host.ts`: 서브도메인 추출
- `lib/auth/auth.config.ts`: NextAuth 설정

### 인증
- `middleware.ts`: 인증 체크 및 리다이렉트
- `lib/auth/dummy.ts`: fallback 워크스페이스 (API 준비 전)
- `lib/redis/client.ts`: Redis 토큰 저장소

### 클라이언트 Hooks
- `hooks/auth/useAuth.ts`: 인증 Hook
- `hooks/auth/useRequireAuth.ts`: 인증 필수 Hook

### 실행 스크립트
- `dev.sh`: dev 환경 실행
- `prd.sh`: prod 환경 실행

---

## 환경 변수

### dev (.env)
```env
APP_ENV=dev
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key

# AWS Cognito
COGNITO_CLIENT_ID=xxx
COGNITO_CLIENT_SECRET=xxx
COGNITO_ISSUER=xxx
COGNITO_DOMAIN=xxx

# API
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_ROOT_DOMAIN=localhost:3000

# Redis (dev 환경에서는 사용 안함)
# REDIS_URL=

NODE_ENV=development
```

### prod (.env.production)
```env
APP_ENV=prod
NEXTAUTH_URL=https://zenior.me
NEXTAUTH_SECRET=your-production-secret

# AWS Cognito
COGNITO_CLIENT_ID=xxx
COGNITO_CLIENT_SECRET=xxx
COGNITO_ISSUER=xxx
COGNITO_DOMAIN=xxx

# API
NEXT_PUBLIC_API_URL=https://api.zenior.me
NEXT_PUBLIC_ROOT_DOMAIN=zenior.me

# Redis
REDIS_URL=redis://redis:6379

NODE_ENV=production
```

---

## 주요 변경 사항 (v1 → v2)

### 제거된 것들
- ❌ localhost 환경 (3개 → 2개 환경)
- ❌ 더미 인증 (CredentialsProvider)
- ❌ isLocalhostEnv() 체크
- ❌ zenior.test 도메인
- ❌ mkcert 인증서 생성
- ❌ dev 환경 Refresh Token (간소화)
- ❌ dev 환경 Redis 사용

### 새로 추가된 것들
- ✅ Chrome DNS 오버라이드 모드
- ✅ 통일된 인증 플로우 (모든 환경에서 Cognito)
- ✅ .localhost 서브도메인 지원
- ✅ 간소화된 환경 구성
- ✅ 환경별 토큰 관리 전략

### 개선된 점들
- 🚀 dev 환경 설정 간소화 (Redis 불필요)
- 🔐 모든 환경에서 실제 인증 테스트 가능
- 🌐 dev 환경에서 서브도메인 사용 안함 (단순화)
- 📦 Docker 개발 환경 제거 (빠른 시작)
- ⚡ dev 환경 외부 의존성 최소화

---

## 요약

새로운 아키텍처는 **단순화와 일관성**에 중점을 둡니다:

1. **2개 환경만**: dev (localhost) / prod (zenior.me)
2. **통일된 인증**: 모든 환경에서 AWS Cognito
3. **선택적 복잡성**: Docker는 prod만, Redis는 선택적, 서브도메인은 prod만
4. **개발자 친화적**: localhost만 사용, 설정 불필요

이를 통해:
- ✅ 더 빠른 개발 환경 설정
- ✅ 실제 환경과 동일한 인증 테스트
- ✅ 단순하고 명확한 환경 구분
- ✅ localhost 개발 간소화

