import { error } from '@sveltejs/kit';
import { readDb } from '$lib/server/jsonDb';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
	const db = readDb();
	const withdrawal = db.withdrawals.find((w) => w.id === params.id);
	if (!withdrawal) error(404, 'Bukti pencairan tidak ditemukan');
	return { withdrawal };
};
