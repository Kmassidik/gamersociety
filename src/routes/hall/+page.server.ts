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

async function parseMediaFile(file: FormDataEntryValue | null): Promise<{ url?: string; error?: string }> {
	if (!(file instanceof File) || file.size === 0) return {};
	if (file.size > 5 * 1024 * 1024) return { error: 'Ukuran gambar maksimal 5 MB.' };
	if (!file.type.startsWith('image/')) return { error: 'File harus berupa gambar.' };
	const buf = Buffer.from(await file.arrayBuffer());
	return { url: `data:${file.type};base64,${buf.toString('base64')}` };
}

function attachMedia(threadId: string, url?: string): void {
	if (!url) return;
	mutateDb((db) => {
		const t = db.hallThreads.find((x) => x.id === threadId);
		if (t) t.mediaUrl = url;
	});
}

function field(fd: FormData, key: string, fallback = ''): string {
	return String(fd.get(key) ?? fallback).trim();
}

export const actions: Actions = {
	create: async ({ request }) => {
		const fd = await request.formData();
		const title = field(fd, 'title');
		const body = field(fd, 'body');
		const game = field(fd, 'game', 'Mobile Legends');
		if (!title || !body) return fail(400, { error: 'Judul dan isi wajib diisi.' });
		const media = await parseMediaFile(fd.get('media'));
		if (media.error) return fail(400, { error: media.error });
		try {
			const thread = addHallThread({ game, title, body, tags: [game.toLowerCase()], author: 'dinda' });
			attachMedia(thread.id, media.url);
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
