import type { Cookies } from '@sveltejs/kit';

export type UserRole = 'guest' | 'gamer' | 'creator' | 'ops' | 'admin';

export const ROLE_COOKIE = 'gs_demo_role';

export function getRole(cookies: Cookies): UserRole {
	const raw = cookies.get(ROLE_COOKIE);
	if (raw === 'guest' || raw === 'gamer' || raw === 'creator' || raw === 'ops' || raw === 'admin') {
		return raw;
	}
	return 'admin'; // default in mockup so owner can explore all routes immediately
}

export function canAccessAdmin(role: UserRole): boolean {
	return role === 'ops' || role === 'admin';
}

export function canEditAffiliateRate(role: UserRole): boolean {
	return role === 'admin'; // FR-AC-4: ops cannot change commission rate
}
