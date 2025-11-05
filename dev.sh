#!/bin/bash

# Development 환경 실행 스크립트
# Docker 없이 localhost에서 실행합니다.
# 
# 사용법:
#   ./dev.sh

echo "🚀 Development 환경 시작..."
echo ""

cd service

# APP_ENV를 dev로 설정
export APP_ENV=dev

# Redis 사용 안함 (dev 환경)
# Refresh Token 미사용, Access Token 만료 시 재로그인
unset REDIS_URL

echo "✅ 환경 변수 설정:"
echo "   APP_ENV=$APP_ENV"
echo ""

echo "🌐 Next.js 개발 서버를 시작합니다..."
echo ""
echo "📌 접속 주소:"
echo "   - http://localhost:3000"
echo ""
echo "💡 팁: dev 환경에서는 서브도메인을 사용하지 않습니다."
echo "      서브도메인 기능은 production 환경에서 테스트하세요."
echo ""

yarn dev

