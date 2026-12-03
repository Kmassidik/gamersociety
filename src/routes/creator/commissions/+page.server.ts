import { getAvailableBalance } from '$lib/server/domain';
import { readDb } from '$lib/server/jsonDb';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url }) => {
	const db = readDb();
	const aff = db.affiliates[0];
	const from = url.searchParams.get('from') ?? '';
	const to = url.searchParams.get('to') ?? '';
	const ledger = db.commissionLedger.filter((l) => {
		if (l.affiliateId !== aff.id) return false;
		if (from && l.createdAt.slice(0, 10) < from) return false;
		if (to && l.createdAt.slice(0, 10) > to) return false;
		return true;
	});
	const daily = db.affiliateDaily.filter((d) => d.affiliateId === aff.id);
	return {
		affiliate: aff,
		availableBalance: getAvailableBalance(db, aff.id),
		ledger,
		daily,
		from,
		to
	};
};
