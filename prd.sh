#!/bin/bash

# Production 환경 실행 스크립트
# Docker Compose를 사용하여 배포 환경을 실행합니다.
# 
# 사용법:
# 1. service/.env.production 파일 설정
# 2. SSL 인증서 설정 (certs/ 디렉토리)
# 3. 이 스크립트 실행: ./prd.sh

echo "🚀 Production 환경 시작..."
echo ""

# .env.production 파일 존재 확인
if [ ! -f "service/.env.production" ]; then
  echo "❌ service/.env.production 파일이 없습니다."
  echo "   service/.env.production 파일을 생성하고 필요한 환경 변수를 설정하세요."
  exit 1
fi

# SSL 인증서 확인
if [ ! -f "certs/zenior.me-fullchain.pem" ] || [ ! -f "certs/zenior.me-key.pem" ]; then
  echo "⚠️  SSL 인증서가 없습니다."
  echo "   certs/ 디렉토리에 다음 파일이 필요합니다:"
  echo "   - zenior.me-fullchain.pem"
  echo "   - zenior.me-key.pem"
  echo ""
  echo "   계속 진행하시겠습니까? (y/N)"
  read -r response
  if [[ ! "$response" =~ ^[Yy]$ ]]; then
    echo "중단되었습니다."
    exit 1
  fi
fi

echo "✅ 환경 설정 확인 완료"
echo ""

# Docker Compose 빌드 및 실행
echo "🐳 Docker Compose를 사용하여 컨테이너를 시작합니다..."
echo ""

docker compose up --build -d

echo ""
echo "✅ Production 환경이 시작되었습니다!"
echo ""
echo "📌 컨테이너 상태 확인:"
docker compose ps
echo ""
echo "📌 로그 보기: docker compose logs -f"
echo "📌 종료: docker compose down"

