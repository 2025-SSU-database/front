export const protocol =
  process.env.NODE_ENV === 'production' ? 'https' : 'http';
export const rootDomain =
  process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'senior.test';

/**
 * 서버 컴포넌트에서 사용할 수 있는 서브도메인 추출 함수
 * @param host - headers().get('host')로 얻은 host 값
 * @returns 서브도메인 또는 null
 */
export const extractSubdomainFromHost = (host: string): string | null => {
  const hostname = host.split(':')[0];
  
  const isDev = process.env.NODE_ENV === 'development';
  const devDomain = 'myaca.test';
  const prodDomain = 'myaca.co.kr';

  // Development environment
  if (isDev && (hostname.includes(devDomain) || hostname.includes('127.0.0.1') || hostname.includes('localhost'))) {
    if (hostname.includes(`.${devDomain}`)) {
      return hostname.split('.')[0];
    }
    if (hostname.includes('.localhost')) {
      return hostname.split('.')[0];
    }
    return null;
  }

  // Production environment
  if (!isDev && hostname.includes(`.${prodDomain}`)) {
    console.log(`Found ${prodDomain} in hostname`);
    const subdomain = hostname.split('.')[0];
    console.log(`Returning subdomain from ${prodDomain}:`, subdomain);
    return subdomain;
  }

  // Handle preview deployment URLs (tenant---branch-name.vercel.app)
  if (hostname.includes('---') && hostname.endsWith('.vercel.app')) {
    const parts = hostname.split('---');
    return parts.length > 0 ? parts[0] : null;
  }

  // Fallback to rootDomain-based detection
  const rootDomainFormatted = rootDomain.split(':')[0];

  // Regular subdomain detection
  const isSubdomain =
    hostname !== rootDomainFormatted &&
    hostname !== `www.${rootDomainFormatted}` &&
    hostname.endsWith(`.${rootDomainFormatted}`);

  return isSubdomain ? hostname.replace(`.${rootDomainFormatted}`, '') : null;
}