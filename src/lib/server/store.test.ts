import { describe, expect, it } from 'bun:test';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { decryptSecret, encryptSecret, maskSecret } from './crypto';
import { detectIndonesianOperator, isValidVideoEmbedUrl } from './fees';
import {
	applyXenditWebhook,
	computeLeaderboard,
	createOrder,
	fulfillOrder,
	getAvailableBalance,
	refundOrder,
	requestWithdrawal
} from './domain';
import { readDb } from './jsonDb';

// Isolate tests in a temp JSON file
const dir = mkdtempSync(join(tmpdir(), 'gs-test-'));
process.env.DATA_FILE_PATH = join(dir, 'db.json');

describe('GamerSociety v0.1 Full Domain & Invariants', () => {
	it('encrypts, decrypts, and masks supplier API keys', () => {
		const enc = encryptSecret('supplier_key_9988');
		expect(enc).not.toContain('9988');
		expect(decryptSecret(enc)).toBe('supplier_key_9988');
		expect(maskSecret('supplier_key_9988')).toBe('••••9988');
	});

	it('detects Indonesian mobile operators and validates YouTube/TikTok URLs', () => {
		expect(detectIndonesianOperator('081234567890')).toBe('Telkomsel');
		expect(detectIndonesianOperator('08181234567')).toBe('XL Axiata');
		expect(isValidVideoEmbedUrl('https://www.youtube.com/watch?v=abc')?.provider).toBe('youtube');
		expect(isValidVideoEmbedUrl('https://evil.example/video')).toBeNull();
	});

	it('enforces idempotent Xendit webhook, affiliate commission credit, and refund reversal', () => {
		const order = createOrder({
			productId: 'prod_mlbb_86',
			targetId: '987654321',
			targetZone: '2024',
			paymentMethod: 'QRIS',
			promoCode: 'HEMATDIGITAL',
			referralCode: 'DINDA10'
		});
		expect(order.discount).toBe(3150);

		const first = applyXenditWebhook(order.id, 'inv_1');
		expect(first.triggered).toBe(true);
		const replay = applyXenditWebhook(order.id, 'inv_1');
		expect(replay.triggered).toBe(false);

		const balBefore = getAvailableBalance(readDb(), 'aff_dinda');
		fulfillOrder(order.id, 'SN-TEST-1');
		const balAfter = getAvailableBalance(readDb(), 'aff_dinda');
		expect(balAfter).toBeGreaterThan(balBefore);

		// Refund must reverse the credited commission
		refundOrder(order.id, 'Timeout >15m');
		const balAfterRefund = getAvailableBalance(readDb(), 'aff_dinda');
		expect(balAfterRefund).toBe(balBefore);
	});

	it('enforces withdrawal min Rp 50.000, balance bound, and 5-failure PIN lockout', () => {
		const low = requestWithdrawal({
			affiliateId: 'aff_dinda',
			accountId: 'acc_bca_1',
			channel: 'reguler',
			amount: 49999,
			pin: '123456'
		});
		expect(low.ok).toBe(false);

		const ok = requestWithdrawal({
			affiliateId: 'aff_dinda',
			accountId: 'acc_bca_1',
			channel: 'kilat',
			amount: 50000,
			pin: '123456'
		});
		expect(ok.ok).toBe(true);

		// 5 wrong PINs lock account
		for (let i = 0; i < 4; i++) {
			const bad = requestWithdrawal({ affiliateId: 'aff_dinda', accountId: 'acc_bca_1', channel: 'reguler', amount: 50000, pin: '000000' });
			expect(bad.ok).toBe(false);
		}
		const locked = requestWithdrawal({ affiliateId: 'aff_dinda', accountId: 'acc_bca_1', channel: 'reguler', amount: 50000, pin: '000000' });
		expect(locked.ok).toBe(false);
		if (!locked.ok) expect(locked.status).toBe(423);
	});

	it('computes leaderboard scores server-side (+10 publish, +2 upvote)', () => {
		const lb = computeLeaderboard(readDb());
		expect(lb.length).toBeGreaterThan(0);
		expect(lb[0].handle).toBe('dinda');
		expect(lb[0].score).toBe(10 + 48 * 2);
	});
});
