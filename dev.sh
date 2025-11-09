#!/bin/bash

function cleanup {
  echo "🔄 종료 중..."
  
  # hosts 파일 복원
  if [ -f "$BACKUP_PATH" ]; then
    echo "Restoring hosts file..."
    sudo mv $BACKUP_PATH $HOSTS_PATH
  fi
  
  # resolver 파일 삭제 (선택사항)
  # 개발 중에는 유지해도 무방하지만, 완전히 제거하려면 주석 해제
  # sudo rm -f /etc/resolver/zenior.test
  
  sudo dscacheutil -flushcache; sudo killall -HUP mDNSResponder
  echo "🔄 개발 환경 종료...👋"
  exit
}

trap cleanup SIGINT SIGTERM

HOSTS_PATH="/etc/hosts"
BACKUP_PATH="/etc/hosts.bak"
DNSMASQ_CONF="/opt/homebrew/etc/dnsmasq.conf"
DNSMASQ_CONF_ALT="/usr/local/etc/dnsmasq.conf"
ENTRIES=("127.0.0.1 zenior.test" "127.0.0.1 acme.zenior.test")

echo "🚀 Development 환경 시작..."
echo ""

# dnsmasq 확인 (필수)
if ! command -v dnsmasq &> /dev/null; then
  echo "❌ dnsmasq가 설치되어 있지 않습니다."
  echo ""
  echo "📦 설치 방법:"
  echo "   1. Homebrew로 설치:"
  echo "      brew install dnsmasq"
  echo ""
  echo "   2. dnsmasq 설정 파일에 추가:"
  echo "      echo 'address=/.zenior.test/127.0.0.1' >> /opt/homebrew/etc/dnsmasq.conf"
  echo "      (또는 /usr/local/etc/dnsmasq.conf)"
  echo ""
  echo "   3. dnsmasq 시작:"
  echo "      brew services start dnsmasq"
  echo ""
  echo "   4. macOS DNS 설정:"
  echo "      System Settings > Network > DNS에서 127.0.0.1 추가"
  echo ""
  echo "설치 후 다시 실행해주세요."
  exit 1
fi

echo "🔍 dnsmasq가 설치되어 있습니다."

# dnsmasq 설정 파일 찾기
DNSMASQ_CONFIG=""
if [ -f "$DNSMASQ_CONF" ]; then
  DNSMASQ_CONFIG="$DNSMASQ_CONF"
elif [ -f "$DNSMASQ_CONF_ALT" ]; then
  DNSMASQ_CONFIG="$DNSMASQ_CONF_ALT"
fi

if [ -z "$DNSMASQ_CONFIG" ]; then
  echo "❌ dnsmasq 설정 파일을 찾을 수 없습니다."
  echo "   다음 위치를 확인하세요:"
  echo "   - /opt/homebrew/etc/dnsmasq.conf"
  echo "   - /usr/local/etc/dnsmasq.conf"
  exit 1
fi

echo "📝 dnsmasq 설정 파일 확인: $DNSMASQ_CONFIG"

# zenior.test와 *.zenior.test 설정 확인 및 추가
NEEDS_RESTART=false

# 루트 도메인 설정 확인
if ! grep -q "address=/zenior.test/127.0.0.1" "$DNSMASQ_CONFIG"; then
  echo "➕ dnsmasq에 zenior.test 설정 추가 중..."
  echo "address=/zenior.test/127.0.0.1" | sudo tee -a "$DNSMASQ_CONFIG" > /dev/null
  echo "✅ zenior.test -> 127.0.0.1 설정 완료"
  NEEDS_RESTART=true
fi

# 와일드카드 설정 확인
if ! grep -q "address=/.zenior.test/127.0.0.1" "$DNSMASQ_CONFIG"; then
  echo "➕ dnsmasq에 와일드카드 설정 추가 중..."
  echo "address=/.zenior.test/127.0.0.1" | sudo tee -a "$DNSMASQ_CONFIG" > /dev/null
  echo "✅ *.zenior.test -> 127.0.0.1 와일드카드 설정 완료"
  NEEDS_RESTART=true
