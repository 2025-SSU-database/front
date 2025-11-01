# 프로젝트 아키텍처 문서

본 문서는 프로젝트의 전체적인 로직 흐름을 Mermaid 다이어그램으로 정리한 것입니다.

---

## 1. Data Flow (컴포넌트 → 프로바이더 → 데이터 흐름)

```mermaid
graph TB
    subgraph "Root Layout"
        RootLayout[app/layout.tsx<br/>HTML/Body 래퍼]
    end

    subgraph "App Layout"
        AppLayout[app/app/layout.tsx<br/>서버 컴포넌트]
        AppLayout --> |subdomain 추출| ClientLayout[clientLayout.tsx<br/>클라이언트 컴포넌트]
    end

    subgraph "Providers Layer"
        ClientLayout --> SessionProvider[SessionProvider<br/>NextAuth 세션]
        SessionProvider --> QueryClientProvider[QueryClientLayout<br/>React Query]
        QueryClientProvider --> AppGlobalContext[AppGlobalContextProvider<br/>전역 상태]
    end

    subgraph "Context Layer"
        AppGlobalContext --> |orgID 전달| useProject[useProject Hook<br/>프로젝트 데이터 fetch]
        useProject --> |React Query| ProjectData[(프로젝트 데이터)]
        AppGlobalContext --> |projects Map| GlobalState[전역 상태<br/>- projects<br/>- selectedProjectID<br/>- getSelectedProject]
    end

    subgraph "Component Layer"
        GlobalState --> GlobalNav[GlobalNavigation<br/>전역 네비게이션]
        GlobalState --> Pages[Page Components<br/>- Projects<br/>- Backlog<br/>- Docs<br/>- Sprint]
        Pages --> |useAppGlobalContext| GlobalState
        Pages --> |useBacklog/useDocs hooks| ReactQuery[React Query Hooks]
        ReactQuery --> |API calls| Backend[(Backend API)]
    end

    subgraph "Auth Layer"
        Pages --> |useAuth| useAuthHook[useAuth Hook]
        useAuthHook --> |useSession| SessionProvider
        Pages --> |useRequireAuth| useRequireAuthHook[useRequireAuth Hook]
        useRequireAuthHook --> useAuthHook
    end

    RootLayout --> AppLayout
    AppLayout --> ClientLayout

    style SessionProvider fill:#e1f5ff
    style QueryClientProvider fill:#e1f5ff
    style AppGlobalContext fill:#e1f5ff
    style GlobalState fill:#fff4e6
    style ProjectData fill:#f0f0f0
    style Backend fill:#f0f0f0
```

### 데이터 흐름 설명

1. **서버 렌더링 단계**
   - `app/layout.tsx`: 최상위 HTML/Body 래퍼
   - `app/(app)/layout.tsx`: 서버 컴포넌트에서 subdomain 추출
   - `headers()`로부터 host를 받아 `extractSubdomainFromHost()`로 subdomain(orgID) 파싱

2. **프로바이더 계층**
   - `SessionProvider`: NextAuth 세션 관리
   - `QueryClientLayout`: React Query 클라이언트 제공
   - `AppGlobalContextProvider`: 전역 상태 관리 (orgID 기반)

3. **데이터 페칭**
   - `useProject(orgID)`: React Query를 사용해 프로젝트 목록 조회
   - 현재는 더미 데이터(`dummyProjects`) 사용
   - `Map<string, Project>` 형태로 변환하여 전역 상태에 저장

4. **컴포넌트 사용**
   - `useAppGlobalContext()`: 전역 상태 접근
   - `useBacklog()`, `useDocs()` 등: React Query 기반 데이터 페칭
   - `useAuth()`: 인증 상태 및 사용자 정보 접근

---

## 2. 인증 로직 Flow

