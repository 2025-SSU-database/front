#!/bin/bash

# mkcert 설치 확인
if ! command -v mkcert &> /dev/null; then
    echo "❌ mkcert가 설치되어 있지 않습니다."
    echo "설치 방법: brew install mkcert"
    exit 1
fi

# mkcert 초기화 (이미 되어있으면 스킵됨)
echo "🔧 mkcert 초기화..."
mkcert -install

# 인증서 생성
echo "📜 SSL 인증서 생성 중..."
cd certs
mkcert zenior.test "*.zenior.test"

echo "✅ SSL 인증서 생성 완료!"
echo "생성된 파일:"
ls -lh

cd ..

