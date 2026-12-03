import { mutateDb, readDb } from '$lib/server/jsonDb';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url }) => {
	const game = url.searchParams.get('game') ?? 'Semua';
	const db = readDb();
	return {
		game,
		builds: db.metaBuilds.filter((m) => m.status === 'published' && (game === 'Semua' || m.game === game))
	};
};

export const actions: Actions = {
	upvote: async ({ request }) => {
		const fd = await request.formData();
		const id = String(fd.get('id') ?? '');
		mutateDb((db) => {
			const m = db.metaBuilds.find((x) => x.id === id);
			if (m) m.votes += 1;
		});
		return { ok: true };
	}
};
