import { timingSafeEqual } from 'node:crypto';

export interface XenditInvoiceInput {
	externalId: string;
	amount: number;
	description: string;
	successRedirectUrl: string;
	failureRedirectUrl: string;
}

export interface XenditInvoiceResult {
	id: string;
	invoiceUrl: string;
	mode: 'live' | 'sandbox_mock';
}

export interface XenditPayoutInput {
	referenceId: string;
	channelCode: string;
	accountHolderName: string;
	accountNumber: string;
	amount: number;
}

function getAuthHeader(): string | null {
	const key = process.env.XENDIT_SECRET_KEY;
	if (!key) return null;
	return `Basic ${Buffer.from(`${key}:`).toString('base64')}`;
}

export function verifyXenditWebhookToken(received: string | null): boolean {
	const expected = process.env.XENDIT_WEBHOOK_TOKEN;
	if (!expected) return true; // local mock mode when env not configured
	if (!received) return false;
	const a = Buffer.from(received);
	const b = Buffer.from(expected);
	if (a.length !== b.length) return false;
	return timingSafeEqual(a, b);
}

export async function createXenditInvoice(input: XenditInvoiceInput): Promise<XenditInvoiceResult> {
	const auth = getAuthHeader();
	if (!auth) {
		return {
			id: `xnd_mock_${input.externalId}`,
			invoiceUrl: input.successRedirectUrl,
			mode: 'sandbox_mock'
		};
	}
	const res = await fetch('https://api.xendit.co/v2/invoices', {
		method: 'POST',
		headers: {
			Authorization: auth,
			'Content-Type': 'application/json'
		},
		body: JSON.stringify({
			external_id: input.externalId,
			amount: input.amount,
			description: input.description,
			currency: 'IDR',
			success_redirect_url: input.successRedirectUrl,
			failure_redirect_url: input.failureRedirectUrl
		})
	});
	if (!res.ok) {
		throw new Error(`Xendit Invoice API error (${res.status})`);
	}
	const data = (await res.json()) as { id: string; invoice_url: string };
	return { id: data.id, invoiceUrl: data.invoice_url, mode: 'live' };
}

export async function createXenditPayout(input: XenditPayoutInput): Promise<{ id: string; status: string }> {
	const auth = getAuthHeader();
	if (!auth) {
		return { id: `xnd_po_mock_${input.referenceId}`, status: 'ACCEPTED' };
	}
	const res = await fetch('https://api.xendit.co/v2/payouts', {
		method: 'POST',
		headers: {
			Authorization: auth,
			'Content-Type': 'application/json',
			'Idempotency-key': input.referenceId
		},
		body: JSON.stringify({
			reference_id: input.referenceId,
			channel_code: input.channelCode,
			channel_properties: {
				account_holder_name: input.accountHolderName,
				account_number: input.accountNumber
			},
			amount: input.amount,
			currency: 'IDR'
		})
	});
	if (!res.ok) {
		throw new Error(`Xendit Payouts API error (${res.status})`);
	}
	const data = (await res.json()) as { id: string; status: string };
	return { id: data.id, status: data.status };
}
