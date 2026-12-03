import type { JsonDatabase, PromoCode } from '../jsonDb';

function isPromoActiveNow(promo: PromoCode, nowMs: number): boolean {
	const start = new Date(promo.startsAt).getTime();
	const end = new Date(promo.endsAt).getTime();
	return promo.active && nowMs >= start && nowMs <= end && promo.usedCount < promo.usageLimit;
}

export function validatePromoDiscount(db: JsonDatabase, code: string | undefined, subtotal: number): number {
	const clean = (code ?? '').trim().toUpperCase();
	if (!clean) return 0;
	const promo = db.promoCodes.find((p) => p.code === clean);
	if (!promo || !isPromoActiveNow(promo, Date.now())) return 0;
	if (subtotal < promo.minSpend) return 0;
	return Math.min(Math.floor((subtotal * promo.percentOff) / 100), promo.maxDiscount);
}

export function validateOrderTarget(
	kind: 'topup' | 'ppob',
	targetId: string,
	requiresZone?: boolean,
	targetZone?: string
): string | null {
	const clean = targetId.trim();
	if (kind === 'ppob') {
		return /^[0-9]{8,15}$/.test(clean) ? null : 'Nomor tujuan / meter PLN harus 8–15 digit angka.';
	}
	if (!/^[0-9A-Za-z#_]{6,20}$/.test(clean)) return 'ID pemain harus 6–20 karakter.';
	if (requiresZone && !/^[0-9]{3,6}$/.test((targetZone ?? '').trim())) return 'Zone ID wajib 3–6 digit angka.';
	return null;
}
