import { json } from '@sveltejs/kit';
import { verifyXenditWebhookToken } from '$lib/server/integrations/xendit';
import { mutateDb } from '$lib/server/jsonDb';
import type { RequestHandler } from './$types';

interface XenditPayoutWebhook {
	reference_id?: string;
	id?: string;
	status?: string;
	failure_code?: string;
}

export const POST: RequestHandler = async ({ request }) => {
	if (!verifyXenditWebhookToken(request.headers.get('x-callback-token'))) {
		return json({ error: 'Unauthorized webhook token' }, { status: 401 });
	}
	const body = (await request.json()) as XenditPayoutWebhook;
	if (!body.reference_id) return json({ error: 'reference_id required' }, { status: 400 });

	const status = (body.status ?? '').toUpperCase();
	const updated = mutateDb((db) => {
		const wd = db.withdrawals.find((w) => w.id === body.reference_id);
		if (!wd) return null;
		if (status === 'SUCCEEDED' || status === 'COMPLETED') {
			wd.status = 'paid';
		} else if (status === 'FAILED' || status === 'REVERSED') {
			wd.status = 'failed';
			// Credit back the failed withdrawal to the append-only ledger
			const reversalRef = `WD-REV-${wd.id}`;
			if (!db.commissionLedger.some((l) => l.ref === reversalRef)) {
				db.commissionLedger.unshift({
					id: `LED-${Date.now()}`,
					affiliateId: wd.affiliateId,
					kind: 'adjustment',
					amount: wd.amount,
					ref: reversalRef,
					createdAt: new Date().toISOString()
				});
			}
		}
		return wd;
	});

	if (!updated) return json({ error: 'Withdrawal not found' }, { status: 404 });
	return json({ ok: true, withdrawalId: updated.id, status: updated.status });
};
