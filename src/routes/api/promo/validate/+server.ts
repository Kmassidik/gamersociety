import { json } from '@sveltejs/kit';
import { z } from 'zod';
import { readDb } from '$lib/server/jsonDb';
import { validatePromoDiscount } from '$lib/server/services/pricing.service';
import type { RequestHandler } from './$types';

const Schema = z.object({
	code: z.string().min(1).max(32),
	subtotal: z.number().int().positive()
});

export const POST: RequestHandler = async ({ request }) => {
	try {
		const { code, subtotal } = Schema.parse(await request.json());
		const db = readDb();
		const clean = code.trim().toUpperCase();
		const promo = db.promoCodes.find((p) => p.code === clean && p.active);
		if (!promo) return json({ valid: false, discount: 0, message: 'Kode promo tidak ditemukan atau tidak aktif.' });
		if (promo.usedCount >= promo.usageLimit) {
			return json({ valid: false, discount: 0, message: 'Kuota kode promo sudah habis.' });
		}
		if (subtotal < promo.minSpend) {
			return json({
				valid: false,
				discount: 0,
				message: `Minimal transaksi Rp ${promo.minSpend.toLocaleString('id-ID')}.`
			});
		}
		const discount = validatePromoDiscount(db, clean, subtotal);
		return json({ valid: discount > 0, discount, code: clean, message: 'Kode promo berhasil diterapkan.' });
	} catch {
		return json({ valid: false, discount: 0, message: 'Permintaan tidak valid.' }, { status: 400 });
	}
};
