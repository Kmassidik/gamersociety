import { describe, expect, it } from 'bun:test';

const APP = process.env.TEST_APP_URL ?? 'http://127.0.0.1:3000';
const ADMIN = process.env.TEST_ADMIN_URL ?? 'http://127.0.0.1:3001';

describe('Live E2E — Storefront (:3000) Public Pages & SEO', () => {
	const publicPages = [
		'/',
		'/login',
		'/hall',
		'/meta',
		'/meta/leaderboard',
		'/affiliate',
		'/faq',
		'/terms',
		'/privacy',
		'/refund-policy'
	];

	for (const path of publicPages) {
		it(`GET ${path} returns 200 with security & no-store headers`, async () => {
			const res = await fetch(`${APP}${path}`, { redirect: 'manual' });
			expect(res.status).toBe(200);
			expect(res.headers.get('x-frame-options')).toBe('DENY');
			expect(res.headers.get('x-content-type-options')).toBe('nosniff');
			expect(res.headers.get('cache-control')).toContain('no-store');
		});
	}

	it('GET /sitemap.xml and /robots.txt return valid SEO responses', async () => {
		const sm = await fetch(`${APP}/sitemap.xml`);
		expect(sm.status).toBe(200);
		expect(await sm.text()).toContain('<urlset');

		const rb = await fetch(`${APP}/robots.txt`);
		expect(rb.status).toBe(200);
		expect(await rb.text()).toContain('Disallow: /api/');
	});

	it('GET /api/health confirms Supabase is configured', async () => {
		const res = await fetch(`${APP}/api/health`);
		expect(res.status).toBe(200);
		const body = (await res.json()) as { status: string; supabaseConfigured: boolean };
		expect(body.status).toBe('ok');
		expect(body.supabaseConfigured).toBe(true);
	});
});

describe('Live E2E — Storefront (:3000) AuthZ, Webhooks & Stealth 404', () => {
	it('GET /admin returns stealth 404 Not Found', async () => {
		const res = await fetch(`${APP}/admin`, { redirect: 'manual' });
		expect(res.status).toBe(404);
	});

	it('Protected routes redirect unauthenticated users to /login', async () => {
		for (const path of ['/settings', '/creator/commissions', '/meta/new']) {
			const res = await fetch(`${APP}${path}`, { redirect: 'manual' });
			expect(res.status).toBe(303);
			expect(res.headers.get('location')).toContain('/login');
		}
	});

	it('Protected APIs & Mayar webhook reject unauthenticated requests with 401', async () => {
		const csv = await fetch(`${APP}/api/creator/commissions/export`, { redirect: 'manual' });
		expect(csv.status).toBe(401);

		const wh = await fetch(`${APP}/api/mayar/webhook`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ event: 'payment.received' })
		});
		expect(wh.status).toBe(401);
	});
});

describe('Live E2E — Admin Portal (:3001) Auth & Protection', () => {
	it('GET :3001/api/health confirms Supabase is configured', async () => {
		const res = await fetch(`${ADMIN}/api/health`);
		expect(res.status).toBe(200);
		const body = (await res.json()) as { status: string; supabaseConfigured: boolean };
		expect(body.status).toBe('ok');
		expect(body.supabaseConfigured).toBe(true);
	});

	it('GET :3001/login renders 200', async () => {
		const res = await fetch(`${ADMIN}/login`);
		expect(res.status).toBe(200);
	});

	it('All Admin Ops routes redirect unauthenticated requests to /login', async () => {
		for (const path of ['/', '/orders', '/games', '/products', '/providers', '/promos', '/kyc', '/users', '/flags', '/audit-logs']) {
			const res = await fetch(`${ADMIN}${path}`, { redirect: 'manual' });
			expect(res.status).toBe(303);
			expect(res.headers.get('location')).toBe('/login');
		}
	});

	it('GET :3001/api/analytics/export rejects unauthenticated requests with 401', async () => {
		const res = await fetch(`${ADMIN}/api/analytics/export`, { redirect: 'manual' });
		expect(res.status).toBe(401);
	});
});
