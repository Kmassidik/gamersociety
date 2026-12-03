import { readDb } from '$lib/server/jsonDb';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url }) => {
	const q = (url.searchParams.get('q') ?? '').trim().toLowerCase();
	const db = readDb();
	return {
		q,
		games: db.games.filter((g) => !q || g.name.toLowerCase().includes(q)),
		products: db.products.filter((p) => !q || `${p.name} ${p.gameName ?? ''} ${p.category}`.toLowerCase().includes(q)),
		threads: db.hallThreads.filter((t) => !t.hidden && (!q || `${t.title} ${t.game}`.toLowerCase().includes(q))),
		metas: db.metaBuilds.filter((m) => m.status === 'published' && (!q || `${m.title} ${m.game} ${m.role}`.toLowerCase().includes(q)))
	};
};
