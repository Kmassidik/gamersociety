import { error, redirect, type Handle } from '@sveltejs/kit';
import type { MerchantKycStatus, UserRole } from './app';
import { createSupabaseServerClient } from '$lib/server/supabase';
import { getServiceSupabase } from '$lib/server/supabaseAdmin';

const SECURITY_HEADERS: Record<string, string> = {
	'X-Frame-Options': 'DENY',
	'X-Content-Type-Options': 'nosniff',
	'Referrer-Policy': 'strict-origin-when-cross-origin',
	'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
	'X-XSS-Protection': '0'
};

const AUTH_REQUIRED_PREFIXES = ['/settings', '/meta/new', '/creator', '/api/creator'];
const CREATOR_ONLY_PREFIXES = ['/creator', '/api/creator'];

function matchesPrefix(pathname: string, prefixes: string[]): boolean {
	return prefixes.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

async function hydrateProfile(userId: string): Promise<{
	profile: { role: UserRole; banned: boolean; handle: string } | null;
	merchantStatus: MerchantKycStatus;
}> {
	const sb = getServiceSupabase();
	if (!sb) return { profile: null, merchantStatus: 'unregistered' };
	const [pRes, mRes] = await Promise.all([
		sb.from('profiles').select('role, banned, handle').eq('id', userId).maybeSingle(),
		sb.from('merchants').select('kyc_status').eq('user_id', userId).maybeSingle()
	]);
	const profile = pRes.data
		? { role: pRes.data.role as UserRole, banned: Boolean(pRes.data.banned), handle: String(pRes.data.handle) }
		: null;
	const merchantStatus = (mRes.data?.kyc_status as MerchantKycStatus | undefined) ?? 'unregistered';
	return { profile, merchantStatus };
}

function isCreatorAuthorized(locals: App.Locals): boolean {
	const role = locals.profile?.role ?? 'gamer';
	return role === 'creator' || role === 'ops' || role === 'admin' || locals.merchantStatus === 'approved';
}

function guardCreatorRoute(pathname: string, locals: App.Locals): Response | null {
	if (!matchesPrefix(pathname, CREATOR_ONLY_PREFIXES) || isCreatorAuthorized(locals)) return null;
	if (pathname.startsWith('/api/')) return new Response('Forbidden: Creator/Merchant KYC required', { status: 403 });
	redirect(303, '/affiliate?kyc_required=1');
}

function guardAuthRequired(pathname: string, locals: App.Locals): Response | null {
	if (!locals.supabase || locals.user || !matchesPrefix(pathname, AUTH_REQUIRED_PREFIXES)) return null;
	if (pathname.startsWith('/api/')) return new Response('Unauthorized', { status: 401 });
	redirect(303, `/login?next=${encodeURIComponent(pathname)}`);
}

function isBannedMutation(pathname: string, method: string, locals: App.Locals): boolean {
	return Boolean(locals.profile?.banned) && method !== 'GET' && !pathname.startsWith('/auth/logout');
}

function enforceAuthZ(pathname: string, method: string, locals: App.Locals): Response | null {
	if (pathname === '/admin' || pathname.startsWith('/admin/')) error(404, 'Halaman tidak ditemukan');
	if (isBannedMutation(pathname, method, locals)) {
		return new Response('Akun Anda sedang dibatasi oleh sistem.', { status: 403 });
	}
	const unauth = guardAuthRequired(pathname, locals);
	if (unauth) return unauth;
	return locals.supabase && locals.user ? guardCreatorRoute(pathname, locals) : null;
}

function applyHeaders(response: Response, pathname: string): Response {
	for (const [key, value] of Object.entries(SECURITY_HEADERS)) {
		response.headers.set(key, value);
	}
	if (process.env.NODE_ENV === 'production') {
		response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
	}
	if (pathname.startsWith('/images/') || pathname.startsWith('/assets/')) {
		response.headers.set('Cache-Control', 'public, max-age=31536000, immutable');
	} else if ((response.headers.get('content-type') ?? '').includes('text/html')) {
		response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate');
	}
	return response;
}

export const handle: Handle = async ({ event, resolve }) => {
	if (process.env.MAINTENANCE_MODE === 'true' && !event.url.pathname.startsWith('/api/health')) {
		return new Response('GamerSociety sedang dalam pemeliharaan terjadwal.', {
			status: 503,
			headers: { 'Retry-After': '300', 'Content-Type': 'text/plain; charset=utf-8' }
		});
	}

	const supabase = createSupabaseServerClient(event.cookies);
	event.locals.supabase = supabase;
	event.locals.session = null;
	event.locals.user = null;
	event.locals.profile = null;
	event.locals.merchantStatus = 'unregistered';

	if (supabase) {
		const { data } = await supabase.auth.getUser();
		if (data.user) {
			event.locals.user = data.user;
			const [{ data: sess }, hydrated] = await Promise.all([supabase.auth.getSession(), hydrateProfile(data.user.id)]);
			event.locals.session = sess.session;
			event.locals.profile = hydrated.profile;
			event.locals.merchantStatus = hydrated.merchantStatus;
		}
	}

	const blocked = enforceAuthZ(event.url.pathname, event.request.method, event.locals);
	if (blocked) return blocked;

	const response = await resolve(event, {
		filterSerializedResponseHeaders(name) {
			return name === 'content-range' || name === 'x-supabase-api-version';
		}
	});
	return applyHeaders(response, event.url.pathname);
};
