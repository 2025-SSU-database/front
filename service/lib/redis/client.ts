import Redis from 'ioredis';
import { getAppEnv } from '@/lib/utils/env';

/**
 * 환경별 키 prefix
 * 개발/프로덕션이 같은 Redis를 사용할 때 키 충돌 방지
 */
const ENV_PREFIX = getAppEnv() === 'prod' ? 'prod' : 'dev';

/**
 * Redis Client Singleton
 * 
 * Redis Cloud를 사용하며, 환경별로 키 prefix를 자동으로 추가합니다.
 * localhost 환경에서는 Redis를 사용하지 않습니다.
 */
class RedisClient {
  private static instance: Redis | null = null;

  static getInstance(): Redis | null {
    if (!this.instance) {
      // Redis Cloud URL 사용 (우선순위 높음)

      if(
        !process.env.REDIS_HOST || 
        !process.env.REDIS_PORT || 
        !process.env.REDIS_PASSWORD || 
        !process.env.REDIS_DB
      ) {
        console.log('📝 Redis is disabled (Redis environment variables are not set)');
        return null;
      }

      const port = parseInt(process.env.REDIS_PORT!);
      const db = parseInt(process.env.REDIS_DB!);
      
      if (isNaN(port)) {
        console.error('❌ Invalid REDIS_PORT or REDIS_DB value');
        return null;
      }

      this.instance = new Redis({
        host: process.env.REDIS_HOST,
        port,
        password: process.env.REDIS_PASSWORD,
        db,
        retryStrategy: (times) => {
          const delay = Math.min(times * 50, 2000);
          return delay;
        },
        maxRetriesPerRequest: 3,
        enableReadyCheck: true,
        enableOfflineQueue: true,
      });

      this.instance.on('error', (error) => {
        console.error('❌ Redis connection error:', error);
      });

      this.instance.on('connect', () => {
        console.log(`✅ Redis connected (${ENV_PREFIX})`);
      });

      this.instance.on('ready', () => {
        console.log(`🚀 Redis ready (${ENV_PREFIX})`);
      });
    }

    return this.instance;
  }

  static async disconnect() {
    if (this.instance) {
      await this.instance.quit();
      this.instance = null;
    }
  }
}

export function getRedis(): Redis | null {
  return RedisClient.getInstance();
}

/**
 * 환경별 키 생성
 * dev와 prod 환경의 키를 분리합니다.
 */
function getEnvKey(key: string): string {
  return `${ENV_PREFIX}:${key}`;
}

/**
 * Refresh Token 저장
 * 
 * @param userId - 사용자 ID
 * @param refreshToken - Cognito Refresh Token
 * @param expiresIn - 만료 시간 (초) - 기본 30일
 * 
 * @example
 * ```ts
 * // dev 환경: dev:refresh_token:user-123
 * // prod 환경: prod:refresh_token:user-123
 * await storeRefreshToken('user-123', 'token...');
 * ```
 */
export async function storeRefreshToken(
  userId: string,
  refreshToken: string,
  expiresIn: number = 30 * 24 * 60 * 60 // 30일
) {
  const redis = getRedis();
  if (!redis) {
    console.log('📝 Redis is disabled, skipping refresh token storage');
    return;
  }
  const key = getEnvKey(`refresh_token:${userId}`);
  
  // expiresIn을 정수로 보장
  const ttl = Math.floor(Number(expiresIn));
  if (isNaN(ttl) || ttl <= 0) {
    throw new Error(`Invalid expiresIn value: ${expiresIn}`);
  }
  
  await redis.setex(key, ttl, refreshToken);
  console.log(`✅ Stored refresh token: ${key} (TTL: ${ttl}s)`);
}

/**
 * Refresh Token 가져오기
 * 
 * @param userId - 사용자 ID
 * @returns Refresh Token 또는 null
 */
export async function getRefreshToken(userId: string): Promise<string | null> {
  const redis = getRedis();
  if (!redis) {
    console.log('📝 Redis is disabled, returning null for refresh token');
    return null;
  }
  const key = getEnvKey(`refresh_token:${userId}`);
  return await redis.get(key);
}

/**
 * Refresh Token 삭제 (로그아웃 시)
 * 
 * @param userId - 사용자 ID
 */
export async function deleteRefreshToken(userId: string): Promise<void> {
  const redis = getRedis();
  if (!redis) {
    console.log('📝 Redis is disabled, skipping refresh token deletion');
    return;
  }
  const key = getEnvKey(`refresh_token:${userId}`);
  await redis.del(key);
  console.log(`🗑️ Deleted refresh token: ${key}`);
}

/**
 * 모든 사용자 세션 삭제 (보안 이슈 시)
 * 
 * @param userId - 사용자 ID
 */
export async function deleteAllUserSessions(userId: string): Promise<void> {
  const redis = getRedis();
  if (!redis) {
    console.log('📝 Redis is disabled, skipping session deletion');
    return;
  }
  const pattern = getEnvKey(`refresh_token:${userId}*`);
  const keys = await redis.keys(pattern);
  
  if (keys.length > 0) {
    await redis.del(...keys);
    console.log(`🗑️ Deleted ${keys.length} sessions for user: ${userId}`);
  }
}

/**
 * 현재 환경의 모든 활성 세션 수 조회
 * 
 * @returns 활성 세션 수
 */
export async function getActiveSessionCount(): Promise<number> {
  const redis = getRedis();
  if (!redis) {
    return 0;
  }
  const pattern = getEnvKey('refresh_token:*');
  const keys = await redis.keys(pattern);
  return keys.length;
}

/**
 * Redis 연결 상태 확인
 * 
 * @returns 연결 여부
 */
export async function checkRedisConnection(): Promise<boolean> {
  const redis = getRedis();
  if (!redis) {
    return false;
  }
  try {
    await redis.ping();
    return true;
  } catch (error) {
    console.error('Redis connection check failed:', error);
    return false;
  }
}