fi

# 설정이 변경되었으면 dnsmasq 재시작
if [ "$NEEDS_RESTART" = true ]; then
  # 기존 dnsmasq 중지
  if brew services list 2>/dev/null | grep -q "dnsmasq.*started"; then
    echo "🔄 기존 dnsmasq 중지 중..."
    sudo brew services stop dnsmasq 2>/dev/null || brew services stop dnsmasq
    sleep 1
  fi
  
  # root로 실행하기 위해 sudo로 시작
  echo "🔄 dnsmasq 시작 중... (root 권한 필요)"
  if sudo brew services start dnsmasq 2>/dev/null; then
    echo "✅ dnsmasq가 시작되었습니다."
  else
    echo "⚠️  brew services로 시작 실패. 직접 실행 시도..."
    # 직접 sudo dnsmasq 실행 시도
    if sudo dnsmasq --test 2>/dev/null; then
      echo "✅ dnsmasq 설정 검증 성공"
      # launchd로 실행
      sudo launchctl load -w /Library/LaunchDaemons/homebrew.mxcl.dnsmasq.plist 2>/dev/null || \
      sudo launchctl load -w /System/Library/LaunchDaemons/homebrew.mxcl.dnsmasq.plist 2>/dev/null || \
      echo "⚠️  launchctl 로드 실패. 수동 실행 필요"
    fi
  fi
  sleep 3
else
  echo "✅ dnsmasq 설정이 이미 완료되어 있습니다."
fi

# macOS DNS 설정 확인
echo "ℹ️  macOS DNS 설정 확인:"
echo "   System Settings > Network > DNS에서 127.0.0.1이 추가되어 있어야 합니다."
echo ""

echo "✅ dnsmasq를 사용하여 *.zenior.test 와일드카드가 활성화되었습니다."

echo ""
echo "🔄 dnsmasq 서비스 상태 확인..."

# brew services와 launchctl 모두 확인
DNSMASQ_RUNNING=false
if brew services list 2>/dev/null | grep -q "dnsmasq.*started"; then
  DNSMASQ_RUNNING=true
elif launchctl list 2>/dev/null | grep -q "homebrew.mxcl.dnsmasq"; then
  DNSMASQ_RUNNING=true
elif pgrep -x dnsmasq > /dev/null; then
  DNSMASQ_RUNNING=true
fi

if [ "$DNSMASQ_RUNNING" = true ]; then
  echo "✅ dnsmasq가 실행 중입니다."
else
  echo "⚠️  dnsmasq가 실행되지 않았습니다. 시작 중..."
  echo "   (root 권한이 필요합니다)"
  
  # sudo로 dnsmasq 시작 시도
  if sudo brew services start dnsmasq 2>/dev/null; then
    echo "✅ dnsmasq가 시작되었습니다."
    # 서비스가 시작될 때까지 잠시 대기
    sleep 2
  else
    echo "⚠️  brew services로 시작 실패. 직접 실행 시도 중..."
    # dnsmasq가 이미 실행 중인지 다시 확인
    if pgrep -x dnsmasq > /dev/null; then
      echo "✅ dnsmasq가 이미 실행 중입니다."
    else
      echo "❌ dnsmasq 시작 실패"
      echo ""
      echo "수동으로 시작해주세요:"
      echo "   sudo brew services start dnsmasq"
      echo ""
      echo "또는 직접 실행:"
      echo "   sudo dnsmasq"
      exit 1
    fi
  fi
fi

echo ""
echo "🔄 DNS 설정 확인..."
# macOS resolver를 사용한 간단한 방법 (네트워크 인터페이스별 설정 불필요)
RESOLVER_DIR="/etc/resolver"
RESOLVER_FILE="$RESOLVER_DIR/zenior.test"

