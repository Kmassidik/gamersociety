import { mutateDb, readDb } from '$lib/server/jsonDb';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url }) => {
	const game = url.searchParams.get('game') ?? 'Semua';
	const role = url.searchParams.get('role') ?? 'Semua';
	const patch = url.searchParams.get('patch') ?? 'Semua';
	const db = readDb();
	const published = db.metaBuilds.filter((m) => m.status === 'published');
	const roles = ['Semua', ...new Set(published.map((m) => m.role))];
	const patches = ['Semua', ...new Set(published.map((m) => m.patch))];
	return {
		game,
		role,
		patch,
		roles,
		patches,
		builds: published.filter(
			(m) =>
				(game === 'Semua' || m.game === game) &&
				(role === 'Semua' || m.role === role) &&
				(patch === 'Semua' || m.patch === patch)
		)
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
