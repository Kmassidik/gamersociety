import { defineConfig } from '@playwright/test';

export default defineConfig({
	testDir: './tests',
	testMatch: '**/*.spec.ts',
	timeout: 30_000,
	use: {
		baseURL: process.env.TEST_APP_URL ?? 'http://127.0.0.1:3000',
		channel: 'chrome',
		headless: true,
		trace: 'on-first-retry'
	}
});
