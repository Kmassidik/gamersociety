import { fail, redirect } from '@sveltejs/kit';
import { getServiceSupabase } from '$lib/server/supabaseAdmin';
import type { Actions, PageServerLoad } from './$types';

function sanitizeHttpsUrl(raw: string): string | undefined {
	const clean = raw.trim();
	if (!clean) return undefined;
	try {
		const u = new URL(clean);
		return u.protocol === 'https:' ? u.toString() : undefined;
	} catch {
		return undefined;
	}
}

function parseProfilePayload(f: FormData) {
	const name = String(f.get('name') ?? '').trim().slice(0, 80);
	const handle = String(f.get('handle') ?? '').trim().toLowerCase();
	const bio = String(f.get('bio') ?? '').trim().slice(0, 240);
	const favRaw = String(f.get('favorite_games') ?? '');
	const favorite_games = favRaw.split(',').map((s) => s.trim()).filter(Boolean).slice(0, 10);
	const social_links: Record<string, string> = {};
	for (const key of ['youtube', 'tiktok', 'instagram', 'discord']) {
		const val = sanitizeHttpsUrl(String(f.get(`social_${key}`) ?? ''));
		if (val) social_links[key] = val;
	}
	return { name, handle, bio, favorite_games, social_links };
}

function resolveAvatar(meta: Record<string, unknown> | undefined): string | null {
	if (typeof meta?.avatar_url === 'string') return meta.avatar_url;
	if (typeof meta?.picture === 'string') return meta.picture;
	return null;
}

function defaultProfile(email: string) {
	return { handle: 'gamer', name: email.split('@')[0] || 'Gamer', bio: '', role: 'gamer', favorite_games: [] as string[], social_links: {} as Record<string, string> };
}

async function fetchLiveSettings(userId: string, email: string) {
	const sb = getServiceSupabase();
	if (!sb) {
		return { profile: defaultProfile(email), merchant: null, orders: [], notifications: [], tickets: [], loginEvents: [] };
	}
	const [pRes, mRes, oRes, nRes, tRes, lRes] = await Promise.all([
		sb.from('profiles').select('handle, name, bio, role, favorite_games, social_links, created_at').eq('id', userId).maybeSingle(),
		sb.from('merchants').select('store_name, kyc_status, rejection_reason').eq('user_id', userId).maybeSingle(),
		sb.from('orders').select('id, product_id, product_name, target_id, target_zone, total_price, payment_method, status, mayar_payment_link, sn_receipt, created_at').eq('user_id', userId).order('created_at', { ascending: false }).limit(100),
		sb.from('notifications').select('id, title, body, read_at, created_at').eq('user_id', userId).order('created_at', { ascending: false }).limit(30),
		sb.from('support_tickets').select('id, order_id, subject, message, status, created_at').eq('user_id', userId).order('created_at', { ascending: false }).limit(30),
		sb.from('user_login_events').select('id, provider, user_agent, created_at').eq('user_id', userId).order('created_at', { ascending: false }).limit(10)
	]);
	return {
		profile: pRes.data ?? defaultProfile(email),
		merchant: mRes.data ?? null,
		orders: oRes.data ?? [],
		notifications: nRes.data ?? [],
		tickets: tRes.data ?? [],
		loginEvents: lRes.data ?? []
	};
}

export const load: PageServerLoad = async ({ locals, url }) => {
	if (!locals.user) redirect(303, '/login?next=/settings');
	const userEmail = locals.user.email ?? '';
	const meta = locals.user.user_metadata as Record<string, unknown> | undefined;
	const live = await fetchLiveSettings(locals.user.id, userEmail);
	return { tab: url.searchParams.get('tab') ?? 'profile', userEmail, avatarUrl: resolveAvatar(meta), ...live };
};

function parseTicketForm(f: FormData) {
	return {
		order_id: String(f.get('order_id') ?? '').trim() || null,
		subject: String(f.get('subject') ?? '').trim().slice(0, 120),
		message: String(f.get('message') ?? '').trim().slice(0, 1000)
	};
}

export const actions: Actions = {
	updateProfile: async ({ request, locals }) => {
		const sb = getServiceSupabase();
		if (!sb || !locals.user) return fail(401, { error: 'Silakan login terlebih dahulu.' });
		const payload = parseProfilePayload(await request.formData());
		if (!payload.name) return fail(400, { error: 'Nama wajib diisi.' });
		if (!/^[a-z0-9_]{3,24}$/.test(payload.handle)) {
			return fail(400, { error: 'Handle harus 3–24 karakter (huruf kecil, angka, underscore).' });
		}
		const { error } = await sb.from('profiles').update({ ...payload, updated_at: new Date().toISOString() }).eq('id', locals.user.id);
		if (error) return fail(400, { error: error.message.includes('unique') ? 'Handle sudah dipakai pengguna lain.' : error.message });
		return { success: 'Profil berhasil diperbarui.' };
	},
	createTicket: async ({ request, locals }) => {
		const sb = getServiceSupabase();
		if (!sb || !locals.user) return fail(401, { error: 'Silakan login terlebih dahulu.' });
		const ticket = parseTicketForm(await request.formData());
		if (!ticket.subject || !ticket.message) return fail(400, { error: 'Subjek dan pesan kendala wajib diisi.' });
		const { error } = await sb.from('support_tickets').insert({ user_id: locals.user.id, ...ticket });
		return error ? fail(400, { error: error.message }) : { success: 'Tiket bantuan berhasil dikirim.' };
	},
	markNotificationsRead: async ({ locals }) => {
		const sb = getServiceSupabase();
		if (!sb || !locals.user) return fail(401, { error: 'Unauthorized' });
		await sb.from('notifications').update({ read_at: new Date().toISOString() }).eq('user_id', locals.user.id).is('read_at', null);
		return { success: 'Semua notifikasi ditandai sudah dibaca.' };
	},
	changePassword: async ({ request, locals }) => {
		if (!locals.supabase || !locals.user) return fail(401, { error: 'Silakan login terlebih dahulu.' });
		const password = String((await request.formData()).get('password') ?? '');
		if (password.length < 8) return fail(400, { error: 'Password baru minimal 8 karakter.' });
		const { error } = await locals.supabase.auth.updateUser({ password });
		if (error) return fail(400, { error: error.message });
		return { success: 'Password berhasil diperbarui.' };
	},
	signOutAll: async ({ locals }) => {
		if (locals.supabase) await locals.supabase.auth.signOut({ scope: 'global' });
		redirect(303, '/login');
	}
};
