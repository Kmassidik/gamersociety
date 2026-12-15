import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ locals }) => {
	return {
		user: locals.user
			? {
					id: locals.user.id,
					email: locals.user.email ?? '',
					name: String(locals.user.user_metadata?.full_name ?? locals.user.email?.split('@')[0] ?? 'Gamer')
				}
			: null
	};
};
