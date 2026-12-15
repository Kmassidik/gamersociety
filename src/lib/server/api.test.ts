import { describe, expect, it } from 'bun:test';
import { POST as createOrderPost } from '../../routes/api/orders/+server';
import { POST as xenditWebhookPost } from '../../routes/api/webhooks/xendit/+server';
import { GET as exportCsvGet } from '../../routes/api/creator/commissions/export/+server';
import { POST as setRolePost } from '../../routes/api/auth/role/+server';
import { GET as referralGet } from '../../routes/r/[code]/+server';

describe('HTTP API Route Handlers', () => {
	it('POST /api/orders creates an order and rejects invalid targetId', async () => {
		const badReq = new Request('http://localhost:3000/api/orders', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ productId: 'prod_mlbb_86', targetId: '12', paymentMethod: 'QRIS' })
		});
		const badRes = await createOrderPost({ request: badReq } as never);
		expect(badRes.status).toBe(400);

		const okReq = new Request('http://localhost:3000/api/orders', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				productId: 'prod_mlbb_86',
				targetId: '987654321',
				targetZone: '2025',
				paymentMethod: 'QRIS',
				idempotencyKey: `api-test-${Date.now()}`
			})
		});
		const okRes = await createOrderPost({ request: okReq } as never);
		expect(okRes.status).toBe(200);
		const json = (await okRes.json()) as { order: { id: string; status: string } };
		expect(json.order.status).toBe('pending');

		// Settle via POST /api/webhooks/xendit (passing x-callback-token if configured)
		const whHeaders: Record<string, string> = { 'Content-Type': 'application/json' };
		if (process.env.XENDIT_WEBHOOK_TOKEN) {
			whHeaders['x-callback-token'] = process.env.XENDIT_WEBHOOK_TOKEN;
		}
		const whReq = new Request('http://localhost:3000/api/webhooks/xendit', {
			method: 'POST',
			headers: whHeaders,
			body: JSON.stringify({ external_id: json.order.id, status: 'PAID' })
		});
		const whRes = await xenditWebhookPost({ request: whReq } as never);
		expect(whRes.status).toBe(200);
		const whJson = (await whRes.json()) as { orderStatus: string };
		expect(whJson.orderStatus).toBe('paid');
	});

	it('GET /api/creator/commissions/export returns CSV attachment', async () => {
		const res = await exportCsvGet({} as never);
		expect(res.status).toBe(200);
		expect(res.headers.get('content-type')).toContain('text/csv');
		const text = await res.text();
		expect(text).toContain('id,kind,amount,ref,created_at');
	});

	it('POST /api/auth/role sets role cookie', async () => {
		let savedRole = '';
		const cookies = {
			set: (_name: string, val: string) => {
				savedRole = val;
			}
		};
		const req = new Request('http://localhost:3000/api/auth/role', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ role: 'creator' })
		});
		const res = await setRolePost({ request: req, cookies } as never);
		expect(res.status).toBe(200);
		expect(savedRole).toBe('creator');
	});

	it('GET /r/[code] redirects to /?ref=CODE', async () => {
		try {
			await referralGet({ params: { code: 'DINDA10' } } as never);
			throw new Error('Expected redirect');
		} catch (e) {
			const r = e as { status?: number; location?: string };
			expect(r.status).toBe(302);
			expect(r.location).toContain('ref=DINDA10');
		}
	});
});
