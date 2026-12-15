import { escapeCsvCell } from '$lib/server/crypto';
import { readDb } from '$lib/server/jsonDb';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ locals }) => {
	if (locals.supabase && !locals.user) {
		return new Response('Unauthorized', { status: 401 });
	}
	const db = readDb();
	const lines = ['id,kind,amount,ref,created_at'];
	for (const l of db.commissionLedger) {
		lines.push(
			[
				escapeCsvCell(l.id),
				escapeCsvCell(l.kind),
				escapeCsvCell(l.amount),
				escapeCsvCell(l.ref),
				escapeCsvCell(l.createdAt)
			].join(',')
		);
	}
	return new Response(lines.join('\n'), {
		headers: {
			'Content-Type': 'text/csv; charset=utf-8',
			'Content-Disposition': 'attachment; filename="gamersociety-commissions.csv"'
		}
	});
};
