import { readDb } from '$lib/server/jsonDb';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async () => {
	const db = readDb();
	const lines = ['id,kind,amount,ref,created_at'];
	for (const l of db.commissionLedger) {
		lines.push(`${l.id},${l.kind},${l.amount},${l.ref},${l.createdAt}`);
	}
	return new Response(lines.join('\n'), {
		headers: {
			'Content-Type': 'text/csv; charset=utf-8',
			'Content-Disposition': 'attachment; filename="gamersociety-commissions.csv"'
		}
	});
};