if [ ! -d "$RESOLVER_DIR" ]; then
  echo "📁 resolver 디렉토리 생성 중..."
  sudo mkdir -p "$RESOLVER_DIR"
fi

if [ ! -f "$RESOLVER_FILE" ] || ! grep -q "nameserver 127.0.0.1" "$RESOLVER_FILE" 2>/dev/null; then
  echo "📝 resolver 파일 생성 중..."
  echo "nameserver 127.0.0.1" | sudo tee "$RESOLVER_FILE" > /dev/null
  echo "✅ zenior.test 도메인에 대한 resolver 설정 완료"
  echo "   (이제 zenior.test와 *.zenior.test는 자동으로 dnsmasq를 사용합니다)"
else
  echo "✅ resolver 설정이 이미 완료되어 있습니다."
fi

echo ""
echo "🔄 dnsmasq 서비스 상태 확인..."
# 53번 포트 사용 중인 프로세스 확인
PORT53_PROCESS=$(sudo lsof -i :53 -sTCP:LISTEN 2>/dev/null | grep -v COMMAND | head -1)
if echo "$PORT53_PROCESS" | grep -q dnsmasq; then
  echo "✅ dnsmasq가 53번 포트에서 리스닝 중입니다."
elif [ -n "$PORT53_PROCESS" ]; then
  PORT53_OWNER=$(echo "$PORT53_PROCESS" | awk '{print $3}')
  echo "⚠️  53번 포트가 다른 프로세스에 의해 사용 중입니다:"
  echo "   $PORT53_PROCESS"
  echo "   (소유자: $PORT53_OWNER)"
  echo ""
  echo "   해결 방법:"
  echo "   1. mDNSResponder 중지 (권장하지 않음):"
  echo "      sudo launchctl unload -w /System/Library/LaunchDaemons/com.apple.mDNSResponder.plist"
  echo "   2. 또는 dnsmasq를 다른 포트에서 실행 (복잡함)"
  echo ""
  # dnsmasq 프로세스는 실행 중인지 확인
  if pgrep -x dnsmasq > /dev/null; then
    echo "   ℹ️  dnsmasq 프로세스는 실행 중이지만 53번 포트를 사용하지 못합니다."
  fi
elif pgrep -x dnsmasq > /dev/null; then
  echo "⚠️  dnsmasq 프로세스는 실행 중이지만 53번 포트를 사용하지 못할 수 있습니다."
  echo "   (root 권한이 필요할 수 있습니다)"
else
  echo "❌ dnsmasq 프로세스가 실행되지 않았습니다."
  exit 1
fi

echo ""
echo "🔄 dnsmasq 직접 테스트..."
# dnsmasq가 실제로 작동하는지 직접 테스트
if host zenior.test 127.0.0.1 2>/dev/null | grep -q "127.0.0.1"; then
  echo "✅ dnsmasq가 zenior.test를 올바르게 해석합니다."
else
  echo "❌ dnsmasq가 zenior.test를 해석하지 못합니다."
  echo "   dnsmasq 설정을 확인하세요:"
  echo "   cat $DNSMASQ_CONFIG | grep zenior.test"
  echo ""
  echo "   dnsmasq 로그 확인:"
  echo "   tail -20 /opt/homebrew/var/log/dnsmasq.log 2>/dev/null || echo '로그 파일 없음'"
  exit 1
fi

echo ""
echo "🔄 도메인 해석 확인..."
# DNS 설정 변경 후에는 이미 캐시가 삭제되었으므로 바로 확인
sleep 1

DNS_RESOLVED=false

