import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ locals }) => {
	const meta = locals.user?.user_metadata as Record<string, unknown> | undefined;
	const avatar = typeof meta?.avatar_url === 'string' ? meta.avatar_url : typeof meta?.picture === 'string' ? meta.picture : null;
	return {
		user: locals.user
			? {
					id: locals.user.id,
					email: locals.user.email ?? '',
					name: String(meta?.full_name ?? meta?.name ?? locals.user.email?.split('@')[0] ?? 'Gamer'),
					avatarUrl: avatar
				}
			: null
	};
};