```mermaid
graph TB
    subgraph "환경 분기"
        Start[사용자 접근] --> EnvCheck{환경 확인<br/>isLocalhostEnv?}
        EnvCheck --> |localhost| LocalhostFlow[Localhost Flow]
        EnvCheck --> |dev/prod| AuthFlow[Dev/Prod Flow]
    end

    subgraph "Localhost 인증 흐름"
        LocalhostFlow --> LocalMiddleware[Middleware<br/>항상 통과]
        LocalMiddleware --> LocalAuth[CredentialsProvider<br/>더미 세션]
        LocalAuth --> LocalJWT[JWT Callback<br/>더미 토큰 생성]
        LocalJWT --> LocalSession[Session Callback<br/>더미 사용자 정보]
        LocalSession --> LocalApp[애플리케이션 접근]
    end

    subgraph "Dev/Prod 인증 흐름"
        AuthFlow --> SubdomainCheck{서브도메인 확인}
        
        subgraph "루트 도메인 접근"
            SubdomainCheck --> |루트 도메인| RootLanding[랜딩 페이지<br/>zenior.test/me]
            RootLanding --> LoginButton[로그인 버튼 클릭]
            LoginButton --> CognitoAuth[Cognito OAuth<br/>인증 페이지]
            CognitoAuth --> CognitoCallback[Cognito 콜백]
            CognitoCallback --> JWTCallback[JWT Callback]
        end
        
        subgraph "워크스페이스 직접 접속"
            SubdomainCheck --> |서브도메인| WorkspaceDirect[워크스페이스 직접 접속<br/>acme.zenior.test]
            WorkspaceDirect --> AuthCheck{인증 확인<br/>Middleware}
            AuthCheck --> |인증됨| AllowAccess[워크스페이스 접근]
            AuthCheck --> |미인증| RedirectLogin[루트 도메인 로그인<br/>callbackUrl 포함]
            RedirectLogin --> LoginButton
        end
        
        subgraph "토큰 관리"
            JWTCallback --> FetchWorkspace[워크스페이스 정보<br/>조회 API]
            FetchWorkspace --> StoreRefresh[Refresh Token<br/>Redis 저장]
            StoreRefresh --> JWTToken[Access Token<br/>JWT에만 저장]
            JWTToken --> SessionCallback[Session Callback]
            SessionCallback --> CheckExpiry{Access Token<br/>만료 확인}
            CheckExpiry --> |유효함| ReturnSession[세션 반환]
            CheckExpiry --> |만료됨| RefreshFlow[토큰 갱신 플로우]
            
            RefreshFlow --> GetRefreshToken[Redis에서<br/>Refresh Token 조회]
            GetRefreshToken --> CognitoRefresh[Cognito OAuth<br/>토큰 갱신 API]
            CognitoRefresh --> UpdateTokens[새 Access Token<br/>JWT 업데이트]
            UpdateTokens --> UpdateRedis[새 Refresh Token<br/>Redis 업데이트]
            UpdateRedis --> ReturnSession
            
            ReturnSession --> WorkspaceRedirect{워크스페이스 정보<br/>존재?}
            WorkspaceRedirect --> |있음| SubdomainRedirect[서브도메인으로<br/>리다이렉트]
            WorkspaceRedirect --> |없음| DefaultRedirect[기본 페이지]
            SubdomainRedirect --> AllowAccess
            DefaultRedirect --> AllowAccess
        end
    end

    subgraph "세션 사용"
        LocalApp --> UseSession[useSession Hook]
        AllowAccess --> UseSession
        UseSession --> AppComponents[애플리케이션<br/>컴포넌트]
        AppComponents --> UseAuth[useAuth Hook]
        UseAuth --> UserInfo[사용자 정보<br/>워크스페이스 정보]
    end

    style LocalhostFlow fill:#e8f5e9
    style AuthFlow fill:#e3f2fd
    style StoreRefresh fill:#fff3e0
    style JWTToken fill:#fff3e0
    style GetRefreshToken fill:#fff3e0
    style UpdateRedis fill:#fff3e0
    style CognitoAuth fill:#f3e5f5
    style CognitoRefresh fill:#f3e5f5
```

### 인증 로직 설명

