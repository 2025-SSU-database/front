# Zenior - 프로젝트 관리 플랫폼

서브도메인 기반 워크스페이스를 제공하는 프로젝트 관리 플랫폼입니다.

## 🏗️ 아키텍처

### 중앙 인증 시스템

- **루트 도메인 인증**: 모든 로그인은 루트 도메인에서 처리
  - dev: `zenior.test:3000` (서브도메인 사용: `acme.zenior.test:3000`)
  - prod: `zenior.me` (서브도메인 사용)
- **서브도메인 워크스페이스**: 각 워크스페이스는 고유한 서브도메인 제공
  - dev: `acme.zenior.test:3000`
  - prod: `workspace.zenior.me`
- **세션 공유**: 쿠키를 서브도메인에서 공유하여 모든 서브도메인에서 인증 상태 유지
  - dev: `.zenior.test` 도메인으로 쿠키 설정
  - prod: `.zenior.me` 도메인으로 쿠키 설정

### 로그인 플로우

**dev 환경 (zenior.test - 서브도메인 사용):**
```
1. 사용자가 zenior.test:3000 접속
   └─> 로그인 페이지

2. AWS Cognito 인증 시작

3. 로그인 성공
   └─> 워크스페이스 서브도메인으로 리다이렉트
   └─> acme.zenior.test:3000/projects 접속
```

**prod 환경 (zenior.me - 서브도메인 사용):**
```
1. 사용자가 workspace.zenior.me/projects 접속
   └─> 인증 안됨 (middleware 체크)

2. zenior.me/login?callbackUrl=https://workspace.zenior.me/projects 로 리다이렉트
   └─> AWS Cognito 인증 시작

3. 로그인 성공
   └─> 세션 쿠키를 .zenior.me 도메인으로 설정

4. callbackUrl로 리다이렉트
   └─> https://workspace.zenior.me/projects 접속 성공!
```

## 🚀 환경 설정

프로젝트는 2가지 환경을 지원합니다:

### 1. Development (dev) - 로컬 개발 환경

**특징:**
- Next.js 개발 서버 직접 실행 (Docker 미사용)
- `zenior.test:3000` (서브도메인 사용: `acme.zenior.test:3000`)
- HTTPS 프로토콜 (mkcert 인증서 사용)
- 커스텀 HTTPS 서버 (`server.js`) 사용
- 실제 인증 사용 (AWS Cognito)
- **Redis 사용 안함** (Refresh Token 미사용, 만료 시 재로그인)

**필수 사전 준비:**

1. **mkcert 설치** (로컬 HTTPS 인증서 생성):
```bash
brew install mkcert
mkcert -install
```

2. **dnsmasq 설치 및 설정** (서브도메인 해석):
```bash
brew install dnsmasq
echo 'address=/.zenior.test/127.0.0.1' >> /opt/homebrew/etc/dnsmasq.conf
brew services start dnsmasq
```

3. **macOS DNS 설정**:
- System Settings > Network > DNS에서 `127.0.0.1` 추가

**설정:**

1. **환경 변수 설정** (`service/.env` 파일 생성):
```env
APP_ENV=dev
NEXTAUTH_URL=https://zenior.test:3000
NEXTAUTH_SECRET=your-secret-key

# AWS Cognito
COGNITO_CLIENT_ID=your-client-id
COGNITO_CLIENT_SECRET=your-client-secret
COGNITO_ISSUER=https://cognito-idp.region.amazonaws.com/your-user-pool-id
COGNITO_DOMAIN=https://your-cognito-domain.auth.region.amazonaws.com

# API
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_ROOT_DOMAIN=zenior.test:3000

# Redis (dev 환경에서는 사용 안함)
# REDIS_URL=

NODE_ENV=development
```

2. **실행 방법:**

```bash
./dev.sh
```

`dev.sh` 스크립트가 자동으로:
- dnsmasq 설정 확인
- SSL 인증서 생성 (mkcert 사용, `certs/dev/` 디렉토리)
- 커스텀 HTTPS 서버 (`server.js`) 실행

**접속:**
- `https://zenior.test:3000` - 루트 도메인 (로그인 페이지)
- `https://acme.zenior.test:3000` - 서브도메인 (워크스페이스)
- `https://localhost:3000` - localhost 접속도 가능

---

### 2. Production (prd) - 배포 환경

**특징:**
- Docker Compose로 실행
- HTTPS 프로토콜
- 실제 인증 사용 (AWS Cognito)
- Redis 활성화
- Nginx 리버스 프록시

