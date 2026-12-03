import { hashPin } from '../crypto';
import type { Affiliate, JsonDatabase, Order } from '../jsonDb';
import { jsonFileRepository, type DatabaseRepository } from '../repositories/repository';

export function getAvailableBalance(db: JsonDatabase, affiliateId: string): number {
	return db.commissionLedger
		.filter((l) => l.affiliateId === affiliateId)
		.reduce((sum, l) => sum + l.amount, 0);
}

export function creditCommissionForOrder(db: JsonDatabase, order: Order, now: string): void {
	if (!order.referralCode) return;
	const aff = db.affiliates.find((a) => a.code === order.referralCode);
	const exists = db.commissionLedger.some((l) => l.ref === `ORDER:${order.id}` && l.kind === 'earning');
	if (!aff || exists) return;

	const commission = Math.max(500, Math.floor(((order.basePrice + order.markup) * aff.rateBps) / 10000));
	db.commissionLedger.unshift({
		id: `led_${Date.now().toString(36)}`,
		affiliateId: aff.id,
		kind: 'earning',
		amount: commission,
		ref: `ORDER:${order.id}`,
		createdAt: now
	});
	incrementDailyConversion(db, aff.id, now.slice(0, 10), order.totalPrice);
}

function incrementDailyConversion(db: JsonDatabase, affiliateId: string, day: string, gmv: number): void {
	let daily = db.affiliateDaily.find((d) => d.affiliateId === affiliateId && d.day === day);
	if (!daily) {
		daily = { affiliateId, day, clicks: 0, conversions: 0, gmv: 0 };
		db.affiliateDaily.push(daily);
	}
	daily.conversions += 1;
	daily.gmv += gmv;
}

export function reverseCommissionForOrder(db: JsonDatabase, orderId: string, now: string): void {
	const earned = db.commissionLedger.find((l) => l.ref === `ORDER:${orderId}` && l.kind === 'earning');
	const reversed = db.commissionLedger.some((l) => l.ref === `REVERSAL:${orderId}`);
	if (!earned || reversed) return;

	db.commissionLedger.unshift({
		id: `led_rev_${Date.now().toString(36)}`,
		affiliateId: earned.affiliateId,
		kind: 'reversal',
		amount: -Math.abs(earned.amount),
		ref: `REVERSAL:${orderId}`,
		createdAt: now
	});
}

export function recordReferralClick(code: string, repo: DatabaseRepository = jsonFileRepository): void {
	repo.mutate((db) => {
		const aff = db.affiliates.find((a) => a.code === code.trim().toUpperCase());
		if (!aff) return;
		const day = new Date().toISOString().slice(0, 10);
		let daily = db.affiliateDaily.find((d) => d.affiliateId === aff.id && d.day === day);
		if (!daily) {
			daily = { affiliateId: aff.id, day, clicks: 0, conversions: 0, gmv: 0 };
			db.affiliateDaily.push(daily);
		}
		daily.clicks += 1;
	});
}

export function registerAffiliate(
	params: { handle: string; name: string; channel: string; pin: string },
	repo: DatabaseRepository = jsonFileRepository
): Affiliate {
	if (!/^[0-9]{6}$/.test(params.pin)) throw new Error('PIN harus tepat 6 digit angka.');
	return repo.mutate((db) => {
		const cleanHandle = params.handle.trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
		if (cleanHandle.length < 3) throw new Error('Handle minimal 3 karakter.');
		if (db.affiliates.some((a) => a.handle === cleanHandle)) throw new Error('Handle sudah terdaftar.');
		const code = `${cleanHandle.toUpperCase().slice(0, 6)}${Math.floor(10 + Math.random() * 89)}`;
		const aff: Affiliate = {
			id: `aff_${Date.now().toString(36)}`,
			handle: cleanHandle,
			name: params.name.trim(),
			channel: params.channel.trim(),
			code,
			tier: 'starter',
			rateBps: 500,
			pinHash: hashPin(params.pin),
			pinFailures: 0,
			isPro: false,
			createdAt: new Date().toISOString()
		};
		db.affiliates.push(aff);
		return aff;
	});
}
