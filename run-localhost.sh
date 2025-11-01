#!/bin/bash

# localhost 환경 실행 스크립트
# 앱만 실행하며, 인증 없이 더미 데이터를 사용합니다.

cd service

# APP_ENV를 localhost로 설정
export APP_ENV=localhost

# Next.js 개발 서버 실행
yarn dev

