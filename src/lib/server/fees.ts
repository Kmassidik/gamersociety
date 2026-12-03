export type PaymentMethod = 'QRIS' | 'EWALLET' | 'VA';

export function calculatePaymentFee(subtotal: number, method: PaymentMethod): number {
	if (method === 'QRIS') return Math.ceil(subtotal * 0.007);
	if (method === 'EWALLET') return Math.ceil(subtotal * 0.015);
	return 4000;
}

/** Auto-detect Indonesian mobile operator from phone prefix (FR-PP-2). */
export function detectIndonesianOperator(phone: string): string | null {
	const clean = phone.replace(/\D/g, '').replace(/^62/, '0');
	if (clean.length < 4) return null;
	const p4 = clean.slice(0, 4);
	if (['0811', '0812', '0813', '0821', '0822', '0823', '0851', '0852', '0853'].includes(p4)) return 'Telkomsel';
	if (['0817', '0818', '0819', '0859', '0877', '0878'].includes(p4)) return 'XL Axiata';
	if (['0814', '0815', '0816', '0855', '0856', '0857', '0858'].includes(p4)) return 'Indosat Ooredoo';
	if (['0895', '0896', '0897', '0898', '0899'].includes(p4)) return 'Tri (3)';
	if (['0881', '0882', '0883', '0884', '0885', '0886', '0887', '0888', '0889'].includes(p4)) return 'Smartfren';
	return null;
}

export function isValidVideoEmbedUrl(raw: string): { provider: 'youtube' | 'tiktok'; url: string } | null {
	try {
		const u = new URL(raw.trim());
		if (u.protocol !== 'https:') return null;
		const host = u.hostname.replace(/^www\./, '');
		if (host === 'youtube.com' || host === 'youtu.be') return { provider: 'youtube', url: u.toString() };
		if (host === 'tiktok.com' || host === 'vm.tiktok.com') return { provider: 'tiktok', url: u.toString() };
		return null;
	} catch {
		return null;
	}
}
