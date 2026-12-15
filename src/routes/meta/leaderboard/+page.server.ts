import { computeLeaderboard } from '$lib/server/domain';
import { readDb } from '$lib/server/jsonDb';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url }) => {
	const period = url.searchParams.get('period') ?? 'all';
	const db = readDb();
	const now = Date.now();
	const cutoff =
		period === 'weekly'
			? now - 7 * 86_400_000
			: period === 'monthly'
				? now - 30 * 86_400_000
				: 0;
	const filteredDb =
		cutoff > 0
			? {
					...db,
					metaBuilds: db.metaBuilds.filter((m) => new Date(m.createdAt).getTime() >= cutoff)
				}
			: db;
	return { period, rows: computeLeaderboard(filteredDb) };
};
