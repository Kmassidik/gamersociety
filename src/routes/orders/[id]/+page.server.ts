import { error } from '@sveltejs/kit';
import { readDb } from '$lib/server/jsonDb';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, locals }) => {
	const db = readDb();
	const order = db.orders.find((o) => o.id === params.id);
	if (!order) error(404, 'Pesanan tidak ditemukan');
	if (locals.supabase && order.userId !== 'guest' && order.userId !== locals.user?.id) {
		error(403, 'Anda tidak memiliki akses ke pesanan ini');
	}
	return { order };
};
