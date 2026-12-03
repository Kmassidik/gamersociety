import { fail, redirect } from '@sveltejs/kit';
import { getAvailableBalance, requestWithdrawal } from '$lib/server/domain';
import { readDb } from '$lib/server/jsonDb';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const db = readDb();
	const aff = db.affiliates[0];
	return {
		affiliate: aff,
		availableBalance: getAvailableBalance(db, aff.id),
		accounts: db.payoutAccounts.filter((a) => a.affiliateId === aff.id)
	};
};

export const actions: Actions = {
	withdraw: async ({ request }) => {
		const fd = await request.formData();
		const db = readDb();
		const aff = db.affiliates[0];
		const res = requestWithdrawal({
			affiliateId: aff.id,
			accountId: String(fd.get('accountId') ?? ''),
			channel: String(fd.get('channel') ?? 'kilat') as 'kilat' | 'reguler',
			amount: Number(fd.get('amount') ?? 0),
			pin: String(fd.get('pin') ?? '')
		});
		if (!res.ok) return fail(res.status, { error: res.error });
		redirect(303, `/creator/withdrawals/${res.withdrawal.id}`);
	}
};
