const { createServer } = require('https');
const { parse } = require('url');
const next = require('next');
const fs = require('fs');
const path = require('path');

const dev = process.env.NODE_ENV !== 'production';
const hostname = process.env.HOSTNAME || '0.0.0.0';
const port = parseInt(process.env.PORT || '3000', 10);

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

// 인증서 경로
const certDir = path.join(__dirname, '..', 'certs', 'dev');
const keyPath = path.join(certDir, 'zenior.test-key.pem');
const certPath = path.join(certDir, 'zenior.test.pem');

// 인증서 파일 확인
if (!fs.existsSync(keyPath) || !fs.existsSync(certPath)) {
  console.error('❌ SSL 인증서를 찾을 수 없습니다.');
  console.error(`   키 파일: ${keyPath}`);
  console.error(`   인증서 파일: ${certPath}`);
  console.error('');
  console.error('📝 인증서 생성 방법:');
  console.error('   1. mkcert 설치: brew install mkcert');
  console.error('   2. mkcert -install');
  console.error('   3. mkdir -p certs/dev');
  console.error('   4. cd certs/dev');
  console.error('   5. mkcert zenior.test "*.zenior.test"');
  console.error('   6. mv zenior.test+1.pem zenior.test.pem');
  console.error('   7. mv zenior.test+1-key.pem zenior.test-key.pem');
  process.exit(1);
}

const httpsOptions = {
  key: fs.readFileSync(keyPath),
  cert: fs.readFileSync(certPath),
};

app.prepare().then(() => {
  createServer(httpsOptions, async (req, res) => {
    try {
      const parsedUrl = parse(req.url, true);
      await handle(req, res, parsedUrl);
    } catch (err) {
      console.error('Error occurred handling', req.url, err);
      res.statusCode = 500;
      res.end('internal server error');
    }
  }).listen(port, hostname, (err) => {
    if (err) throw err;
    console.log(`> Ready on https://zenior.test:${port}`);
    console.log(`> Ready on https://localhost:${port}`);
  });
});

