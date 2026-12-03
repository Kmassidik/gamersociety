const buckets = new Map<string, number[]>();

export function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
	const now = Date.now();
	const active = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
	if (active.length >= maxRequests) return false;
	active.push(now);
	buckets.set(key, active);
	return true;
}
