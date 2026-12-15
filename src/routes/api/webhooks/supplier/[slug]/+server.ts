import { json } from '@sveltejs/kit';
import { fulfillOrder, refundOrder } from '$lib/server/domain';
import { readDb } from '$lib/server/jsonDb';
import type { RequestHandler } from './$types';

interface SupplierCallback {
	order_id?: string;
	status?: string;
	sn?: string;
	reason?: string;
}

function applySupplierStatus(body: SupplierCallback, providerName: string) {
	const orderId = body.order_id!;
	const status = (body.status ?? '').toUpperCase();
	if (status === 'SUCCESS' || status === 'DELIVERED') {
		return { ok: true, orderStatus: fulfillOrder(orderId, body.sn ?? `SN-${Date.now()}`).status };
	}
	if (status === 'FAILED') {
		return { ok: true, orderStatus: refundOrder(orderId, body.reason ?? `Supplier ${providerName} gagal`).status };
	}
	return { ok: true, ignored: true };
}

export const POST: RequestHandler = async ({ params, request }) => {
	const provider = readDb().providers.find((p) => p.id === params.slug || p.name.toLowerCase() === params.slug.toLowerCase());
	if (!provider) return json({ error: 'Unknown provider' }, { status: 404 });
	const body = (await request.json()) as SupplierCallback;
	if (!body.order_id) return json({ error: 'order_id required' }, { status: 400 });
	return json(applySupplierStatus(body, provider.name));
};
