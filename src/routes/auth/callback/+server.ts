import type { User } from '@supabase/supabase-js';
import { redirect } from '@sveltejs/kit';
import { createSupabaseAdminClient } from '$lib/server/supabase';
import type { RequestHandler } from './$types';

async function syncUserProfile(user: User, userAgent: string | null): Promise<void> {
	const admin = createSupabaseAdminClient();
	if (!admin) return;
	const rawHandle = user.email?.split('@')[0] ?? `gamer_${user.id.slice(0, 6)}`;
	const handle = rawHandle.replace(/[^a-z0-9_]/gi, '').toLowerCase();
	const name = String(user.user_metadata?.full_name ?? handle);
	await admin.from('profiles').upsert({ id: user.id, handle, name, role: 'gamer' }, { onConflict: 'id', ignoreDuplicates: true });
	await admin.from('user_login_events').insert({ user_id: user.id, provider: 'google', user_agent: userAgent });
}

export const GET: RequestHandler = async ({ url, locals, request }) => {
	const code = url.searchParams.get('code');
	if (code && locals.supabase) {
		const { data } = await locals.supabase.auth.exchangeCodeForSession(code);
		if (data.user) {
			await syncUserProfile(data.user, request.headers.get('user-agent'));
		}
	}
	redirect(303, '/');
};
