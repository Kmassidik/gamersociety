import { fail, redirect } from '@sveltejs/kit';
import { isSupabaseConfigured } from '$lib/server/supabase';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	if (locals.user) redirect(303, '/settings');
	return { supabaseReady: isSupabaseConfigured() };
};

export const actions: Actions = {
	google: async ({ locals, url }) => {
		if (!locals.supabase) {
			return fail(503, { error: 'Supabase belum dikonfigurasi di .env (PUBLIC_SUPABASE_URL).' });
		}
		const origin = process.env.ORIGIN || url.origin;
		const { data, error } = await locals.supabase.auth.signInWithOAuth({
			provider: 'google',
			options: {
				redirectTo: `${origin}/auth/callback`
			}
		});
		if (error || !data.url) {
			return fail(500, { error: error?.message ?? 'Gagal memulai login Google.' });
		}
		redirect(303, data.url);
	}
};
