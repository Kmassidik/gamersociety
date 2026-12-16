import type { Game, Order, Product } from '../jsonDb';
import { getServiceSupabase } from '../supabaseAdmin';

interface ProductRow {
	id: string;
	kind: 'topup' | 'ppob';
	game_slug: string | null;
	game_name: string | null;
	requires_zone: boolean;
	provider_id: string;
	provider_sku: string;
	name: string;
	category: string;
	base_price: number;
	markup: number;
	old_price: number | null;
	save_badge: string;
	rating_label: string;
	img: string;
	active: boolean;
}

interface GameRow {
	id: string;
	slug: string;
	name: string;
	publisher: string;
	requires_zone: boolean;
	img: string;
	active: boolean;
}

function mapProduct(r: ProductRow): Product {
	return {
		id: r.id,
		kind: r.kind,
		gameSlug: r.game_slug ?? undefined,
		gameName: r.game_name ?? undefined,
		requiresZone: r.requires_zone,
		providerId: r.provider_id,
		providerSku: r.provider_sku,
		name: r.name,
		category: r.category,
		basePrice: r.base_price,
		markup: r.markup,
		oldPrice: r.old_price ?? undefined,
		saveBadge: r.save_badge,
		ratingLabel: r.rating_label,
		img: r.img,
		active: r.active
	};
}

function mapGame(r: GameRow): Game {
	return {
		id: r.id,
		slug: r.slug,
		name: r.name,
		publisher: r.publisher,
		requiresZone: r.requires_zone,
		img: r.img,
		active: r.active
	};
}

export async function fetchLiveCatalog(): Promise<{ games: Game[]; products: Product[] } | null> {
	const sb = getServiceSupabase();
	if (!sb) return null;
	const [gRes, pRes] = await Promise.all([
		sb.from('games').select('*').eq('active', true),
		sb.from('products').select('*').eq('active', true)
	]);
	if (gRes.error || pRes.error || !pRes.data?.length) return null;
	return {
		games: (gRes.data as GameRow[]).map(mapGame),
		products: (pRes.data as ProductRow[]).map(mapProduct)
	};
}

function toOrderInsertRow(order: Order, paymentLink?: string) {
	const isRealUser = order.userId !== 'guest' && order.userId !== 'dinda';
	return {
		id: order.id,
		idempotency_key: order.idempotencyKey ?? null,
		user_id: isRealUser ? order.userId : null,
		product_id: order.productId,
		product_name: order.productName,
		provider_id: order.providerId,
		target_id: order.targetId,
		target_zone: order.targetZone ?? null,
		base_price: order.basePrice,
		markup: order.markup,
		discount: order.discount,
		payment_fee: order.paymentFee,
		total_price: order.totalPrice,
		promo_code: order.promoCode ?? null,
		referral_code: order.referralCode ?? null,
		payment_method: order.paymentMethod,
		status: order.status,
		mayar_payment_link: paymentLink ?? null,
		mayar_external_id: order.id,
		created_at: order.createdAt
	};
}

export async function persistOrderToSupabase(order: Order, paymentLink?: string): Promise<void> {
	const sb = getServiceSupabase();
	if (!sb) return;
	const { error } = await sb.from('orders').upsert(toOrderInsertRow(order, paymentLink));
	if (error) {
		console.warn('[supabase] persistOrder failed:', error.message);
		return;
	}
	await sb.from('order_events').insert({
		order_id: order.id,
		type: 'ORDER_CREATED',
		detail: `Total Rp ${order.totalPrice.toLocaleString('id-ID')}`
	});
}

export async function markOrderPaidInSupabase(orderId: string, txId?: string): Promise<void> {
	const sb = getServiceSupabase();
	if (!sb) return;
	const now = new Date().toISOString();
	await sb
		.from('orders')
		.update({ status: 'paid', paid_at: now, mayar_transaction_id: txId ?? null })
		.eq('id', orderId)
		.eq('status', 'pending');
	await sb.from('order_events').insert({
		order_id: orderId,
		type: 'PAYMENT_PAID',
		detail: `Mayar payment confirmed (${txId ?? 'webhook'})`
	});
}