# dig로 DNS 해석 확인 (가장 정확)
if command -v dig &> /dev/null; then
  # dnsmasq 직접 테스트 (첫 번째 결과만 사용)
  DIG_RESULT=$(dig +short zenior.test @127.0.0.1 2>/dev/null | head -1 | tr -d '\n')
  if [ "$DIG_RESULT" = "127.0.0.1" ]; then
    echo "✅ dig 성공: zenior.test -> 127.0.0.1 (dnsmasq를 통해)"
    DNS_RESOLVED=true
  else
    echo "❌ dig 실패: zenior.test (결과: $DIG_RESULT)"
  fi
  
  # 시스템 DNS로 해석 확인 (첫 번째 결과만 사용)
  SYSTEM_DIG=$(dig +short zenior.test 2>/dev/null | head -1 | tr -d '\n')
  if [ "$SYSTEM_DIG" = "127.0.0.1" ]; then
    echo "✅ 시스템 DNS 해석 성공: zenior.test -> 127.0.0.1"
    DNS_RESOLVED=true
  elif [ -z "$SYSTEM_DIG" ]; then
    echo "⚠️  시스템 DNS 해석 실패: zenior.test (결과 없음)"
    echo "   (시스템이 dnsmasq를 사용하지 않고 있습니다)"
  else
    echo "⚠️  시스템 DNS 해석 실패: zenior.test -> $SYSTEM_DIG (예상: 127.0.0.1)"
    echo "   (시스템이 dnsmasq를 사용하지 않고 있습니다)"
  fi
fi

# dscacheutil로 확인
RESOLVED_IP=$(dscacheutil -q host -a name zenior.test 2>/dev/null | grep "ip_address" | awk '{print $2}' | head -1)
if [ "$RESOLVED_IP" = "127.0.0.1" ]; then
  echo "✅ dscacheutil 해석 성공: zenior.test -> 127.0.0.1"
  DNS_RESOLVED=true
elif [ -n "$RESOLVED_IP" ]; then
  echo "⚠️  dscacheutil 해석: zenior.test -> $RESOLVED_IP (예상: 127.0.0.1)"
else
  echo "❌ dscacheutil 해석 실패: zenior.test"
fi

# DNS 해석 확인 (ping은 ICMP 차단으로 실패할 수 있으므로 DNS 해석만 확인)
SYSTEM_DNS_WORKING=false

# 시스템 DNS로 해석 확인
if dig +short zenior.test 2>/dev/null | head -1 | grep -q "127.0.0.1"; then
  SYSTEM_DNS_WORKING=true
  DNS_RESOLVED=true
fi

if [ "$DNS_RESOLVED" = true ] && [ "$SYSTEM_DNS_WORKING" = true ]; then
  echo ""
  echo "✅ DNS 해석 성공: zenior.test -> 127.0.0.1"
  echo "   (시스템 DNS가 dnsmasq를 사용하고 있습니다)"
  echo ""
else
  # DNS 해석이 실패한 경우
  echo ""
  echo "⚠️  DNS 해석 확인 중..."
  
  # host 명령어로 dnsmasq 직접 확인
  if host zenior.test 127.0.0.1 2>/dev/null | grep -q "127.0.0.1"; then
    echo "✅ dnsmasq는 정상 작동 중입니다."
    echo ""
    echo "⚠️  하지만 시스템 DNS가 dnsmasq를 사용하지 않고 있습니다."
    echo ""
    echo "🔧 해결 방법:"
    echo "   1. DNS 캐시 삭제 (터미널에서 실행):"
    echo "      sudo dscacheutil -flushcache; sudo killall -HUP mDNSResponder"
    echo ""
    echo "   2. 브라우저 완전 종료 후 재시작"
    echo ""
    echo "   3. DNS 설정 확인:"
    echo "      networksetup -getdnsservers \"$INTERFACE_NAME\""
    echo "      (127.0.0.1이 맨 위에 있어야 함)"
    echo ""
    echo "   4. 여전히 안 되면 dnsmasq 재시작:"
    echo "      sudo brew services restart dnsmasq"
    echo ""
    DNS_RESOLVED=true  # dnsmasq는 작동하므로 계속 진행
  else
    echo "❌ DNS 해석 실패"
    echo ""
    echo "🔧 문제 해결 방법:"
    echo "   1. DNS 설정 재확인:"
    echo "      networksetup -getdnsservers \"$INTERFACE_NAME\""
    echo "      (127.0.0.1이 맨 위에 있어야 함)"
    echo ""
    echo "   2. dnsmasq 재시작:"
    echo "      sudo brew services restart dnsmasq"
    echo ""
    echo "   3. DNS 캐시 삭제:"
    echo "      sudo dscacheutil -flushcache; sudo killall -HUP mDNSResponder"
    echo ""
    exit 1
  fi
