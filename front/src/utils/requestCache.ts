interface CacheEntry<T> {
  data: T;
  updatedAt: number;
}

const cache = new Map<string, CacheEntry<unknown>>();

export const DEFAULT_LIST_TTL_MS = 60_000;
export const CATEGORIES_TTL_MS = 300_000;

export const getCachedData = <T>(key: string): T | null => {
  const entry = cache.get(key);
  return entry ? (entry.data as T) : null;
};

export const hasFreshCache = (key: string, ttlMs: number) => {
  const entry = cache.get(key);
  return Boolean(entry && Date.now() - entry.updatedAt < ttlMs);
};

export const setCachedData = <T>(key: string, data: T) => {
  cache.set(key, { data, updatedAt: Date.now() });
};

export const invalidateCache = (keyOrPrefix: string) => {
  Array.from(cache.keys()).forEach((key) => {
    if (key === keyOrPrefix || key.startsWith(keyOrPrefix)) {
      cache.delete(key);
    }
  });
};

export const fetchWithCache = async <T>(
  key: string,
  fetcher: () => Promise<T>,
  options: { ttlMs?: number; forceRefresh?: boolean } = {},
) => {
  const ttlMs = options.ttlMs ?? DEFAULT_LIST_TTL_MS;
  const cached = getCachedData<T>(key);

  if (!options.forceRefresh && cached && hasFreshCache(key, ttlMs)) {
    return cached;
  }

  const fresh = await fetcher();
  setCachedData(key, fresh);
  return fresh;
};