#### Localhost 환경 (인증 비활성화)
1. **Middleware**: 모든 요청 통과 (`isLocalhostEnv() → true`)
2. **Auth Provider**: `CredentialsProvider` 사용 (더미 세션)
3. **JWT Callback**: 더미 사용자/워크스페이스 정보로 토큰 생성
4. **Session Callback**: 더미 사용자 정보를 세션에 포함

#### Dev/Prod 환경 (실제 인증)

**루트 도메인 접근 시:**
1. 랜딩 페이지에서 로그인 버튼 클릭
2. Cognito OAuth 인증 페이지로 리다이렉트
3. 인증 성공 후 NextAuth 콜백
4. JWT Callback에서:
   - Refresh Token → Redis 저장
   - Access Token → JWT에만 저장
   - 워크스페이스 정보 API 조회 → JWT에 저장
5. 워크스페이스 서브도메인으로 리다이렉트

**워크스페이스 직접 접속 시:**
1. Middleware에서 인증 확인
2. 미인증 시: 루트 도메인 로그인 페이지로 리다이렉트 (callbackUrl 포함)
3. 로그인 후: callbackUrl로 돌아옴 (원래 워크스페이스)

**토큰 갱신 플로우:**
1. JWT Callback에서 Access Token 만료 확인
2. 만료 시: Redis에서 Refresh Token 조회
3. Cognito OAuth 토큰 갱신 API 호출
4. 새 Access Token → JWT 업데이트
5. 새 Refresh Token 있으면 → Redis 업데이트

---

## 3. 환경에 따른 전체 Flow