fi

echo "✅ 개발 환경 준비 완료!"
echo ""
echo "📝 중요: 브라우저에서 zenior.test 접속이 안 되면:"
echo "   1. 터미널에서 DNS 캐시 삭제:"
echo "      sudo dscacheutil -flushcache; sudo killall -HUP mDNSResponder"
echo ""
echo "   2. 브라우저 완전 종료 후 재시작"
echo ""
echo "   3. DNS 해석 확인:"
echo "      dig +short zenior.test"
echo "      (127.0.0.1이 나와야 함)"
echo ""
echo "🌐 브라우저에서 다음 주소로 접속하세요:"
echo "   - http://zenior.test:3000"
echo "   - http://acme.zenior.test:3000"
echo ""

cd service

# SSL 인증서 확인 및 생성
CERT_DIR="../certs/dev"
KEY_PATH="$CERT_DIR/zenior.test-key.pem"
CERT_PATH="$CERT_DIR/zenior.test.pem"

if [ ! -f "$KEY_PATH" ] || [ ! -f "$CERT_PATH" ]; then
  echo "📝 SSL 인증서가 없습니다. 생성 중..."
  
  # mkcert 확인
  if ! command -v mkcert &> /dev/null; then
    echo "❌ mkcert가 설치되어 있지 않습니다."
    echo ""
    echo "📦 설치 방법:"
    echo "   brew install mkcert"
    echo "   mkcert -install"
    echo ""
    echo "설치 후 다시 실행해주세요."
    exit 1
  fi
  
  # 인증서 디렉토리 생성
  mkdir -p "$CERT_DIR"
  cd "$CERT_DIR"
  
  # 인증서 생성
  echo "🔐 SSL 인증서 생성 중..."
  mkcert zenior.test "*.zenior.test" localhost 127.0.0.1
  
  # 파일 이름 변경
  if [ -f "zenior.test+3.pem" ]; then
    mv zenior.test+3.pem zenior.test.pem
    mv zenior.test+3-key.pem zenior.test-key.pem
  elif [ -f "zenior.test+1.pem" ]; then
    mv zenior.test+1.pem zenior.test.pem
    mv zenior.test+1-key.pem zenior.test-key.pem
  fi
  
  cd - > /dev/null
  
  if [ -f "$KEY_PATH" ] && [ -f "$CERT_PATH" ]; then
    echo "✅ SSL 인증서 생성 완료"
  else
    echo "❌ SSL 인증서 생성 실패"
    exit 1
  fi
else
  echo "✅ SSL 인증서가 이미 존재합니다."
fi

# APP_ENV를 dev로 설정
export APP_ENV=dev
# Next.js가 모든 인터페이스에서 리스닝하도록 설정 (zenior.test 접속을 위해)
export HOSTNAME=0.0.0.0
# NextAuth URL 설정 (HTTPS 사용)
export NEXTAUTH_URL=https://zenior.test:3000

echo "✅ 환경 변수 설정:"
echo "   APP_ENV=$APP_ENV"
echo "   HOSTNAME=$HOSTNAME (모든 인터페이스에서 리스닝)"
echo "   NEXTAUTH_URL=$NEXTAUTH_URL"
echo ""

echo "🌐 Next.js 개발 서버를 시작합니다 (HTTPS)..."
echo "   - https://zenior.test:3000"
echo "   - https://acme.zenior.test:3000"
echo "   - https://localhost:3000"
echo ""

yarn dev

cleanup