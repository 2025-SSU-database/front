#!/bin/bash

# dev 환경 시작 스크립트 (zenior.test) - 빌드 포함
# Docker Compose를 통해 HTTPS 환경에서 실행하며, 실제 인증을 사용합니다.

# APP_ENV를 dev로 설정
export APP_ENV=dev

# Docker Compose 실행 (빌드 포함, 백그라운드)
docker compose up --build &

# Chrome 전용 인스턴스 실행 (루트 도메인 로그인 페이지로 시작)
/Applications/Google\ Chrome.app/Contents/MacOS/Google\ Chrome \
  --user-data-dir="$HOME/.chrome-myaca" \
  --no-first-run \
  --no-default-browser-check \
  --host-resolver-rules="MAP zenior.test 127.0.0.1, MAP *.zenior.test 127.0.0.1, EXCLUDE localhost" \
  "https://zenior.test/login"
