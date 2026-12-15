import { json } from '@sveltejs/kit';
import { z } from 'zod';
import { createOrder } from '$lib/server/domain';
import { createXenditInvoice } from '$lib/server/integrations/xendit';
import type { RequestHandler } from './$types';

const Schema = z.object({
	productId: z.string().min(1).max(64),
	targetId: z.string().min(1).max(64),
	targetZone: z.string().max(32).optional(),
	buyerContact: z.string().max(120).optional(),
	paymentMethod: z.enum(['QRIS', 'EWALLET', 'VA']),
	promoCode: z.string().max(32).optional(),
	referralCode: z.string().max(32).optional(),
	idempotencyKey: z.string().max(128).optional()
});

export const POST: RequestHandler = async ({ request, locals, getClientAddress, url }) => {
	try {
		const parsed = Schema.parse(await request.json());
		const order = createOrder({
			...parsed,
			userId: locals.user?.id,
			clientIp: getClientAddress()
		});

		let invoiceUrl: string | undefined;
		if (process.env.XENDIT_SECRET_KEY && process.env.XENDIT_DRY_RUN !== 'true') {
			const inv = await createXenditInvoice({
				externalId: order.id,
				amount: order.totalPrice,
				description: order.productName,
				successRedirectUrl: `${url.origin}/orders/${order.id}`,
				failureRedirectUrl: `${url.origin}/orders/${order.id}`
			});
			invoiceUrl = inv.invoiceUrl;
		}

		return json({ order, invoiceUrl });
	} catch (err) {
		return json({ error: err instanceof Error ? err.message : 'Gagal membuat pesanan' }, { status: 400 });
	}
};