**설정:**

1. **SSL 인증서 준비**:

`certs/` 디렉토리에 다음 파일 배치:
- `zenior.me-fullchain.pem`
- `zenior.me-key.pem`

2. **환경 변수 설정** (`service/.env.production` 파일 생성):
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

# Redis
REDIS_URL=redis://redis:6379

NODE_ENV=production
```

3. **실행:**
```bash
./prd.sh
```

**접속:**
- `https://zenior.me` - 루트 도메인
- `https://workspace.zenior.me` - 워크스페이스 서브도메인

**관리:**
```bash
# 로그 보기
docker compose logs -f

# 종료
docker compose down

# 재시작
docker compose restart
```

---

## 📋 인증 플로우

### 1. 랜딩 페이지 접근 (루트 도메인)
1. 사용자가 랜딩 페이지(`/`)에 접근
2. 로그인 페이지로 이동하여 로그인
3. 로그인 후 사용자 정보 조회를 통해 워크스페이스 ID 획득
4. 워크스페이스 서브도메인으로 리다이렉트

### 2. 워크스페이스 직접 접속 (서브도메인 - prod 환경만)
1. 사용자가 워크스페이스 서브도메인에 직접 접근
2. 인증되지 않은 경우, 현재 URL을 `callbackUrl`로 설정
3. 루트 도메인 로그인 페이지로 리다이렉트
4. 로그인 후 `callbackUrl`로 다시 리다이렉트하여 원래 접근하려던 페이지로 이동

> **Note**: dev 환경과 prod 환경 모두 서브도메인을 사용하므로 동일한 플로우가 적용됩니다.

## 🔧 환경별 차이점

| 구분 | dev | prd |
|------|-----|-----|
| 실행 방식 | 커스텀 HTTPS 서버 (`server.js`) | Docker Compose |
| 도메인 | zenior.test:3000 | zenior.me |
| 프로토콜 | HTTPS (mkcert) | HTTPS |
| 서브도메인 | acme.zenior.test:3000 | workspace.zenior.me |
| 인증 | AWS Cognito | AWS Cognito |
| Redis | **사용 안함** | **필수** |
| Refresh Token | **사용 안함** (만료 시 재로그인) | Redis 저장 (자동 갱신) |
| Nginx | 불필요 | 필요 (리버스 프록시) |
| SSL 인증서 | mkcert (자동 생성) | Let's Encrypt 등 |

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
│   │       ├── env.ts         # 환경 설정 유틸
│   │       └── host.ts        # 서브도메인 추출 유틸
│   ├── middleware.ts          # 인증 미들웨어 (중앙 인증 로직)
│   ├── server.js              # 커스텀 HTTPS 서버 (dev 환경용)
│   ├── .env                   # dev 환경 변수
│   └── .env.production        # prd 환경 변수
├── nginx/
│   └── production.conf        # Nginx 설정 (SSL, 프록시)
├── certs/                     # SSL 인증서
│   └── dev/                   # 개발 환경 인증서 (mkcert)
│       ├── zenior.test.pem
│       └── zenior.test-key.pem
├── docker-compose.yml         # Production Docker 구성
├── dev.sh                     # Development 환경 실행 스크립트
└── prd.sh                     # Production 환경 실행 스크립트
```

## 💡 팁

### 토큰 관리 방식

**dev 환경 (간소화):**
- ❌ Redis 사용 안함
- ❌ Refresh Token 사용 안함
- ✅ Access Token만 사용 (약 1시간 유효)
- 🔄 만료 시 자동으로 재로그인 필요

**prod 환경 (최적화):**
- ✅ Redis 사용
- ✅ Refresh Token 사용 (30일 유효)
- 🔄 Access Token 자동 갱신
- 🔒 보안 강화 및 세션 관리

### 서브도메인 개발
dev 환경에서는 `zenior.test`와 `acme.zenior.test` 같은 서브도메인을 사용합니다. 이를 위해 dnsmasq와 mkcert가 필요합니다.

**server.js 설명:**
- 개발 환경에서 HTTPS를 제공하기 위한 커스텀 서버
- mkcert로 생성한 인증서를 사용하여 `zenior.test`와 `*.zenior.test` 도메인에 HTTPS 적용
- Next.js 기본 개발 서버는 HTTP만 지원하므로, HTTPS가 필요한 경우 이 커스텀 서버 사용
- `dev.sh` 스크립트가 자동으로 인증서를 생성하고 서버를 실행

## 📄 라이센스

MIT License
