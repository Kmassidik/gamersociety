import { fail } from '@sveltejs/kit';
import { mutateDb, readDb } from '$lib/server/jsonDb';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const db = readDb();
	return {
		withdrawals: db.withdrawals,
		accounts: db.payoutAccounts
	};
};

function strField(fd: FormData, key: string): string {
	return String(fd.get(key) ?? '').trim();
}

export const actions: Actions = {
	addAccount: async ({ request }) => {
		const fd = await request.formData();
		const method = strField(fd, 'method') === 'ewallet' ? 'ewallet' : 'bank';
		const bankOrEwallet = strField(fd, 'bankOrEwallet');
		const accountNo = strField(fd, 'accountNo');
		const accountHolder = strField(fd, 'accountHolder');
		if (!bankOrEwallet || !accountNo || !accountHolder) {
			return fail(400, { error: 'Bank/E-Wallet, nomor rekening, dan nama pemilik wajib diisi.' });
		}
		mutateDb((db) => {
			db.payoutAccounts.push({
				id: `pa_${Date.now()}`,
				affiliateId: db.affiliates[0]?.id ?? 'aff_dinda',
				method,
				bankOrEwallet,
				accountNo,
				accountHolder
			});
		});
		return { added: true };
	},
	deleteAccount: async ({ request }) => {
		const fd = await request.formData();
		const id = String(fd.get('id') ?? '');
		mutateDb((db) => {
			db.payoutAccounts = db.payoutAccounts.filter((a) => a.id !== id);
		});
		return { deleted: true };
	}
};
