import { expect, test } from '@playwright/test';

const APP = process.env.TEST_APP_URL ?? 'http://localhost:3000';
const ADMIN = process.env.TEST_ADMIN_URL ?? 'http://localhost:3001';

test.describe('Frontend + Backend E2E — Storefront (:3000)', () => {
	test('Home hero carousel arrows, ID/EN language toggle, and Hall/Meta navigation work', async ({ page }) => {
		await page.goto(`${APP}/`);
		await expect(page.locator('header')).toBeVisible();

		// Click carousel Next button
		await page.getByRole('button', { name: 'Slide berikutnya' }).first().click();

		// Toggle ID -> EN and verify navbar updates
		const langBtn = page.getByTitle(/Switch to English|Ganti ke Bahasa Indonesia/i);
		await langBtn.click();
		await expect(page.locator('header')).toContainText('Community Hall');
		await langBtn.click();
		await expect(page.locator('header')).toContainText('Hall Komunitas');

		// Click Hall Komunitas spotlight card -> navigates to /hall
		await page.getByRole('link', { name: /Masuk Hall Komunitas/i }).click();
		await expect(page).toHaveURL(/\/hall/);
		await expect(page.locator('h1')).toContainText('Hall Komunitas');
	});

	test('Standalone /login page has no navbar and password eye toggle works', async ({ page }) => {
		await page.goto(`${APP}/login`);
		await expect(page.locator('header')).toHaveCount(0);

		const passInput = page.locator('#password');
		await expect(passInput).toHaveAttribute('type', 'password');
		await page.getByRole('button', { name: /Lihat password/i }).click();
		await expect(passInput).toHaveAttribute('type', 'text');

		// Switch to Daftar mode
		await page.getByRole('button', { name: 'Daftar' }).click();
		await expect(page.locator('h1')).toContainText('Daftar Akun Baru');
	});

	test('Stealth 404 renders custom mascot illustration on /admin', async ({ page }) => {
		const res = await page.goto(`${APP}/admin`);
		expect(res?.status()).toBe(404);
		await expect(page.locator('img[src="/assets/error-mascot.svg"]')).toBeVisible();
		await expect(page.locator('h1')).toContainText('Halaman Tidak Ditemukan');
	});
});

test.describe('Frontend + Backend E2E — Admin Portal (:3001)', () => {
	test('Admin login with email + password unlocks BI Dashboard and Ops sidebar', async ({ page }) => {
		await page.goto(`${ADMIN}/`);
		await expect(page).toHaveURL(/\/login/);

		await page.fill('#email', 'admin@gamersociety.id');
		await page.fill('#password', 'Admin@GamerSociety2026!');
		await page.getByRole('button', { name: /Masuk ke Admin Portal/i }).click();

		await expect(page).toHaveURL(`${ADMIN}/`);
		await expect(page.locator('h1')).toContainText('Business Intelligence');

		// Click through Games Catalog & Products & Merchant KYC in sidebar
		await page.getByRole('link', { name: 'Games Catalog' }).click();
		await expect(page).toHaveURL(/\/games/);
		await page.getByRole('link', { name: 'Products & Markup' }).click();
		await expect(page).toHaveURL(/\/products/);
		await page.getByRole('link', { name: 'Merchant KYC' }).click();
		await expect(page).toHaveURL(/\/kyc/);
	});
});
