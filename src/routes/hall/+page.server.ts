import { fail, redirect } from '@sveltejs/kit';
import { getServiceSupabase } from '$lib/server/supabaseAdmin';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url }) => {
	const game = url.searchParams.get('game') ?? 'Semua';
	const sort = url.searchParams.get('sort') ?? 'terbaru';
	const sb = getServiceSupabase();
	if (!sb) return { game, sort, threads: [] };

	let query = sb
		.from('hall_threads')
		.select('id, game, tags, author, title, body, media_url, votes, hidden, created_at')
		.eq('hidden', false)
		.limit(50);
	if (game !== 'Semua') query = query.eq('game', game);
	query = sort === 'populer' ? query.order('votes', { ascending: false }) : query.order('created_at', { ascending: false });

	const { data } = await query;
	const threads = (data ?? []).map((t) => ({
		id: t.id,
		game: t.game,
		tags: t.tags ?? [],
		author: t.author,
		title: t.title,
		body: t.body,
		mediaUrl: t.media_url ?? undefined,
		votes: t.votes ?? 0,
		comments: [] as { id: string }[],
		createdAt: t.created_at
	}));
	return { game, sort, threads };
};

function parseThreadForm(f: FormData) {
	return {
		game: String(f.get('game') ?? 'Mobile Legends').trim(),
		title: String(f.get('title') ?? '').trim().slice(0, 140),
		body: String(f.get('body') ?? '').trim().slice(0, 2000)
	};
}

export const actions: Actions = {
	create: async ({ request, locals }) => {
		if (!locals.user) redirect(303, '/login?next=/hall');
		const sb = getServiceSupabase();
		if (!sb) return fail(503, { error: 'Database belum terhubung.' });

		const thread = parseThreadForm(await request.formData());
		if (!thread.title || !thread.body) return fail(400, { error: 'Judul dan isi thread wajib diisi.' });

		const author = locals.profile?.handle ?? 'gamer';
		const id = `thr_${Date.now().toString(36)}`;
		const { error } = await sb.from('hall_threads').insert({ id, author, ...thread });
		return error ? fail(400, { error: error.message }) : { ok: true };
	},
	vote: async ({ request, locals }) => {
		if (!locals.user) redirect(303, '/login?next=/hall');
		const sb = getServiceSupabase();
		if (!sb) return fail(503, { error: 'Database belum terhubung.' });

		const f = await request.formData();
		const id = String(f.get('id') ?? '');
		const delta = Number(f.get('delta') ?? 1) >= 0 ? 1 : -1;
		const { data: cur } = await sb.from('hall_threads').select('votes').eq('id', id).maybeSingle();
		if (!cur) return fail(404, { error: 'Thread tidak ditemukan.' });
		await sb.from('hall_threads').update({ votes: (cur.votes ?? 0) + delta }).eq('id', id);
		return { ok: true };
	},
	report: async ({ request, locals }) => {
		if (!locals.user) redirect(303, '/login?next=/hall');
		const sb = getServiceSupabase();
		if (!sb) return fail(503, { error: 'Database belum terhubung.' });
		const id = String((await request.formData()).get('id') ?? '');
		const { data: cur } = await sb.from('hall_threads').select('reports').eq('id', id).maybeSingle();
		if (cur) {
			const reports = [...(cur.reports ?? []), locals.user.id];
			await sb.from('hall_threads').update({ reports }).eq('id', id);
		}
		return { ok: true };
	}
};
