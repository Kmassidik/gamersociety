import { error } from '@sveltejs/kit';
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
		if (!body) return { error: 'Komentar kosong' };
		mutateDb((db) => {
			const t = db.hallThreads.find((x) => x.id === params.threadId);
			if (t) {
				t.comments.push({ id: `c_${Date.now()}`, author: 'dinda', body, createdAt: new Date().toISOString() });
			}
		});
		return { ok: true };
	}
};
