import { expect, test } from '@playwright/test';

test.describe('GamerSociety UI Click & Component Flows', () => {
	test('Home hero carousel, AI Chat floating popover, category filter, pagination, and ProductCard checkout modal', async ({
		page
	}) => {
		const errors: string[] = [];
		page.on('pageerror', (err) => errors.push(err.message));

		await page.goto('/');
		await expect(page.getByRole('heading', { level: 1 })).toContainText('Diskon 15%');

		// 1. Click Hero Carousel Next arrow
		await page.getByRole('button', { name: 'Slide berikutnya' }).click();
		await expect(page.getByRole('heading', { level: 1 })).toContainText('Weekly Diamond Pass');

		// 2. Click floating AI Chat button & close popover
		await page.getByRole('button', { name: 'GamerSociety AI Chat (Coming Soon)' }).click();
		await expect(page.getByText('Coming Soon')).toBeVisible();
		await page.getByRole('button', { name: 'Tutup AI Chat' }).click();
		await expect(page.getByText('Coming Soon')).toBeHidden();

		// 3. Click Pagination Next & Prev on catalog
		const nextBtn = page.getByRole('button', { name: 'Next →' });
		await expect(nextBtn).toBeVisible();
		await nextBtn.click();
		await expect(page.getByRole('button', { name: '2', exact: true })).toHaveAttribute('aria-current', 'page');
		await page.getByRole('button', { name: '← Prev' }).click();

		// 4. Click E-Wallet category tab
		await page.getByRole('tab', { name: 'E-Wallet' }).click();
		await expect(page.getByRole('tab', { name: 'E-Wallet' })).toHaveAttribute('aria-selected', 'true');

		// 5. Click a ProductCard to open Quick Checkout modal, then close via Escape
		await page.getByText('Saldo DANA Rp 50.000').first().click();
		await expect(page.getByText('Bayar via Xendit')).toBeVisible();
		await page.keyboard.press('Escape');

		expect(errors).toEqual([]);
	});

	test('Secondary routes render cleanly with zero page errors', async ({ page }) => {
		const errors: string[] = [];
		page.on('pageerror', (err) => errors.push(err.message));

		for (const route of ['/search?q=mlbb', '/ppob', '/hall', '/meta', '/creator/withdrawals', '/admin']) {
			const res = await page.goto(route);
			expect(res?.status()).toBe(200);
		}
		expect(errors).toEqual([]);
	});
});
