import { randomBytes } from 'node:crypto';
import { calculatePaymentFee, type PaymentMethod } from '../fees';
import type { JsonDatabase, Order } from '../jsonDb';
import { jsonFileRepository, type DatabaseRepository } from '../repositories/repository';
import { checkRateLimit } from '../security/rateLimit';
import { creditCommissionForOrder, reverseCommissionForOrder } from './affiliate.service';
import { validateOrderTarget, validatePromoDiscount } from './pricing.service';

export interface CreateOrderInput {
	userId?: string;
	clientIp?: string;
	buyerContact?: string;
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

function resolveValidReferral(db: JsonDatabase, code?: string, buyerUserId?: string): string | undefined {
	const clean = (code ?? '').trim().toUpperCase();
	if (!clean) return undefined;
	const aff = db.affiliates.find((a) => a.code === clean);
	if (!aff) return undefined;
	// Prevent self-referral commission farming
	if (buyerUserId && aff.userId === buyerUserId) return undefined;
	return clean;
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
	const rand = randomBytes(4).toString('hex').toUpperCase();
	const id = `GS-${Date.now().toString(36).toUpperCase()}-${rand}`;
	const now = new Date().toISOString();
	return {
		id,
		idempotencyKey: params.idempotencyKey,
		userId: params.userId ?? 'guest',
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
		referralCode: resolveValidReferral(db, params.referralCode, params.userId),
		paymentMethod: params.paymentMethod,
		status: 'pending',
		createdAt: now,
		events: [{ type: 'ORDER_CREATED', at: now, detail: `Total Rp ${totalPrice.toLocaleString('id-ID')}` }]
	};
}

export function createOrder(params: CreateOrderInput, repo: DatabaseRepository = jsonFileRepository): Order {
	if (!checkRateLimit(`order:target:${params.targetId}`, 5, 60_000)) {
		throw new Error('Terlalu banyak pesanan (maks 5 order/menit per target).');
	}
	if (params.clientIp && !checkRateLimit(`order:ip:${params.clientIp}`, 15, 60_000)) {
		throw new Error('Terlalu banyak permintaan dari IP Anda. Coba lagi sebentar.');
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
	paidAmount?: number,
	repo: DatabaseRepository = jsonFileRepository
): { order: Order; triggered: boolean } {
	return repo.mutate((db) => {
		const order = db.orders.find((o) => o.id === orderId);
		if (!order) throw new Error('Order tidak ditemukan.');
		if (order.status !== 'pending') return { order, triggered: false };
		if (typeof paidAmount === 'number' && paidAmount < order.totalPrice) {
			throw new Error(`Jumlah pembayaran kurang (dibayar ${paidAmount}, tagihan ${order.totalPrice}).`);
		}

		const now = new Date().toISOString();
		order.status = 'paid';
		order.paidAt = now;
		if (invoiceId) order.xenditInvoiceId = invoiceId;
		order.events.push({ type: 'PAYMENT_PAID', at: now, detail: `Xendit ${order.paymentMethod} terkonfirmasi` });
		return { order, triggered: true };
	});
}

export function expireOrder(orderId: string, repo: DatabaseRepository = jsonFileRepository): Order {
	return repo.mutate((db) => {
		const order = db.orders.find((o) => o.id === orderId);
		if (!order) throw new Error('Order tidak ditemukan.');
		if (order.status !== 'pending') return order;

		const now = new Date().toISOString();
		order.status = 'failed';
		order.failureReason = 'Invoice kedaluwarsa (EXPIRED)';
		order.events.push({ type: 'EXPIRED', at: now, detail: order.failureReason });
		return order;
	});
}

export function fulfillOrder(orderId: string, snReceipt: string, repo: DatabaseRepository = jsonFileRepository): Order {
	return repo.mutate((db) => {
		const order = db.orders.find((o) => o.id === orderId);
		if (!order) throw new Error('Order tidak ditemukan.');
		if (order.status === 'success') return order;
		if (order.status !== 'paid' && order.status !== 'processing') {
			throw new Error(`Order dengan status '${order.status}' tidak dapat di-fulfill.`);
		}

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
		if (order.status === 'refunded') return order;
		if (order.status === 'pending') {
			throw new Error('Order yang belum dibayar tidak dapat di-refund.');
		}

		const now = new Date().toISOString();
		order.status = 'refunded';
		order.failureReason = reason.trim() || 'Auto-refund: timeout >15 menit';
		order.events.push({ type: 'REFUNDED', at: now, detail: order.failureReason });
		reverseCommissionForOrder(db, order.id, now);
		return order;
	});
}
