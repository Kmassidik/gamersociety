import { describe, expect, it } from 'bun:test';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
	addCreatorVideo,
	addHallThread,
	addMetaBuild,
	addProvider,
	createOrder,
	getPublicProviders,
	recordReferralClick,
	registerAffiliate
} from './domain';
import { readDb } from './jsonDb';

const dir = mkdtempSync(join(tmpdir(), 'gs-e2e-'));
process.env.DATA_FILE_PATH = join(dir, 'db.json');

describe('GamerSociety v0.1 End-to-End Journeys', () => {
	it('creates a pluggable H2H provider and masks secrets in public view', () => {
		const created = addProvider({
			name: 'Supplier Test H2H',
			kind: 'h2h_webhook',
			endpointUrl: 'https://api.supplier.test/v1/fulfill',
			apiKey: 'sk_live_secret_4321'
		});
		expect(created.id).toContain('prov_');

		const pub = getPublicProviders().find((p) => p.id === created.id);
		expect(pub).toBeDefined();
		expect(pub?.maskedKey).toBe('••••4321');
		expect('encryptedApiKey' in (pub ?? {})).toBe(false);
	});

	it('tracks referral clicks, registers a new affiliate, and enforces order idempotency', () => {
		const clicksBefore = readDb().affiliateDaily.reduce((sum, d) => sum + d.clicks, 0);
		recordReferralClick('DINDA10');
		const clicksAfter = readDb().affiliateDaily.reduce((sum, d) => sum + d.clicks, 0);
		expect(clicksAfter).toBe(clicksBefore + 1);

		const aff = registerAffiliate({
			handle: 'qagamer',
			name: 'QA Gamer',
			channel: 'YouTube',
			pin: '123456'
		});
		expect(aff.code).toContain('QAGAME');

		const key = 'idem-qa-order-1';
		const o1 = createOrder({
			productId: 'prod_mlbb_86',
			targetId: '11223344',
			targetZone: '2025',
			paymentMethod: 'QRIS',
			referralCode: aff.code,
			idempotencyKey: key
		});
		const o2 = createOrder({
			productId: 'prod_mlbb_86',
			targetId: '11223344',
			targetZone: '2025',
			paymentMethod: 'QRIS',
			referralCode: aff.code,
			idempotencyKey: key
		});
		expect(o2.id).toBe(o1.id);
	});

	it('creates Hall threads, Meta builds, and validates Creator Pro video embeds', () => {
		const thread = addHallThread({
			game: 'Mobile Legends',
			title: 'Rotasi Midlane Patch 1.9.32',
			body: 'Fokus objektif Turtle pertama di menit ke-2.',
			tags: ['Strategi', 'Midlane'],
			author: 'dinda'
		});
		expect(thread.id).toContain('thr_');

		const meta = addMetaBuild({
			game: 'Mobile Legends',
			patch: '1.9.32',
			mode: 'Ranked',
			role: 'Midlane',
			rankRange: 'Mythic+',
			tier: 'S',
			winRatePct: 55.2,
			sampleMatches: 250,
			source: 'Komunitas QA',
			title: 'Zhuxin Burst Meta',
			equipment: ['Arcane Boots', 'Clock of Destiny', 'Glowing Wand', 'Sky Piercer', 'Divine Glaive', 'Winter Crown'],
			spell: 'Flicker',
			emblem: 'Mage',
			author: 'dinda'
		});
		expect(meta.status).toBe('review');

		const beforeCount = readDb().creatorVideos.length;
		addCreatorVideo('dinda', 'Highlight Ranked', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ');
		const afterCount = readDb().creatorVideos.length;
		expect(afterCount).toBe(beforeCount + 1);
	});
});
