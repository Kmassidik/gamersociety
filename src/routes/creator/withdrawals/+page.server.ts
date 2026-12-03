import { readDb } from '$lib/server/jsonDb';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const db = readDb();
	return { withdrawals: db.withdrawals };
};
