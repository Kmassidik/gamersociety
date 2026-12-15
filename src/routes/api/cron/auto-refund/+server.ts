import { timingSafeEqual } from 'node:crypto';
import { json } from '@sveltejs/kit';
import { refundOrder } from '$lib/server/domain';
import { readDb } from '$lib/server/jsonDb';
import type { RequestHandler } from './$types';

function isAuthorized(authHeader: string | null): boolean {
	const secret = process.env.CRON_SECRET;
	if (!secret) return false;
	const expected = `Bearer ${secret}`;
	if (!authHeader || authHeader.length !== expected.length) return false;
	return timingSafeEqual(Buffer.from(authHeader), Buffer.from(expected));
}

export const POST: RequestHandler = async ({ request }) => {
	if (!isAuthorized(request.headers.get('authorization'))) {
		return json({ error: 'Unauthorized' }, { status: 401 });
	}
	const cutoff = Date.now() - 15 * 60 * 1000;
	const db = readDb();
	const stale = db.orders.filter(
		(o) =>
			(o.status === 'paid' || o.status === 'processing') &&
			o.paidAt &&
			new Date(o.paidAt).getTime() < cutoff
	);
	const refundedIds: string[] = [];
	for (const o of stale) {
		refundOrder(o.id, 'Auto-refund cron: fulfillment timeout >15 menit');
		refundedIds.push(o.id);
	}
	return json({ ok: true, refundedCount: refundedIds.length, refundedIds });
};
