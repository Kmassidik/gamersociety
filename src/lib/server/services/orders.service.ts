import { calculatePaymentFee, type PaymentMethod } from '../fees';
import type { JsonDatabase, Order } from '../jsonDb';
import { jsonFileRepository, type DatabaseRepository } from '../repositories/repository';
import { checkRateLimit } from '../security/rateLimit';
import { creditCommissionForOrder, reverseCommissionForOrder } from './affiliate.service';
import { validateOrderTarget, validatePromoDiscount } from './pricing.service';

export interface CreateOrderInput {
	userId?: string;
	productId: string;
	targetId: string;
	targetZone?: string;
	paymentMethod: PaymentMethod;
	promoCode?: string;
	referralCode?: string;
	idempotencyKey?: string;
}

function findExistingOrder(db: JsonDatabase, key?: string): Order | undefined {
	return key ? db.orders.find((o) => o.idempotencyKey === key) : undefined;
}

function resolveValidReferral(db: JsonDatabase, code?: string): string | undefined {
	const clean = (code ?? '').trim().toUpperCase();
	return clean && db.affiliates.some((a) => a.code === clean) ? clean : undefined;
}

function buildOrderEntity(
	db: JsonDatabase,
	product: JsonDatabase['products'][number],
	params: CreateOrderInput
): Order {
	const subtotal = product.basePrice + product.markup;
	const discount = validatePromoDiscount(db, params.promoCode, subtotal);
	const net = Math.max(0, subtotal - discount);
	const paymentFee = calculatePaymentFee(net, params.paymentMethod);
	const totalPrice = net + paymentFee;
	const id = `GS-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`;
	const now = new Date().toISOString();
	return {
		id,
		idempotencyKey: params.idempotencyKey,
		userId: params.userId ?? 'dinda',
		productId: product.id,
		productName: product.gameName ? `${product.gameName} — ${product.name}` : product.name,
		providerId: product.providerId,
		targetId: params.targetId.trim(),
		targetZone: params.targetZone?.trim() || undefined,
		basePrice: product.basePrice,
		markup: product.markup,
		discount,
		paymentFee,
		totalPrice,
		promoCode: discount > 0 ? params.promoCode?.trim().toUpperCase() : undefined,
		referralCode: resolveValidReferral(db, params.referralCode),
		paymentMethod: params.paymentMethod,
		status: 'pending',
		xenditInvoiceId: `xnd_sbx_${id}`,
		createdAt: now,
		events: [{ type: 'ORDER_CREATED', at: now, detail: `Total Rp ${totalPrice.toLocaleString('id-ID')}` }]
	};
}

export function createOrder(params: CreateOrderInput, repo: DatabaseRepository = jsonFileRepository): Order {
	if (!checkRateLimit(`order:${params.targetId}`, 5, 60_000)) {
		throw new Error('Terlalu banyak pesanan (maks 5 order/menit per target).');
	}
	return repo.mutate((db) => {
		const existing = findExistingOrder(db, params.idempotencyKey);
		if (existing) return existing;

		const product = db.products.find((p) => p.id === params.productId && p.active);
		if (!product) throw new Error('Produk tidak ditemukan.');

		const targetErr = validateOrderTarget(product.kind, params.targetId, product.requiresZone, params.targetZone);
		if (targetErr) throw new Error(targetErr);

		const order = buildOrderEntity(db, product, params);
		db.orders.unshift(order);
		return order;
	});
}

export function applyXenditWebhook(
	orderId: string,
	invoiceId?: string,
	repo: DatabaseRepository = jsonFileRepository
): { order: Order; triggered: boolean } {
	return repo.mutate((db) => {
		const order = db.orders.find((o) => o.id === orderId);
		if (!order) throw new Error('Order tidak ditemukan.');
		if (order.status !== 'pending') return { order, triggered: false };

		const now = new Date().toISOString();
		order.status = 'paid';
		order.paidAt = now;
		if (invoiceId) order.xenditInvoiceId = invoiceId;
		order.events.push({ type: 'PAYMENT_PAID', at: now, detail: `Xendit ${order.paymentMethod} terkonfirmasi` });
		return { order, triggered: true };
	});
}

export function fulfillOrder(orderId: string, snReceipt: string, repo: DatabaseRepository = jsonFileRepository): Order {
	return repo.mutate((db) => {
		const order = db.orders.find((o) => o.id === orderId);
		if (!order) throw new Error('Order tidak ditemukan.');
		if (order.status === 'success') return order;

		const now = new Date().toISOString();
		order.status = 'success';
		order.fulfilledAt = now;
		order.snReceipt = snReceipt.trim() || `SN-${Date.now()}`;
		order.events.push({ type: 'FULFILLED', at: now, detail: `Item terkirim (SN: ${order.snReceipt})` });
		creditCommissionForOrder(db, order, now);
		return order;
	});
}

export function refundOrder(orderId: string, reason: string, repo: DatabaseRepository = jsonFileRepository): Order {
	return repo.mutate((db) => {
		const order = db.orders.find((o) => o.id === orderId);
		if (!order) throw new Error('Order tidak ditemukan.');

		const now = new Date().toISOString();
		order.status = 'refunded';
		order.failureReason = reason.trim() || 'Auto-refund: timeout >15 menit';
		order.events.push({ type: 'REFUNDED', at: now, detail: order.failureReason });
		reverseCommissionForOrder(db, order.id, now);
		return order;
	});
}
