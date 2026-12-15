import type { Handle } from '@sveltejs/kit';
import { createSupabaseServerClient } from '$lib/server/supabase';

const SECURITY_HEADERS: Record<string, string> = {
	'X-Frame-Options': 'DENY',
	'X-Content-Type-Options': 'nosniff',
	'Referrer-Policy': 'strict-origin-when-cross-origin',
	'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
	'X-XSS-Protection': '0'
};

export const handle: Handle = async ({ event, resolve }) => {
	if (process.env.MAINTENANCE_MODE === 'true' && !event.url.pathname.startsWith('/api/health')) {
		return new Response('GamerSociety sedang dalam pemeliharaan terjadwal. Coba lagi beberapa menit lagi.', {
			status: 503,
			headers: { 'Retry-After': '300', 'Content-Type': 'text/plain; charset=utf-8' }
		});
	}

	const supabase = createSupabaseServerClient(event.cookies);
	event.locals.supabase = supabase;
	event.locals.session = null;
	event.locals.user = null;

	if (supabase) {
		const { data } = await supabase.auth.getUser();
		if (data.user) {
			event.locals.user = data.user;
			const { data: sess } = await supabase.auth.getSession();
			event.locals.session = sess.session;
		}
	}

	const response = await resolve(event, {
		filterSerializedResponseHeaders(name) {
			return name === 'content-range' || name === 'x-supabase-api-version';
		}
	});

	for (const [key, value] of Object.entries(SECURITY_HEADERS)) {
		response.headers.set(key, value);
	}
	if (process.env.NODE_ENV === 'production') {
		response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
	}
	if (event.url.pathname.startsWith('/images/')) {
		response.headers.set('Cache-Control', 'public, max-age=31536000, immutable');
	}
	return response;
};
