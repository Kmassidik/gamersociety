import { fail, redirect } from '@sveltejs/kit';
import { getServiceSupabase } from '$lib/server/supabaseAdmin';
import type { Actions, PageServerLoad } from './$types';

function mapBuildRow(m: Record<string, unknown>) {
	return {
		id: String(m.id),
		game: String(m.game),
		patch: String(m.patch),
		role: String(m.role),
		rankRange: String(m.rank_range ?? 'Mythic+'),
		tier: String(m.tier),
		winRatePct: Number(m.win_rate_pct ?? 50),
		sampleMatches: Number(m.sample_matches ?? 0),
		title: String(m.title),
		equipment: (m.equipment as string[]) ?? [],
		author: String(m.author),
		votes: Number(m.votes ?? 0)
	};
}

export const load: PageServerLoad = async ({ url }) => {
	const filters = {
		game: url.searchParams.get('game') ?? 'Semua',
		role: url.searchParams.get('role') ?? 'Semua',
		patch: url.searchParams.get('patch') ?? 'Semua'
	};
	const sb = getServiceSupabase();
	if (!sb) return { ...filters, roles: ['Semua'], patches: ['Semua'], builds: [] };

	let query = sb.from('meta_builds').select('*').eq('status', 'published').order('votes', { ascending: false }).limit(50);
	for (const [col, val] of Object.entries(filters)) {
		if (val !== 'Semua') query = query.eq(col, val);
	}

	const rows = (await query).data ?? [];
	return {
		...filters,
		roles: ['Semua', ...new Set(rows.map((r) => String(r.role)))],
		patches: ['Semua', ...new Set(rows.map((r) => String(r.patch)))],
		builds: rows.map(mapBuildRow)
	};
};

export const actions: Actions = {
	upvote: async ({ request, locals }) => {
		if (!locals.user) redirect(303, '/login?next=/meta');
		const sb = getServiceSupabase();
		if (!sb) return fail(503, { error: 'Database belum terhubung.' });
		const id = String((await request.formData()).get('id') ?? '');
		const { data: cur } = await sb.from('meta_builds').select('votes').eq('id', id).maybeSingle();
		if (!cur) return fail(404, { error: 'Build tidak ditemukan.' });
		await sb.from('meta_builds').update({ votes: Number(cur.votes ?? 0) + 1 }).eq('id', id);
		return { ok: true };
	}
};
