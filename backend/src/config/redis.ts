import Redis from 'ioredis';
import { env } from './env';

let redisClient: Redis | null = null;
let redisReady = false;

if (env.REDIS_ENABLED) {
  redisClient = new Redis({
    host: env.REDIS_HOST,
    port: env.REDIS_PORT,
    password: env.REDIS_PASSWORD || undefined,
    maxRetriesPerRequest: null,
    lazyConnect: true,
    retryStrategy: (times) => (times > 3 ? null : Math.min(times * 200, 1000)),
  });

  redisClient.on('ready', () => {
    redisReady = true;
    console.log('[Redis] Connected');
  });

  redisClient.on('error', (err) => {
    redisReady = false;
    console.warn('[Redis] Connection warning:', err.message);
  });

  redisClient.connect().catch(() => {
    redisReady = false;
  });
}

export function getRedisClient(): Redis | null {
  return redisReady ? redisClient : null;
}

export async function getOrSetCache<T>(
  key: string,
  ttlSeconds: number,
  fetcher: () => Promise<T>
): Promise<T> {
  const client = getRedisClient();
  if (client) {
    try {
      const cached = await client.get(key);
      if (cached) {
        return JSON.parse(cached) as T;
      }
    } catch {
      // Fallback to DB on cache read failure
    }
  }

  const fresh = await fetcher();

  if (client) {
    try {
      await client.setex(key, ttlSeconds, JSON.stringify(fresh));
    } catch {
      // Ignore cache write errors
    }
  }

  return fresh;
}

export async function invalidateCache(pattern: string): Promise<void> {
  const client = getRedisClient();
  if (!client) return;

  try {
    const keys = await client.keys(pattern);
    if (keys.length > 0) {
      await client.del(...keys);
    }
  } catch {
    // Ignore cache invalidation errors
  }
}
