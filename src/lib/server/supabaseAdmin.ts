import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let cached: SupabaseClient | null = null;

export function isServiceSupabaseReady(): boolean {
	if (process.env.SUPABASE_DRY_RUN === 'true') return false;
	return Boolean(process.env.PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

export function getServiceSupabase(): SupabaseClient | null {
	if (!isServiceSupabaseReady()) return null;
	if (!cached) {
		cached = createClient(process.env.PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
			auth: { persistSession: false, autoRefreshToken: false }
		});
	}
	return cached;
}
