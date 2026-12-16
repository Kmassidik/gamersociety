import { readDb } from '$lib/server/jsonDb';
import { fetchLiveCatalog } from '$lib/server/repositories/supabaseCatalog';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url }) => {
	const live = await fetchLiveCatalog().catch(() => null);
	if (live) {
		return {
			games: live.games,
			products: live.products,
			refCode: url.searchParams.get('ref') ?? ''
		};
	}
	const db = readDb();
	return {
		games: db.games.filter((g) => g.active),
		products: db.products.filter((p) => p.active),
		refCode: url.searchParams.get('ref') ?? ''
	};
};
