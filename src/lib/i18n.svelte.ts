import i18next from 'i18next';
import en from '$lib/locales/en.json';
import id from '$lib/locales/id.json';
import { readStorage, writeStorage } from '$lib/utils/storage';

export type Locale = 'id' | 'en';

const initialLocale: Locale = readStorage<string>('gs_locale', 'id') === 'en' ? 'en' : 'id';

void i18next.init({
	lng: initialLocale,
	fallbackLng: 'id',
	resources: {
		id: { translation: id },
		en: { translation: en }
	},
	interpolation: { escapeValue: false }
});

class I18nState {
	locale = $state<Locale>(initialLocale);

	setLocale(next: Locale) {
		this.locale = next;
		void i18next.changeLanguage(next);
		writeStorage('gs_locale', next);
	}

	toggle() {
		this.setLocale(this.locale === 'id' ? 'en' : 'id');
	}

	t(key: string): string {
		// Reading this.locale makes Svelte 5 track reactivity on language switch
		return i18next.t(key, { lng: this.locale });
	}
}

export const i18n = new I18nState();
