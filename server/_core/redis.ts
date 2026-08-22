import { createClient, type RedisClientType } from "redis";
import { ENV } from "./env";
import { logger, serializeError } from "./logger";

type RedisClient = RedisClientType;

let client: RedisClient | null = null;
let connectPromise: Promise<RedisClient | null> | null = null;
let unavailableUntil = 0;

export function isRedisConfigured(): boolean {
  return Boolean(ENV.redisUrl);
}

function createRedisClient(): RedisClient {
  const redisClient = createClient({
    url: ENV.redisUrl,
    socket: {
      connectTimeout: ENV.redisConnectTimeoutMs,
      reconnectStrategy: retries => Math.min(retries * 100, 2_000),
    },
  }) as RedisClient;
  redisClient.on("error", error => {
    logger.error({ err: serializeError(error) }, "Redis client error");
  });
  return redisClient;
}

async function getRedisClient(): Promise<RedisClient | null> {
  if (!ENV.redisUrl || Date.now() < unavailableUntil) return null;

  if (!client) client = createRedisClient();
  if (client.isReady) return client;
  if (client.isOpen) {
    client.destroy();
    client = null;
  }
  if (!client) client = createRedisClient();
  if (!connectPromise) {
    const redisClient = client;
    connectPromise = (async () => {
      let timeoutId: ReturnType<typeof setTimeout> | undefined;
      try {
        await Promise.race([
          redisClient.connect(),
          new Promise<never>((_, reject) => {
            timeoutId = setTimeout(() => {
              reject(
                new Error(
                  `Redis connection timed out after ${ENV.redisConnectTimeoutMs}ms`
                )
              );
            }, ENV.redisConnectTimeoutMs);
          }),
        ]);
        return redisClient;
      } catch (error) {
        unavailableUntil = Date.now() + 60_000;
        client = null;
        redisClient.destroy();
        logger.warn(
          { err: serializeError(error) },
          "Redis unavailable; continuing without cache"
        );
        return null;
      } finally {
        if (timeoutId) clearTimeout(timeoutId);
        connectPromise = null;
      }
    })();
  }

  return connectPromise;
}

export async function redisGet(key: string): Promise<string | null> {
  try {
    const redis = await getRedisClient();
    return redis ? await redis.get(key) : null;
  } catch (error) {
    logger.warn({ err: serializeError(error), key }, "Redis GET failed");
    return null;
  }
}

export async function redisSet(
  key: string,
  value: string,
  ttlSeconds: number
): Promise<boolean> {
  try {
    const redis = await getRedisClient();
    if (!redis) return false;
    await redis.set(key, value, { EX: Math.max(1, Math.floor(ttlSeconds)) });
    return true;
  } catch (error) {
    logger.warn({ err: serializeError(error), key }, "Redis SET failed");
    return false;
  }
}

export async function redisDelete(key: string): Promise<boolean> {
  try {
    const redis = await getRedisClient();
    if (!redis) return false;
    await redis.del(key);
    return true;
  } catch (error) {
    logger.warn({ err: serializeError(error), key }, "Redis DEL failed");
    return false;
  }
}

export async function redisExists(key: string): Promise<boolean> {
  try {
    const redis = await getRedisClient();
    return redis ? (await redis.exists(key)) === 1 : false;
  } catch (error) {
    logger.warn({ err: serializeError(error), key }, "Redis EXISTS failed");
    return false;
  }
}

export async function closeRedis(): Promise<void> {
  if (client?.isOpen) await client.quit();
  client = null;
  connectPromise = null;
  unavailableUntil = 0;
}

export function redisKey(...parts: string[]): string {
  return [ENV.appId, ...parts]
    .map(part => part.replace(/[^a-zA-Z0-9:_-]/g, "_"))
    .join(":");
}

export function getRedisStatus() {
  return {
    configured: isRedisConfigured(),
    ready: Boolean(client?.isReady),
  };
}
