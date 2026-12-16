import { describe, expect, it } from 'bun:test';
process.env.XENDIT_DRY_RUN = 'true';
process.env.MAYAR_DRY_RUN = 'true';
process.env.SUPABASE_DRY_RUN = 'true';
import { escapeCsvCell, hashPin, verifyPinHash } from './crypto';
import { decryptKycPqc, encryptKycPqc, hashKycIdentifier, maskKycValue } from './security/pqcVault';
import { calculatePph21 } from './tax';
import { POST as createOrderPost } from '../../routes/api/orders/+server';
import { POST as xenditWebhookPost } from '../../routes/api/webhooks/xendit/+server';
import { GET as exportCsvGet } from '../../routes/api/creator/commissions/export/+server';
import { GET as healthGet } from '../../routes/api/health/+server';
import { POST as promoValidatePost } from '../../routes/api/promo/validate/+server';
import { GET as referralGet } from '../../routes/r/[code]/+server';

const mockEvent = (request: Request) => ({
	request,
	url: new URL(request.url),
	locals: { supabase: null, session: null, user: null },
	getClientAddress: () => '127.0.0.1'
});

describe('HTTP API Route Handlers', () => {
	it('POST /api/orders creates an order and rejects invalid targetId', async () => {
		const badReq = new Request('http://localhost:3000/api/orders', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ productId: 'prod_mlbb_86', targetId: '12', paymentMethod: 'QRIS' })
		});
		const badRes = await createOrderPost(mockEvent(badReq) as never);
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
		const okRes = await createOrderPost(mockEvent(okReq) as never);
		expect(okRes.status).toBe(200);
		const json = (await okRes.json()) as { order: { id: string; status: string } };
		expect(json.order.status).toBe('pending');

		const whHeaders: Record<string, string> = { 'Content-Type': 'application/json' };
		if (process.env.XENDIT_WEBHOOK_TOKEN) {
			whHeaders['x-callback-token'] = process.env.XENDIT_WEBHOOK_TOKEN;
		}
		// Unknown status must be ignored, NOT marked as PAID
		const ignoredReq = new Request('http://localhost:3000/api/webhooks/xendit', {
			method: 'POST',
			headers: whHeaders,
			body: JSON.stringify({ external_id: json.order.id, status: 'PENDING' })
		});
		const ignoredRes = await xenditWebhookPost({ request: ignoredReq } as never);
		expect(((await ignoredRes.json()) as { ignored?: boolean }).ignored).toBe(true);

		// PAID settles the order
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

	it('GET /api/creator/commissions/export returns sanitized CSV attachment', async () => {
		const res = await exportCsvGet({ locals: { supabase: null, user: null } } as never);
		expect(res.status).toBe(200);
		expect(res.headers.get('content-type')).toContain('text/csv');
		const text = await res.text();
		expect(text).toContain('id,kind,amount,ref,created_at');
		expect(escapeCsvCell('=CMD()')).toBe('"\'=CMD()"');
	});

	it('scrypt PIN hashing verifies correctly and uses unique salts', () => {
		const h1 = hashPin('123456');
		const h2 = hashPin('123456');
		expect(h1.startsWith('scrypt:')).toBe(true);
		expect(h1).not.toBe(h2);
		expect(verifyPinHash('123456', h1)).toBe(true);
		expect(verifyPinHash('654321', h1)).toBe(false);
	});

	it('GET /api/health returns service status', async () => {
		const res = await healthGet({} as never);
		expect(res.status).toBe(200);
		const body = (await res.json()) as { status: string };
		expect(body.status).toBe('ok');
	});

	it('POST /api/promo/validate validates promo codes server-side', async () => {
		const req = new Request('http://localhost:3000/api/promo/validate', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ code: 'HEMATDIGITAL', subtotal: 50000 })
		});
		const res = await promoValidatePost({ request: req } as never);
		expect(res.status).toBe(200);
		const body = (await res.json()) as { valid: boolean; discount: number };
		expect(body.valid).toBe(true);
		expect(body.discount).toBeGreaterThan(0);
	});

	it('PQC KYC vault encrypts/decrypts with ML-KEM-768 + AES-256-GCM and rejects wrong AAD', () => {
		const sealed = encryptKycPqc('3171012345678901', 'user-uuid-1');
		expect(sealed.startsWith('pqc1.')).toBe(true);
		expect(decryptKycPqc(sealed, 'user-uuid-1')).toBe('3171012345678901');
		expect(() => decryptKycPqc(sealed, 'wrong-user')).toThrow();
		expect(hashKycIdentifier('3171-0123-4567-8901')).toBe(hashKycIdentifier('3171012345678901'));
		expect(maskKycValue('3171012345678901')).toBe('••••••••8901');
	});

	it('calculates Indonesian PPh 21 (PMK 168/2023) at 2.5% with NIK/NPWP and 3.0% without', () => {
		const withNik = calculatePph21(100_000, true);
		expect(withNik.effectiveRatePct).toBe(2.5);
		expect(withNik.taxIdr).toBe(2500);
		expect(withNik.netAfterTaxIdr).toBe(97_500);

		const withoutNik = calculatePph21(100_000, false);
		expect(withoutNik.effectiveRatePct).toBe(3.0);
		expect(withoutNik.taxIdr).toBe(3000);
		expect(withoutNik.netAfterTaxIdr).toBe(97_000);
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
