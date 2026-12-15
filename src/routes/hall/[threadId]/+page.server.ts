import { error, fail } from '@sveltejs/kit';
import { checkRateLimit } from '$lib/server/domain';
import { mutateDb, readDb } from '$lib/server/jsonDb';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
	const db = readDb();
	const thread = db.hallThreads.find((t) => t.id === params.threadId && !t.hidden);
	if (!thread) error(404, 'Thread tidak ditemukan');
	return { thread };
};

export const actions: Actions = {
	comment: async ({ request, params }) => {
		const fd = await request.formData();
		const body = String(fd.get('body') ?? '').trim();
		if (!body) return fail(400, { error: 'Komentar kosong' });
		mutateDb((db) => {
			const t = db.hallThreads.find((x) => x.id === params.threadId);
			if (t) {
				t.comments.push({ id: `c_${Date.now()}`, author: 'dinda', body, createdAt: new Date().toISOString() });
			}
		});
		return { ok: true };
	},
	vote: async ({ request, params }) => {
		if (!checkRateLimit('vote:dinda', 60, 3_600_000)) return fail(429, { error: 'Batas 60 vote/jam' });
		const fd = await request.formData();
		const delta = Number(fd.get('delta') ?? 1) >= 0 ? 1 : -1;
		mutateDb((db) => {
			const t = db.hallThreads.find((x) => x.id === params.threadId);
			if (t) t.votes += delta;
		});
		return { voted: true };
	},
	report: async ({ params }) => {
		mutateDb((db) => {
			const t = db.hallThreads.find((x) => x.id === params.threadId);
			if (t) t.reports.push('Dilaporkan oleh pengguna');
		});
		return { reported: true };
	}
};
