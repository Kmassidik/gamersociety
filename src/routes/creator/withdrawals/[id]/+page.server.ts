import { error } from '@sveltejs/kit';
import { readDb } from '$lib/server/jsonDb';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, locals }) => {
	const db = readDb();
	const withdrawal = db.withdrawals.find((w) => w.id === params.id);
	if (!withdrawal) error(404, 'Bukti pencairan tidak ditemukan');
	if (locals.supabase) {
		if (!locals.user) error(401, 'Silakan login terlebih dahulu');
		const aff = db.affiliates.find((a) => a.id === withdrawal.affiliateId);
		if (!aff || aff.userId !== locals.user.id) {
			error(403, 'Anda tidak memiliki akses ke bukti pencairan ini');
		}
	}
	return { withdrawal };
};
