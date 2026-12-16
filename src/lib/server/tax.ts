/**
 * Indonesian PPh Pasal 21 Withholding Tax Calculator (PMK 168/2023 — Bukan Pegawai)
 * - DPP (Tax Base): 50% of gross commission
 * - Tarif Pasal 17 (Tier 1 <= Rp 60M): 5% -> effective 2.5% with 16-digit NIK/NPWP
 * - Missing NIK/NPWP surcharge: +20% -> effective 3.0%
 */

export interface Pph21Breakdown {
	grossIdr: number;
	dppIdr: number;
	effectiveRatePct: number;
	taxIdr: number;
	netAfterTaxIdr: number;
}

export function calculatePph21(grossIdr: number, hasValidNikNpwp: boolean): Pph21Breakdown {
	const gross = Math.max(0, Math.floor(grossIdr));
	const dppIdr = Math.floor(gross * 0.5);
	const baseRate = hasValidNikNpwp ? 0.05 : 0.06;
	const taxIdr = Math.ceil(dppIdr * baseRate);
	return {
		grossIdr: gross,
		dppIdr,
		effectiveRatePct: hasValidNikNpwp ? 2.5 : 3.0,
		taxIdr,
		netAfterTaxIdr: Math.max(0, gross - taxIdr)
	};
}
