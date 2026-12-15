import { fail, redirect } from '@sveltejs/kit';
import { z } from 'zod';
import { isSupabaseConfigured } from '$lib/server/supabase';
import type { Actions, PageServerLoad } from './$types';

const CredentialsSchema = z.object({
	email: z.string().email('Email tidak valid'),
	password: z.string().min(8, 'Password minimal 8 karakter')
});

export const load: PageServerLoad = async ({ locals }) => {
	if (locals.user) redirect(303, '/settings');
	return { supabaseConfigured: isSupabaseConfigured() };
};

export const actions: Actions = {
	login: async ({ request, locals }) => {
		if (!locals.supabase) return fail(503, { error: 'Supabase Auth belum dikonfigurasi di .env.' });
		const form = await request.formData();
		const parsed = CredentialsSchema.safeParse({
			email: String(form.get('email') ?? ''),
			password: String(form.get('password') ?? '')
		});
		if (!parsed.success) return fail(400, { error: parsed.error.issues[0]?.message ?? 'Input tidak valid' });
		const { error } = await locals.supabase.auth.signInWithPassword(parsed.data);
		if (error) return fail(401, { error: error.message });
		redirect(303, '/settings');
	},
	signup: async ({ request, locals, url }) => {
		if (!locals.supabase) return fail(503, { error: 'Supabase Auth belum dikonfigurasi di .env.' });
		const form = await request.formData();
		const parsed = CredentialsSchema.safeParse({
			email: String(form.get('email') ?? ''),
			password: String(form.get('password') ?? '')
		});
		if (!parsed.success) return fail(400, { error: parsed.error.issues[0]?.message ?? 'Input tidak valid' });
		const { error } = await locals.supabase.auth.signUp({
			...parsed.data,
			options: { emailRedirectTo: `${url.origin}/auth/callback` }
		});
		if (error) return fail(400, { error: error.message });
		return { success: 'Cek inbox email Anda untuk verifikasi akun.' };
	},
	google: async ({ locals, url }) => {
		if (!locals.supabase) return fail(503, { error: 'Supabase Auth belum dikonfigurasi di .env.' });
		const { data, error } = await locals.supabase.auth.signInWithOAuth({
			provider: 'google',
			options: { redirectTo: `${url.origin}/auth/callback` }
		});
		if (error || !data.url) return fail(500, { error: error?.message ?? 'Gagal memulai Google OAuth' });
		redirect(303, data.url);
	}
};
