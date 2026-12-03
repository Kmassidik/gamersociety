import { error } from '@sveltejs/kit';
import { readDb } from '$lib/server/jsonDb';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
	const db = readDb();
	const order = db.orders.find((o) => o.id === params.id);
	if (!order) error(404, 'Pesanan tidak ditemukan');
	return { order };
};
