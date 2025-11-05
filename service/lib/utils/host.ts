import { getProtocol, getRootDomain } from '@/lib/utils/env';

export const protocol = getProtocol();
export const rootDomain = getRootDomain();


/**
 * 서버 컴포넌트에서 사용할 수 있는 서브도메인 추출 함수
 * @param host - headers().get('host')로 얻은 host 값
 * @returns 서브도메인 또는 null
 * 
 * 지원하는 형식:
 * - localhost: 서브도메인 사용하지 않음 (항상 null 반환)
 * - prod: workspace.zenior.me -> "workspace"
 * - preview: tenant---branch-name.vercel.app -> "tenant"
 */
export const extractSubdomainFromHost = (host: string): string | null => {
  const hostname = host.split(':')[0];
  
  // localhost는 서브도메인 사용 안함
  if (hostname === 'localhost' || hostname.includes('.localhost')) {
    return null;
  }

  // Production 도메인 처리 (예: workspace.zenior.me)
  const prodDomain = 'zenior.me';
  if (hostname.includes(`.${prodDomain}`)) {
    console.log(`Found ${prodDomain} in hostname`);
    const subdomain = hostname.split('.')[0];
    console.log(`Returning subdomain from ${prodDomain}:`, subdomain);
    return subdomain;
  }

  // Preview deployment URLs (tenant---branch-name.vercel.app)
  if (hostname.includes('---') && hostname.endsWith('.vercel.app')) {
    const parts = hostname.split('---');
    return parts.length > 0 ? parts[0] : null;
  }

  // Fallback to rootDomain-based detection
  const rootDomainFormatted = rootDomain.split(':')[0];

  // Regular subdomain detection
  const isSubdomain =
    hostname !== rootDomainFormatted &&
    hostname.endsWith(`.${rootDomainFormatted}`);

  return isSubdomain ? hostname.replace(`.${rootDomainFormatted}`, '') : null;
}