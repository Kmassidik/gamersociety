import { json } from '@sveltejs/kit';
import { applyXenditWebhook, refundOrder } from '$lib/server/domain';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ request }) => {
	try {
		const body = (await request.json()) as { external_id?: string; id?: string; status?: string };
		if (!body.external_id) return json({ error: 'external_id required' }, { status: 400 });
		if (body.status === 'TIMEOUT_REFUND') {
			const order = refundOrder(body.external_id, 'Auto-refund: fulfillment timeout >15 menit (FR-TU-5)');
			return json({ ok: true, orderStatus: order.status });
		}
		const res = applyXenditWebhook(body.external_id, body.id);
		return json({ ok: true, triggered: res.triggered, orderStatus: res.order.status });
	} catch (err) {
		return json({ error: err instanceof Error ? err.message : 'Webhook error' }, { status: 400 });
	}
};
