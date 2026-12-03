import { fail } from '@sveltejs/kit';
import { addHallThread, checkRateLimit } from '$lib/server/domain';
import { mutateDb, readDb } from '$lib/server/jsonDb';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url }) => {
	const game = url.searchParams.get('game') ?? 'Semua';
	const sort = url.searchParams.get('sort') ?? 'terbaru';
	const db = readDb();
	let threads = db.hallThreads.filter((t) => !t.hidden && (game === 'Semua' || t.game === game));
	if (sort === 'populer') threads = [...threads].sort((a, b) => b.votes - a.votes);
	if (sort === 'ramai') threads = [...threads].sort((a, b) => b.comments.length - a.comments.length);
	return { threads, game, sort };
};

export const actions: Actions = {
	create: async ({ request }) => {
		const fd = await request.formData();
		const title = String(fd.get('title') ?? '').trim();
		const body = String(fd.get('body') ?? '').trim();
		const game = String(fd.get('game') ?? 'Mobile Legends');
		if (!title || !body) return fail(400, { error: 'Judul dan isi wajib diisi.' });
		try {
			addHallThread({ game, title, body, tags: [game.toLowerCase()], author: 'dinda' });
			return { created: true };
		} catch (e) {
			return fail(429, { error: e instanceof Error ? e.message : 'Rate limit' });
		}
	},
	vote: async ({ request }) => {
		if (!checkRateLimit('vote:dinda', 60, 3_600_000)) return fail(429, { error: 'Batas 60 vote/jam' });
		const fd = await request.formData();
		const id = String(fd.get('id') ?? '');
		const delta = Number(fd.get('delta') ?? 1) >= 0 ? 1 : -1;
		mutateDb((db) => {
			const t = db.hallThreads.find((x) => x.id === id);
			if (t) t.votes += delta;
		});
		return { voted: true };
	},
	report: async ({ request }) => {
		const fd = await request.formData();
		const id = String(fd.get('id') ?? '');
		mutateDb((db) => {
			const t = db.hallThreads.find((x) => x.id === id);
			if (t) t.reports.push('Dilaporkan oleh pengguna');
		});
		return { reported: true };
	}
};