```mermaid
graph TB
    Start[애플리케이션 시작] --> EnvDetect[환경 감지<br/>APP_ENV / NODE_ENV]
    
    EnvDetect --> LocalhostEnv{localhost?}
    EnvDetect --> DevEnv{dev?}
    EnvDetect --> ProdEnv{prod?}
    
    subgraph "Localhost 환경"
        LocalhostEnv --> |APP_ENV=localhost| LocalConfig[환경 설정]
        LocalConfig --> LocalProtocol[프로토콜: HTTP]
        LocalConfig --> LocalDomain[도메인: localhost:3000]
        LocalConfig --> LocalAuth[인증: 비활성화]
        LocalConfig --> LocalRedis[Redis: 비활성화]
        LocalConfig --> LocalData[데이터: 더미 데이터]
        
        LocalProtocol --> LocalRun[앱 단독 실행<br/>yarn dev]
        LocalDomain --> LocalRun
        LocalAuth --> LocalRun
        LocalRedis --> LocalRun
        LocalData --> LocalRun
        
        LocalRun --> LocalMiddleware[Middleware<br/>모든 요청 통과]
        LocalMiddleware --> LocalDummyAuth[더미 세션 자동 생성]
        LocalDummyAuth --> LocalApp[애플리케이션<br/>모든 기능 접근 가능]
    end
    
    subgraph "Dev 환경 (zenior.test)"
        DevEnv --> |APP_ENV=dev| DevConfig[환경 설정]
        DevConfig --> DevProtocol[프로토콜: HTTPS]
        DevConfig --> DevDomain[도메인: *.zenior.test]
        DevConfig --> DevAuth[인증: Cognito 활성화]
        DevConfig --> DevRedis[Redis: 활성화]
        DevConfig --> DevData[데이터: API 연동 준비]
        
        DevProtocol --> DevDocker[Docker Compose 실행<br/>Nginx + Redis + App]
        DevDomain --> DevDocker
        DevAuth --> DevDocker
        DevRedis --> DevDocker
        DevData --> DevDocker
        
        DevDocker --> DevNginx[Nginx 리버스 프록시<br/>HTTPS 인증서]
        DevNginx --> DevMiddleware[Middleware<br/>인증 체크]
        DevMiddleware --> DevAuthCheck{인증 상태}
        DevAuthCheck --> |인증됨| DevApp[애플리케이션]
        DevAuthCheck --> |미인증| DevLogin[Cognito 로그인]
        DevLogin --> DevCallback[인증 콜백<br/>Redis 토큰 저장]
        DevCallback --> DevWorkspace[워크스페이스 조회]
        DevWorkspace --> DevRedirect[서브도메인 리다이렉트]
        DevRedirect --> DevApp
    end
    
    subgraph "Prod 환경 (zenior.me)"
        ProdEnv --> |APP_ENV=prod| ProdConfig[환경 설정]
        ProdConfig --> ProdProtocol[프로토콜: HTTPS]
        ProdConfig --> ProdDomain[도메인: *.zenior.me]
        ProdConfig --> ProdAuth[인증: Cognito 활성화]
        ProdConfig --> ProdRedis[Redis: 활성화<br/>프로덕션 서버]
        ProdConfig --> ProdData[데이터: 실제 백엔드 API]
        
        ProdProtocol --> ProdDeploy[배포<br/>Vercel/AWS 등]
        ProdDomain --> ProdDeploy
        ProdAuth --> ProdDeploy
        ProdRedis --> ProdDeploy
        ProdData --> ProdDeploy
        
        ProdDeploy --> ProdCDN[CDN + SSL]
        ProdCDN --> ProdMiddleware[Middleware<br/>인증 체크]
        ProdMiddleware --> ProdAuthCheck{인증 상태}
        ProdAuthCheck --> |인증됨| ProdApp[애플리케이션]
        ProdAuthCheck --> |미인증| ProdLogin[Cognito 로그인]
        ProdLogin --> ProdCallback[인증 콜백<br/>Redis 토큰 저장]
        ProdCallback --> ProdWorkspace[워크스페이스 조회]
        ProdWorkspace --> ProdRedirect[서브도메인 리다이렉트]
        ProdRedirect --> ProdApp
    end
    
    subgraph "공통 기능"
        LocalApp --> CommonFeatures[공통 애플리케이션 기능]
        DevApp --> CommonFeatures
        ProdApp --> CommonFeatures
        
        CommonFeatures --> Projects[프로젝트 관리]
        CommonFeatures --> Backlog[백로그 관리]
        CommonFeatures --> Docs[문서 관리]
        CommonFeatures --> Sprint[스프린트 관리]
        CommonFeatures --> Settings[설정]
        
        Projects --> ReactQuery[React Query<br/>데이터 페칭]
        Backlog --> ReactQuery
        Docs --> ReactQuery
        Sprint --> ReactQuery
        
        ReactQuery --> |localhost| DummyData[(더미 데이터)]
        ReactQuery --> |dev/prod| BackendAPI[(백엔드 API)]
    end

    style LocalhostEnv fill:#e8f5e9
    style DevEnv fill:#e3f2fd
    style ProdEnv fill:#fce4ec
    style LocalRun fill:#c8e6c9
    style DevDocker fill:#90caf9
    style ProdDeploy fill:#f48fb1
    style LocalRedis fill:#ffccbc
    style DevRedis fill:#b3e5fc
    style ProdRedis fill:#b3e5fc
    style CommonFeatures fill:#fff9c4
```

### 환경별 상세 설명

#### 1. Localhost 환경
**목적**: 빠른 개발 및 테스트

**특징**:
- **실행 방법**: `yarn dev` (앱만 단독 실행)
- **프로토콜**: HTTP (localhost:3000)
- **인증**: 비활성화 (더미 세션 자동 생성)
- **Redis**: 비활성화 (토큰 저장 불필요)
- **데이터**: 더미 데이터 사용
- **워크스페이스**: 단일 워크스페이스 (서브도메인 없음)

**장점**:
- 설정 없이 바로 개발 가능
- 인증 과정 건너뛰기
- 외부 서비스 의존성 없음

**제약**:
- 멀티 워크스페이스 테스트 불가
- 실제 인증 플로우 테스트 불가

#### 2. Dev 환경 (zenior.test)
**목적**: 프로덕션 환경과 유사한 로컬 테스트

**특징**:
- **실행 방법**: `docker-compose up` (Nginx + Redis + App)
- **프로토콜**: HTTPS (자체 서명 인증서)
- **도메인**: *.zenior.test (로컬 hosts 파일 설정)
- **인증**: Cognito OAuth 활성화
- **Redis**: 활성화 (토큰 저장)
- **데이터**: API 연동 준비 (현재는 더미 데이터)
- **워크스페이스**: 멀티 워크스페이스 지원

