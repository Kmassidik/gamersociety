import { verifyPinHash } from '../crypto';
import type { Affiliate, Withdrawal } from '../jsonDb';
import { jsonFileRepository, type DatabaseRepository } from '../repositories/repository';
import { getAvailableBalance } from './affiliate.service';

export type WithdrawResult =
	| { ok: true; withdrawal: Withdrawal }
	| { ok: false; status: number; error: string };

const MIN_WITHDRAWAL = 50_000;

function checkPinGuard(aff: Affiliate, pin: string): WithdrawResult | null {
	if (aff.pinLockedUntil && new Date(aff.pinLockedUntil).getTime() > Date.now()) {
		return { ok: false, status: 423, error: 'PIN terkunci 15 menit karena 5× salah.' };
	}
	if (verifyPinHash(pin, aff.pinHash)) {
		aff.pinFailures = 0;
		aff.pinLockedUntil = undefined;
		return null;
	}
	aff.pinFailures += 1;
	if (aff.pinFailures >= 5) {
		aff.pinLockedUntil = new Date(Date.now() + 15 * 60_000).toISOString();
		return { ok: false, status: 423, error: 'PIN salah 5× — pencairan dikunci 15 menit.' };
	}
	return { ok: false, status: 401, error: `PIN salah (${aff.pinFailures}/5 percobaan).` };
}

export function requestWithdrawal(
	params: { affiliateId: string; accountId: string; channel: 'kilat' | 'reguler'; amount: number; pin: string },
	repo: DatabaseRepository = jsonFileRepository
): WithdrawResult {
	return repo.mutate((db) => {
		const aff = db.affiliates.find((a) => a.id === params.affiliateId);
		if (!aff) return { ok: false, status: 404, error: 'Akun affiliate tidak ditemukan.' };

		const pinErr = checkPinGuard(aff, params.pin);
		if (pinErr) return pinErr;

		const hasSettled = db.orders.some((o) => o.referralCode === aff.code && o.status === 'success');
		if (!hasSettled) return { ok: false, status: 400, error: 'Butuh minimal 1 transaksi referral sukses.' };
		if (params.amount < MIN_WITHDRAWAL) return { ok: false, status: 400, error: 'Minimal pencairan Rp 50.000.' };

		const available = getAvailableBalance(db, aff.id);
		if (params.amount > available) return { ok: false, status: 400, error: 'Saldo tidak mencukupi.' };

		const account = db.payoutAccounts.find((a) => a.id === params.accountId && a.affiliateId === aff.id);
		if (!account) return { ok: false, status: 400, error: 'Rekening tujuan tidak ditemukan.' };

		const now = new Date().toISOString();
		const reference = `TRX-WD-${Date.now().toString(36).toUpperCase()}`;
		const withdrawal: Withdrawal = {
			id: `wd_${Date.now().toString(36)}`,
			affiliateId: aff.id,
			accountId: account.id,
			channel: params.channel,
			bankOrEwallet: account.bankOrEwallet,
			accountNo: account.accountNo,
			accountHolder: account.accountHolder,
			amount: params.amount,
			fee: params.channel === 'kilat' ? 4500 : 0,
			status: 'paid',
			reference,
			createdAt: now
		};
		db.withdrawals.unshift(withdrawal);
		db.commissionLedger.unshift({
			id: `led_wd_${Date.now().toString(36)}`,
			affiliateId: aff.id,
			kind: 'withdrawal',
			amount: -params.amount,
			ref: reference,
			createdAt: now
		});
		return { ok: true, withdrawal };
	});
}
