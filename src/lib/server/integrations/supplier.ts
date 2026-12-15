import { createHmac } from 'node:crypto';
import { decryptSecret } from '$lib/server/crypto';
import type { Order, Provider } from '$lib/server/jsonDb';

export async function dispatchToSupplier(
	provider: Provider,
	order: Order
): Promise<{ dispatched: boolean; reference?: string; error?: string }> {
	if (provider.kind !== 'h2h_webhook' || !provider.endpointUrl) {
		return { dispatched: false };
	}
	const apiKey = provider.encryptedApiKey ? decryptSecret(provider.encryptedApiKey) : '';
	const payload = JSON.stringify({
		orderId: order.id,
		productId: order.productId,
		targetId: order.targetId,
		targetZone: order.targetZone
	});
	const signature = createHmac('sha256', apiKey || 'local-dev').update(payload).digest('hex');
	try {
		const res = await fetch(provider.endpointUrl, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				'X-GS-Signature': signature
			},
			body: payload
		});
		if (!res.ok) return { dispatched: false, error: `HTTP ${res.status}` };
		return { dispatched: true, reference: `H2H-${order.id}` };
	} catch (err) {
		return { dispatched: false, error: err instanceof Error ? err.message : 'Dispatch error' };
	}
}
