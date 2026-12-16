import { timingSafeEqual } from 'node:crypto';

export interface MayarInvoice {
	id: string;
	transactionId: string;
	link: string;
}

function mayarBaseUrl(): string {
	const configured = process.env.MAYAR_API_BASE?.trim();
	if (configured) return configured.replace(/\/$/, '');
	return process.env.MAYAR_SANDBOX === 'true' ? 'https://api.mayar.io' : 'https://api.mayar.id';
}

function apiKey(): string {
	const key = process.env.MAYAR_API_KEY?.trim();
	if (!key) throw new Error('MAYAR_API_KEY is not configured');
	return key;
}

export function isMayarConfigured(): boolean {
	const key = process.env.MAYAR_API_KEY?.trim() ?? '';
	const secret = process.env.MAYAR_WEBHOOK_SECRET?.trim() ?? '';
	if (!key || !secret) return false;
	const mocky = /^(mock_|your_|replace|change_me|long-random|placeholder)/i;
	return !mocky.test(key) && !mocky.test(secret);
}

export function verifyMayarWebhookToken(provided: string | null | undefined): boolean {
	const expected = process.env.MAYAR_WEBHOOK_SECRET?.trim();
	if (!expected) return process.env.NODE_ENV !== 'production';
	if (!provided) return false;
	const a = Buffer.from(provided);
	const b = Buffer.from(expected);
	return a.length === b.length && timingSafeEqual(a, b);
}

export function isMayarPaidStatus(status: unknown): boolean {
	if (status === true) return true;
	const s = String(status ?? '').trim().toUpperCase();
	return s === 'SUCCESS' || s === 'PAID' || s === 'SETTLED' || s === 'COMPLETED';
}

function parseInvoiceResponse(body: { data?: { id?: string; transactionId?: string; link?: string } }): MayarInvoice {
	const d = body.data;
	if (!d?.id || !d.transactionId || !d.link) {
		throw new Error('Mayar invoice response missing id, transactionId, or link');
	}
	return { id: d.id, transactionId: d.transactionId, link: d.link };
}

export async function createMayarInvoice(params: {
	externalId: string;
	amountIdr: number;
	description: string;
	customerName: string;
	customerEmail: string;
	customerMobile?: string;
	expiredAt?: string;
}): Promise<MayarInvoice> {
	const expiredAt = params.expiredAt ?? new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
	const res = await fetch(`${mayarBaseUrl()}/hl/v2/invoices/create`, {
		method: 'POST',
		headers: {
			Authorization: `Bearer ${apiKey()}`,
			'Content-Type': 'application/json'
		},
		body: JSON.stringify({
			name: params.customerName,
			email: params.customerEmail,
			mobile: params.customerMobile?.trim() || '081000000000',
			description: params.description,
			expiredAt,
			items: [{ quantity: 1, rate: params.amountIdr, description: params.description }],
			extraData: { externalId: params.externalId }
		})
	});

	if (!res.ok) {
		throw new Error(`Mayar invoice creation failed (${res.status}): ${await res.text()}`);
	}
	return parseInvoiceResponse((await res.json()) as { data?: { id?: string; transactionId?: string; link?: string } });
}

export async function getMayarTransaction(transactionId: string): Promise<{
	id: string;
	status: string;
	amount: number | null;
	externalId?: string;
} | null> {
	const res = await fetch(`${mayarBaseUrl()}/hl/v2/transactions/${transactionId}`, {
		headers: { Authorization: `Bearer ${apiKey()}` }
	});
	if (!res.ok) return null;
	const body = (await res.json()) as {
		data?: { id?: string; status?: string; amount?: number | string; extraData?: { externalId?: string } };
	};
	if (!body.data?.id) return null;
	return {
		id: body.data.id,
		status: String(body.data.status ?? ''),
		amount: Number.isFinite(Number(body.data.amount)) ? Number(body.data.amount) : null,
		externalId: body.data.extraData?.externalId
	};
}
