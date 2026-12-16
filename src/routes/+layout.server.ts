import type { LayoutServerLoad } from './$types';

function resolveAvatar(meta: Record<string, unknown> | undefined): string | null {
	if (typeof meta?.avatar_url === 'string') return meta.avatar_url;
	if (typeof meta?.picture === 'string') return meta.picture;
	return null;
}

function resolveName(meta: Record<string, unknown> | undefined, email: string): string {
	return String(meta?.full_name ?? meta?.name ?? (email.split('@')[0] || 'Gamer'));
}

export const load: LayoutServerLoad = async ({ locals }) => {
	if (!locals.user) return { user: null };
	const meta = locals.user.user_metadata as Record<string, unknown> | undefined;
	const email = locals.user.email ?? '';
	return {
		user: {
			id: locals.user.id,
			email,
			name: resolveName(meta, email),
			avatarUrl: resolveAvatar(meta)
		}
	};
};
