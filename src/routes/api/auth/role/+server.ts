import { json } from '@sveltejs/kit';
import { ROLE_COOKIE, type UserRole } from '$lib/server/auth';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ request, cookies }) => {
	const body = (await request.json()) as { role?: UserRole };
	const role = body.role ?? 'admin';
	cookies.set(ROLE_COOKIE, role, { path: '/', httpOnly: true, sameSite: 'lax', maxAge: 60 * 60 * 24 * 7 });
	return json({ ok: true, role });
};
