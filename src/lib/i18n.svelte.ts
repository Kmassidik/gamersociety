import { readStorage, writeStorage } from '$lib/utils/storage';

export type Locale = 'id' | 'en';

const dict: Record<Locale, Record<string, string>> = {
	id: {
		nav_topup: 'Top Up & PPOB',
		nav_hall: 'Hall Komunitas',
		nav_meta: 'Meta & Build',
		nav_affiliate: 'Affiliate',
		nav_creator: 'Kreator',
		search_placeholder: 'Cari game, diamond, pulsa, token PLN, atau meta...',
		login: 'Masuk',
		my_account: 'Akun Saya',
		my_orders: 'Pesanan Saya',
		creator_dashboard: 'Dashboard Kreator',
		logout: 'Keluar',
		check_orders: 'Cek daftar pesanan',
		become_affiliate: 'Jadi Affiliate',
		creator_pro: 'Kreator Pro',
		trust_official: '100% Resmi & Legal',
		trust_refund: 'Auto-Refund >15 Menit',
		trust_instant: 'Proses Instan 24/7',
		trust_mayar: 'Pembayaran Aman Mayar'
	},
	en: {
		nav_topup: 'Top Up & Bills',
		nav_hall: 'Community Hall',
		nav_meta: 'Meta & Builds',
		nav_affiliate: 'Affiliate',
		nav_creator: 'Creator',
		search_placeholder: 'Search games, diamonds, top-up, or meta builds...',
		login: 'Sign In',
		my_account: 'My Account',
		my_orders: 'My Orders',
		creator_dashboard: 'Creator Dashboard',
		logout: 'Sign Out',
		check_orders: 'Track Orders',
		become_affiliate: 'Become Affiliate',
		creator_pro: 'Creator Pro',
		trust_official: '100% Official & Legal',
		trust_refund: 'Auto-Refund >15 Mins',
		trust_instant: 'Instant 24/7 Delivery',
		trust_mayar: 'Secured by Mayar'
	}
};

class I18nState {
	locale = $state<Locale>(readStorage('gs_locale', 'id') === 'en' ? 'en' : 'id');

	setLocale(next: Locale) {
		this.locale = next;
		writeStorage('gs_locale', next);
	}

	toggle() {
		this.setLocale(this.locale === 'id' ? 'en' : 'id');
	}

	t(key: string): string {
		return dict[this.locale][key] ?? dict.id[key] ?? key;
	}
}

export const i18n = new I18nState();
