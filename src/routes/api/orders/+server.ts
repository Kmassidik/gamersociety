import { json } from '@sveltejs/kit';
import { z } from 'zod';
import { createOrder } from '$lib/server/domain';
import { createMayarInvoice, isMayarConfigured } from '$lib/server/integrations/mayar';
import { persistOrderToSupabase } from '$lib/server/repositories/supabaseCatalog';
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

async function maybeCreateMayarLink(
	order: { id: string; totalPrice: number; productName: string },
	email?: string
): Promise<string | undefined> {
	if (!isMayarConfigured() || process.env.MAYAR_DRY_RUN === 'true') return undefined;
	const safeEmail = email || 'buyer@gamersociety.id';
	const inv = await createMayarInvoice({
		externalId: order.id,
		amountIdr: order.totalPrice,
		description: order.productName,
		customerName: safeEmail.split('@')[0] || 'GamerSociety Buyer',
		customerEmail: safeEmail
	});
	return inv.link;
}

export const POST: RequestHandler = async ({ request, locals, getClientAddress }) => {
	try {
		const parsed = Schema.parse(await request.json());
		const order = createOrder({ ...parsed, userId: locals.user?.id, clientIp: getClientAddress() });
		const paymentLink = await maybeCreateMayarLink(order, locals.user?.email ?? parsed.buyerContact);
		await persistOrderToSupabase(order, paymentLink);
		return json({ order, paymentLink });
	} catch (err) {
		return json({ error: err instanceof Error ? err.message : 'Gagal membuat pesanan' }, { status: 400 });
	}
};
