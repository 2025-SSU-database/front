# Zenior - 프로젝트 관리 플랫폼

서브도메인 기반 워크스페이스를 제공하는 프로젝트 관리 플랫폼입니다.

## 🏗️ 아키텍처

### 중앙 인증 시스템

- **루트 도메인 인증**: 모든 로그인은 `zenior.test` (또는 `zenior.me`)에서 처리
- **서브도메인 워크스페이스**: 각 워크스페이스는 고유한 서브도메인 제공 (예: `ssu-dev.zenior.test`)
- **세션 공유**: 쿠키를 `*.zenior.test` 도메인으로 설정하여 모든 서브도메인에서 인증 상태 공유

### 로그인 플로우

```
1. 사용자가 ssu-dev.zenior.test/projects 접속
   └─> 인증 안됨 (middleware 체크)

2. zenior.test/login?callbackUrl=https://ssu-dev.zenior.test/projects 로 리다이렉트
   └─> AWS Cognito 인증 시작

3. 로그인 성공
   └─> 세션 쿠키를 .zenior.test 도메인으로 설정

4. callbackUrl로 리다이렉트
   └─> https://ssu-dev.zenior.test/projects 접속 성공!
```

## 🚀 개발 환경 설정

프로젝트는 3가지 환경을 지원합니다:

### 1. localhost (dev) - 로컬 앱만 실행

**특징:**
- 앱만 실행 (Next.js 개발 서버)
- 인증 없음 (더미 세션 사용)
- Redis 비활성화
- 더미 데이터 사용

**설정:**
1. `service/.env` 파일 생성:
```env
APP_ENV=localhost
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=localhost-secret-key
NODE_ENV=development
```

2. 실행:
```bash
./run-localhost.sh
# 또는
cd service && APP_ENV=localhost yarn dev
```

**접속:**
- `http://localhost:3000`

---

### 2. zenior.test (dev) - HTTPS 개발 환경

**특징:**
- Docker Compose로 실행
- HTTPS (mkcert 사용)
- 실제 인증 사용 (AWS Cognito)
- Redis 활성화

**설정:**
1. SSL 인증서 생성:
```bash
# mkcert 설치 (처음 한 번만)
brew install mkcert

# 인증서 생성
./generate-certs.sh
```

2. `service/.env` 파일 생성:
```env
APP_ENV=dev
NEXTAUTH_URL=https://zenior.test
NEXTAUTH_SECRET=your-secret-key

# AWS Cognito
COGNITO_CLIENT_ID=your-client-id
COGNITO_CLIENT_SECRET=your-client-secret
COGNITO_ISSUER=https://cognito-idp.region.amazonaws.com/your-user-pool-id
COGNITO_DOMAIN=https://your-cognito-domain.auth.region.amazonaws.com

# API
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_ROOT_DOMAIN=zenior.test

# Redis
REDIS_URL=redis://redis:6379

NODE_ENV=development
```

3. 실행:
```bash
# 빌드와 함께 실행 (첫 실행 또는 코드 변경 시)
./start-dev.sh

# 빌드 없이 실행 (이미 빌드된 경우)
./run-dev.sh
```

**접속:**
- `https://zenior.test/login` - 랜딩 페이지 접근 시 로그인 후 워크스페이스 조회
- `https://ssu-dev.zenior.test/projects` - 워크스페이스 직접 접속 (로그인 필요 시 redirectURL 설정)

---

### 3. zenior.me (prd) - 프로덕션 환경

**특징:**
- Docker Compose로 실행
- HTTPS
- 실제 인증 사용 (AWS Cognito)
- Redis 활성화 (Redis Cloud)

**설정:**
1. `service/.env` 파일 생성:
```env
APP_ENV=prod
NEXTAUTH_URL=https://zenior.me
NEXTAUTH_SECRET=your-production-secret-key

# AWS Cognito
COGNITO_CLIENT_ID=your-client-id
COGNITO_CLIENT_SECRET=your-client-secret
COGNITO_ISSUER=https://cognito-idp.region.amazonaws.com/your-user-pool-id
COGNITO_DOMAIN=https://your-cognito-domain.auth.region.amazonaws.com

# API
NEXT_PUBLIC_API_URL=https://api.zenior.me
NEXT_PUBLIC_ROOT_DOMAIN=zenior.me

# Redis (Redis Cloud)
REDIS_URL=your-redis-cloud-url

NODE_ENV=production
```

2. 실행:
```bash
APP_ENV=prod docker compose up --build
```

**접속:**
- `https://zenior.me/login`
- `https://ssu-dev.zenior.me/projects`

---

## 📋 로그인 플로우

### 1. 랜딩 페이지 접근 (zenior.test 또는 zenior.me)
1. 사용자가 랜딩 페이지(`/`)에 접근
2. 로그인 페이지로 이동하여 로그인
3. 로그인 후 사용자 정보 조회를 통해 워크스페이스 ID 획득
4. 워크스페이스 서브도메인으로 리다이렉트

### 2. 워크스페이스 직접 접속 (ssu-dev.zenior.test 등)
1. 사용자가 워크스페이스 서브도메인에 직접 접근
2. 인증되지 않은 경우, 현재 URL을 `callbackUrl`로 설정
3. 루트 도메인 로그인 페이지로 리다이렉트
4. 로그인 후 `callbackUrl`로 다시 리다이렉트하여 원래 접근하려던 페이지로 이동

## 📁 프로젝트 구조

```
front/
├── service/                    # Next.js 애플리케이션
│   ├── app/
│   │   ├── (app)/             # 인증 필요한 페이지 (워크스페이스)
│   │   ├── (landing)/         # 공개 페이지
│   │   └── login/             # 중앙 로그인 페이지
│   ├── lib/
│   │   ├── auth/
│   │   │   └── auth.config.ts # NextAuth 설정 (쿠키 도메인 설정)
│   │   └── utils/
│   │       └── host.ts        # 서브도메인 추출 유틸
│   └── middleware.ts          # 인증 미들웨어 (중앙 인증 로직)
├── nginx/
│   └── default.conf           # nginx 설정 (SSL, 프록시)
├── certs/                     # SSL 인증서 (mkcert)
├── docker-compose.yml         # Docker 구성
├── generate-certs.sh          # 인증서 생성 스크립트
├── start-dev.sh              # 개발 환경 시작 (빌드 포함)
└── run-dev.sh                # 개발 환경 시작 (빌드 제외)
```

### Chrome DNS 캐시 초기화
Chrome 주소창에 `chrome://net-internals/#dns` 입력 후 "Clear host cache"

## 📄 라이센스

MIT License
