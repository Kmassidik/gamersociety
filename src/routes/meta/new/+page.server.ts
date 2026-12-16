import { fail, redirect } from '@sveltejs/kit';
import { getServiceSupabase } from '$lib/server/supabaseAdmin';
import type { Actions } from './$types';

function parseMetaForm(f: FormData) {
	const tierRaw = String(f.get('tier') ?? 'S').trim();
	return {
		game: String(f.get('game') ?? 'Mobile Legends').trim(),
		patch: String(f.get('patch') ?? '1.9.32').trim(),
		role: String(f.get('role') ?? 'Gold Lane').trim(),
		tier: ['S+', 'S', 'A', 'B'].includes(tierRaw) ? tierRaw : 'S',
		title: String(f.get('title') ?? '').trim().slice(0, 140),
		equipment: String(f.get('equipment') ?? '')
			.split(',')
			.map((s) => s.trim())
			.filter(Boolean)
			.slice(0, 6)
	};
}

export const actions: Actions = {
	default: async ({ request, locals }) => {
		if (!locals.user) redirect(303, '/login?next=/meta/new');
		const sb = getServiceSupabase();
		if (!sb) return fail(503, { error: 'Database belum terhubung.' });

		const build = parseMetaForm(await request.formData());
		if (!build.title) return fail(400, { error: 'Judul Meta Build wajib diisi.' });

		const id = `meta_${Date.now().toString(36)}`;
		const author = locals.profile?.handle ?? 'gamer';
		const { error } = await sb.from('meta_builds').insert({ id, author, status: 'published', ...build });
		if (error) return fail(400, { error: error.message });
		redirect(303, '/meta');
	}
};
