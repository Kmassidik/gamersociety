import { readDb } from '$lib/server/jsonDb';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url }) => {
	const db = readDb();
	return {
		games: db.games.filter((g) => g.active),
		products: db.products.filter((p) => p.active),
		refCode: url.searchParams.get('ref') ?? ''
	};
};