**설정 필요**:
```
/etc/hosts 파일:
127.0.0.1 zenior.test
127.0.0.1 acme.zenior.test
127.0.0.1 <workspace>.zenior.test
```

**장점**:
- 프로덕션과 동일한 환경
- 멀티 워크스페이스 테스트 가능
- 실제 인증 플로우 테스트 가능
- HTTPS 쿠키 동작 확인

#### 3. Prod 환경 (zenior.me)
**목적**: 실제 서비스 배포

**특징**:
- **배포**: Vercel, AWS, GCP 등
- **프로토콜**: HTTPS (공인 SSL 인증서)
- **도메인**: *.zenior.me (실제 DNS)
- **인증**: Cognito OAuth 활성화
- **Redis**: 프로덕션 Redis 서버
- **데이터**: 실제 백엔드 API
- **워크스페이스**: 멀티 워크스페이스 지원

**보안**:
- Secure 쿠키 사용
- HTTPS 강제
- 환경 변수 암호화
- 프로덕션 Redis (고가용성)

---

## 환경 변수 비교표

| 설정 | Localhost | Dev | Prod |
|------|-----------|-----|------|
| `APP_ENV` | localhost | dev | prod |
| `NEXT_PUBLIC_ROOT_DOMAIN` | localhost | zenior.test | zenior.me |
| 프로토콜 | http | https | https |
| 포트 | 3000 | 443 | 443 |
| 인증 | 비활성화 | Cognito | Cognito |
| Redis | 비활성화 | localhost:6379 | 프로덕션 서버 |
| 쿠키 도메인 | (없음) | .zenior.test | .zenior.me |
| 쿠키 Secure | false | true | true |
| 데이터 소스 | 더미 | 더미/API | 실제 API |

---

## 주요 파일 매핑

### 환경 설정
- `lib/utils/env.ts`: 환경 감지 및 설정
- `lib/utils/host.ts`: 도메인 및 서브도메인 처리
- `lib/auth/auth.config.ts`: NextAuth 설정 (환경별 Provider)

### 인증 관련
- `middleware.ts`: 인증 체크 및 리다이렉트
- `lib/auth/dummy.ts`: 더미 사용자/워크스페이스
- `lib/redis/client.ts`: Redis 토큰 저장소
- `hooks/auth/useAuth.ts`: 인증 Hook
- `hooks/auth/useRequireAuth.ts`: 인증 필수 Hook

### 레이아웃 및 프로바이더
- `app/layout.tsx`: 루트 레이아웃
- `app/(app)/layout.tsx`: 앱 레이아웃 (서브도메인 추출)
- `app/(app)/clientLayout.tsx`: 클라이언트 레이아웃
- `app/(app)/providers.tsx`: 프로바이더 구성
- `context/AppGlobalContext.tsx`: 전역 상태 관리
- `lib/queryClientLayout.tsx`: React Query 설정

### 데이터 페칭
- `hooks/project/useProject.ts`: 프로젝트 데이터
- `hooks/backlog/*.ts`: 백로그 관련 Hooks
- `hooks/docs/*.ts`: 문서 관련 Hooks

---

## 요약

이 프로젝트는 **환경 기반 멀티 모드 아키텍처**를 사용합니다:

1. **Localhost**: 빠른 개발을 위한 단순화된 환경
2. **Dev**: 프로덕션 시뮬레이션 환경
3. **Prod**: 실제 서비스 환경

각 환경은 `APP_ENV` 환경 변수로 구분되며, 인증, Redis, 도메인 등의 설정이 자동으로 조정됩니다.

데이터는 프로바이더 계층을 통해 흐르며:
- **SessionProvider** → 인증 상태
- **QueryClientProvider** → 데이터 캐싱
- **AppGlobalContextProvider** → 전역 상태 (프로젝트 등)

이 구조는 **관심사의 분리**, **환경별 유연성**, **확장 가능성**을 제공합니다.

