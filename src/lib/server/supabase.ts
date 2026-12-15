import { createServerClient } from '@supabase/ssr';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Cookies } from '@sveltejs/kit';

export function isSupabaseConfigured(): boolean {
	return Boolean(process.env.PUBLIC_SUPABASE_URL && process.env.PUBLIC_SUPABASE_ANON_KEY);
}

export function createSupabaseServerClient(cookies: Cookies): SupabaseClient | null {
	const url = process.env.PUBLIC_SUPABASE_URL;
	const anon = process.env.PUBLIC_SUPABASE_ANON_KEY;
	if (!url || !anon) return null;
	return createServerClient(url, anon, {
		cookies: {
			getAll: () => cookies.getAll(),
			setAll: (list) => {
				for (const { name, value, options } of list) {
					cookies.set(name, value, { ...options, path: '/' });
				}
			}
		}
	});
}

export function createSupabaseAdminClient(): SupabaseClient | null {
	const url = process.env.PUBLIC_SUPABASE_URL;
	const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
	if (!url || !serviceKey) return null;
	return createClient(url, serviceKey, {
		auth: { persistSession: false, autoRefreshToken: false }
	});
}
