import "server-only";
import { createCatalogCache, redisCatalogConfig } from "./redis-cache-core";

const config = redisCatalogConfig(process.env);
const catalogCache = createCatalogCache(config);
export const cachedCatalogRead = catalogCache.read;
export async function invalidateCatalogCache() {
  if (!config && (process.env.UPSTASH_REDIS_REST_URL || process.env.UPSTASH_REDIS_REST_TOKEN)) return false;
  return await catalogCache.invalidate();
}
