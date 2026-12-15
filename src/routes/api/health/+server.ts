import { json } from '@sveltejs/kit';
import { isSupabaseConfigured } from '$lib/server/supabase';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async () => {
	return json({
		status: 'ok',
		service: 'gamersociety-app',
		supabaseConfigured: isSupabaseConfigured(),
		timestamp: new Date().toISOString()
	});
};
