import { computeLeaderboard } from '$lib/server/domain';
import { readDb } from '$lib/server/jsonDb';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	return { rows: computeLeaderboard(readDb()) };
};
