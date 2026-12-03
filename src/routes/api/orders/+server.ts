import { json } from '@sveltejs/kit';
import { z } from 'zod';
import { createOrder } from '$lib/server/domain';
import type { RequestHandler } from './$types';

const Schema = z.object({
	productId: z.string().min(1),
	targetId: z.string().min(1),
	targetZone: z.string().optional(),
	paymentMethod: z.enum(['QRIS', 'EWALLET', 'VA']),
	promoCode: z.string().optional(),
	referralCode: z.string().optional(),
	idempotencyKey: z.string().optional()
});

export const POST: RequestHandler = async ({ request }) => {
	try {
		const parsed = Schema.parse(await request.json());
		const order = createOrder(parsed);
		return json({ order });
	} catch (err) {
		return json({ error: err instanceof Error ? err.message : 'Gagal membuat pesanan' }, { status: 400 });
	}
};
