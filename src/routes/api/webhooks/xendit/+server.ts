import { json } from '@sveltejs/kit';
import { applyXenditWebhook, refundOrder } from '$lib/server/domain';
import { expireOrder } from '$lib/server/services/orders.service';
import { verifyXenditWebhookToken } from '$lib/server/integrations/xendit';
import type { RequestHandler } from './$types';

interface XenditWebhookPayload {
	external_id?: string;
	id?: string;
	status?: string;
	paid_amount?: number;
	currency?: string;
}

function handleWebhookEvent(body: XenditWebhookPayload) {
	const orderId = body.external_id!;
	const status = (body.status ?? '').toUpperCase();
	if (status === 'EXPIRED') {
		return { ok: true, orderStatus: expireOrder(orderId).status };
	}
	if (status === 'TIMEOUT_REFUND') {
		return { ok: true, orderStatus: refundOrder(orderId, 'Auto-refund: TIMEOUT_REFUND').status };
	}
	if (status === 'PAID' || status === 'SETTLED') {
		const res = applyXenditWebhook(orderId, body.id, body.paid_amount);
		return { ok: true, triggered: res.triggered, orderStatus: res.order.status };
	}
	return { ok: true, ignored: true, status };
}

export const POST: RequestHandler = async ({ request }) => {
	if (!verifyXenditWebhookToken(request.headers.get('x-callback-token'))) {
		return json({ error: 'Unauthorized webhook token' }, { status: 401 });
	}
	try {
		const body = (await request.json()) as XenditWebhookPayload;
		if (!body.external_id) return json({ error: 'external_id required' }, { status: 400 });
		if (body.currency && body.currency !== 'IDR') return json({ error: 'Unsupported currency' }, { status: 400 });
		return json(handleWebhookEvent(body));
	} catch (err) {
		return json({ error: err instanceof Error ? err.message : 'Webhook error' }, { status: 400 });
	}
};
