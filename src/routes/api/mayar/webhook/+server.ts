import { json } from '@sveltejs/kit';
import { applyXenditWebhook } from '$lib/server/domain';
import { markOrderPaidInSupabase } from '$lib/server/repositories/supabaseCatalog';
import {
	getMayarTransaction,
	isMayarConfigured,
	isMayarPaidStatus,
	verifyMayarWebhookToken
} from '$lib/server/integrations/mayar';
import type { RequestHandler } from './$types';

interface MayarWebhookBody {
	event?: string;
	data?: {
		id?: string;
		transactionId?: string;
		status?: string | boolean;
		transactionStatus?: string;
		amount?: number;
		extraData?: { externalId?: string };
	};
}

function extractToken(request: Request, url: URL): string | null {
	return (
		url.searchParams.get('token') ||
		request.headers.get('x-mayar-webhook-token') ||
		request.headers.get('authorization')?.replace(/^Bearer\s+/i, '') ||
		null
	);
}

function isPaidWebhook(body: MayarWebhookBody): boolean {
	if (body.event !== 'payment.received') return false;
	return isMayarPaidStatus(body.data?.transactionStatus) || isMayarPaidStatus(body.data?.status);
}

async function verifyWithMayar(txId?: string) {
	if (!txId || !isMayarConfigured()) return null;
	return getMayarTransaction(txId).catch(() => null);
}

function resolveIds(data: NonNullable<MayarWebhookBody['data']>, tx: Awaited<ReturnType<typeof verifyWithMayar>>) {
	return {
		externalId: tx ? tx.externalId : data.extraData?.externalId,
		amount: tx && tx.amount !== null ? tx.amount : data.amount
	};
}

async function settleMayarBody(body: MayarWebhookBody) {
	const data = body.data ?? {};
	const txId = data.transactionId ?? data.id;
	const tx = await verifyWithMayar(txId);
	if (tx && !isMayarPaidStatus(tx.status)) return { ok: true, ignored: true };

	const { externalId, amount } = resolveIds(data, tx);
	if (!externalId) return { ok: true, ignored: true };

	const res = applyXenditWebhook(externalId, txId, amount);
	await markOrderPaidInSupabase(externalId, txId);
	return { ok: true, triggered: res.triggered, orderStatus: res.order.status };
}

export const POST: RequestHandler = async ({ request, url }) => {
	if (!verifyMayarWebhookToken(extractToken(request, url))) {
		return json({ error: 'Invalid webhook token' }, { status: 401 });
	}
	const body = (await request.json().catch(() => null)) as MayarWebhookBody | null;
	if (!body) return json({ ok: false, error: 'invalid_json' }, { status: 400 });
	if (!isPaidWebhook(body)) return json({ ok: true, ignored: true });
	return json(await settleMayarBody(body));
};
