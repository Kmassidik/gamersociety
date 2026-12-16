import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { hashPin } from './crypto';
import type { PaymentMethod } from './fees';
import {
	buildExtraMetas,
	buildExtraOrders,
	buildExtraProducts,
	buildExtraPromos,
	buildExtraThreads
} from './seedCatalog';

export type OrderStatus = 'pending' | 'paid' | 'processing' | 'success' | 'failed' | 'refunded';

export interface Provider {
	id: string;
	name: string;
	kind: 'manual' | 'h2h_webhook';
	endpointUrl?: string;
	encryptedApiKey?: string;
	maskedKey?: string;
	active: boolean;
}

export interface Game {
	id: string;
	slug: string;
	name: string;
	publisher: string;
	requiresZone: boolean;
	img: string;
	active: boolean;
}

export interface Product {
	id: string;
	kind: 'topup' | 'ppob';
	gameSlug?: string;
	gameName?: string;
	requiresZone?: boolean;
	providerId: string;
	providerSku: string;
	name: string;
	category: string;
	basePrice: number;
	markup: number;
	oldPrice?: number;
	saveBadge: string;
	ratingLabel: string;
	img: string;
	active: boolean;
}

export interface PromoCode {
	code: string;
	percentOff: number;
	maxDiscount: number;
	minSpend: number;
	startsAt: string;
	endsAt: string;
	usageLimit: number;
	usedCount: number;
	active: boolean;
}

export interface OrderEvent {
	type: string;
	at: string;
	detail: string;
}

export interface Order {
	id: string;
	idempotencyKey?: string;
	userId: string;
	productId: string;
	productName: string;
	providerId: string;
	targetId: string;
	targetZone?: string;
	basePrice: number;
	markup: number;
	discount: number;
	paymentFee: number;
	totalPrice: number;
	promoCode?: string;
	referralCode?: string;
	paymentMethod: PaymentMethod;
	status: OrderStatus;
	xenditInvoiceId?: string;
	snReceipt?: string;
	failureReason?: string;
	createdAt: string;
	paidAt?: string;
	fulfilledAt?: string;
	events: OrderEvent[];
}

export interface Affiliate {
	id: string;
	userId?: string;
	handle: string;
	name: string;
	channel: string;
	code: string;
	tier: 'starter' | 'pro_partner';
	kycStatus?: 'unregistered' | 'pending_kyc' | 'approved' | 'rejected';
	rateBps: number; // 500 = 5%, 1000 = 10%
	pinHash: string;
	pinFailures: number;
	pinLockedUntil?: string;
	isPro: boolean;
	proExpiresAt?: string;
	createdAt: string;
}

export interface AffiliateDaily {
	affiliateId: string;
	day: string;
	clicks: number;
	conversions: number;
	gmv: number;
}

export interface LedgerEntry {
	id: string;
	affiliateId: string;
	kind: 'earning' | 'adjustment' | 'withdrawal' | 'reversal';
	amount: number;
	ref: string;
	createdAt: string;
}

export interface PayoutAccount {
	id: string;
	affiliateId: string;
	method: 'bank' | 'ewallet';
	bankOrEwallet: string;
	accountNo: string;
	accountHolder: string;
}

export interface Withdrawal {
	id: string;
	affiliateId: string;
	accountId: string;
	channel: 'kilat' | 'reguler';
	bankOrEwallet: string;
	accountNo: string;
	accountHolder: string;
	amount: number;
	fee: number;
	status: 'paid' | 'processing' | 'failed';
	reference: string;
	createdAt: string;
}

export interface HallComment {
	id: string;
	author: string;
	body: string;
	createdAt: string;
}

export interface HallThread {
	id: string;
	game: string;
	tags: string[];
	author: string;
	title: string;
	body: string;
	mediaUrl?: string;
	votes: number;
	hidden: boolean;
	reports: string[];
	comments: HallComment[];
	createdAt: string;
}

export interface MetaBuild {
	id: string;
	game: string;
	patch: string;
	mode: string;
	role: string;
	rankRange: string;
	tier: 'S+' | 'S' | 'A' | 'B';
	winRatePct: number;
	sampleMatches: number;
	source: string;
	title: string;
	equipment: string[];
	spell: string;
	emblem: string;
	author: string;
	votes: number;
	status: 'draft' | 'review' | 'published' | 'rejected';
	rejectReason?: string;
	createdAt: string;
}

export interface CreatorVideo {
	id: string;
	affiliateId: string;
	provider: 'youtube' | 'tiktok';
	url: string;
	title: string;
	publishedAt: string;
}

export interface UserProfile {
	handle: string;
	name: string;
	bio: string;
	favoriteGames: string[];
	socialLinks: { youtube?: string; tiktok?: string; instagram?: string };
	banned: boolean;
	sessions: { id: string; device: string; lastActive: string }[];
}

export interface JsonDatabase {
	profile: UserProfile;
	providers: Provider[];
	games: Game[];
	products: Product[];
	promoCodes: PromoCode[];
	orders: Order[];
	affiliates: Affiliate[];
	affiliateDaily: AffiliateDaily[];
	commissionLedger: LedgerEntry[];
	payoutAccounts: PayoutAccount[];
	withdrawals: Withdrawal[];
	hallThreads: HallThread[];
	metaBuilds: MetaBuild[];
	creatorVideos: CreatorVideo[];
}

function createSeedDatabase(): JsonDatabase {
	const now = new Date().toISOString();
	const today = now.slice(0, 10);
	return {
		profile: {
			handle: 'dinda',
			name: 'Dinda Kreator',
			bio: 'Mythical Glory Jungler & Creator Indonesia.',
			favoriteGames: ['Mobile Legends', 'Valorant'],
			socialLinks: { youtube: 'https://youtube.com/@dindagaming', tiktok: 'https://tiktok.com/@dindagaming' },
			banned: false,
			sessions: [
				{ id: 'sess_1', device: 'Chrome · macOS', lastActive: now },
				{ id: 'sess_2', device: 'Safari · iPhone 15', lastActive: now }
			]
		},
		providers: [
			{ id: 'prov_manual', name: 'Manual Fulfillment Queue (Ops / Supplier)', kind: 'manual', active: true }
		],
		games: [
			{ id: 'g_mlbb', slug: 'mobile-legends', name: 'Mobile Legends', publisher: 'Moonton', requiresZone: true, img: '/assets/mlbb.jpg', active: true },
			{ id: 'g_val', slug: 'valorant', name: 'Valorant', publisher: 'Riot Games', requiresZone: false, img: '/assets/valorant.jpg', active: true },
			{ id: 'g_ff', slug: 'free-fire', name: 'Free Fire', publisher: 'Garena', requiresZone: false, img: '/assets/free-fire.jpg', active: true }
		],
		products: [
			{ id: 'prod_mlbb_86', kind: 'topup', gameSlug: 'mobile-legends', gameName: 'Mobile Legends', requiresZone: true, providerId: 'prov_manual', providerSku: 'MLBB-86', name: '86 Diamonds', category: 'Top Up Game', basePrice: 19500, markup: 1500, oldPrice: 24500, saveBadge: 'Save 15%', ratingLabel: '9.8/10 · 2.4k orders', img: '/assets/mlbb.jpg', active: true },
			{ id: 'prod_mlbb_172', kind: 'topup', gameSlug: 'mobile-legends', gameName: 'Mobile Legends', requiresZone: true, providerId: 'prov_manual', providerSku: 'MLBB-172', name: '172 Diamonds', category: 'Top Up Game', basePrice: 39000, markup: 2500, oldPrice: 46000, saveBadge: 'Save 10%', ratingLabel: '9.8/10 · 1.8k orders', img: '/assets/mlbb.jpg', active: true },
			{ id: 'prod_val_475', kind: 'topup', gameSlug: 'valorant', gameName: 'Valorant', requiresZone: false, providerId: 'prov_manual', providerSku: 'VAL-475', name: '475 Valorant Points', category: 'Top Up Game', basePrice: 52000, markup: 3000, saveBadge: 'Instan', ratingLabel: '9.9/10 · 1.1k orders', img: '/assets/valorant.jpg', active: true },
			{ id: 'prod_ff_140', kind: 'topup', gameSlug: 'free-fire', gameName: 'Free Fire', requiresZone: false, providerId: 'prov_manual', providerSku: 'FF-140', name: '140 Diamonds', category: 'Top Up Game', basePrice: 18000, markup: 1500, saveBadge: 'Instan', ratingLabel: '9.8/10 · 950 orders', img: '/assets/free-fire.jpg', active: true },
			{ id: 'prod_ppob_pln50', kind: 'ppob', providerId: 'prov_manual', providerSku: 'PLN-50', name: 'Token Listrik PLN 50rb', category: 'Token & Tagihan', basePrice: 50500, markup: 1500, saveBadge: '24/7', ratingLabel: '9.9/10 · 890 orders', img: '/assets/ppob-pln.png', active: true },
			{ id: 'prod_ppob_dana50', kind: 'ppob', providerId: 'prov_manual', providerSku: 'DANA-50', name: 'Saldo DANA Rp 50.000', category: 'E-Wallet', basePrice: 50500, markup: 1500, saveBadge: 'Instan', ratingLabel: '9.8/10 · 1.7k orders', img: '/assets/ppob-dana.png', active: true },
			{ id: 'prod_ppob_tsel50', kind: 'ppob', providerId: 'prov_manual', providerSku: 'TSEL-50', name: 'Pulsa Telkomsel 50rb', category: 'Pulsa & Data', basePrice: 50000, markup: 1500, saveBadge: 'Instan', ratingLabel: '9.7/10 · 640 orders', img: '/assets/ppob-telkomsel.png', active: true },
			...buildExtraProducts()
		],
		promoCodes: [
			{ code: 'HEMATDIGITAL', percentOff: 15, maxDiscount: 25000, minSpend: 20000, startsAt: '2026-01-01T00:00:00Z', endsAt: '2027-12-31T23:59:59Z', usageLimit: 10000, usedCount: 14, active: true },
			...buildExtraPromos()
		],
		orders: [
			{
				id: 'GS-SEED-001',
				userId: 'dinda',
				productId: 'prod_mlbb_86',
				productName: 'Mobile Legends — 86 Diamonds',
				providerId: 'prov_manual',
				targetId: '123456789',
				targetZone: '2024',
				basePrice: 19500,
				markup: 1500,
				discount: 0,
				paymentFee: 147,
				totalPrice: 21147,
				referralCode: 'DINDA10',
				paymentMethod: 'QRIS',
				status: 'success',
				snReceipt: 'SN-MLBB-SEED01',
				createdAt: now,
				paidAt: now,
				fulfilledAt: now,
				events: [
					{ type: 'ORDER_CREATED', at: now, detail: 'Total Rp 21.147' },
					{ type: 'PAYMENT_PAID', at: now, detail: 'Xendit QRIS settled' },
					{ type: 'FULFILLED', at: now, detail: 'SN: SN-MLBB-SEED01' }
				]
			},
			...buildExtraOrders(now)
		],
		affiliates: [
			{
				id: 'aff_dinda',
				handle: 'dinda',
				name: 'Dinda Kreator',
				channel: 'TikTok & YouTube',
				code: 'DINDA10',
				tier: 'pro_partner',
				rateBps: 1000,
				pinHash: hashPin('123456'),
				pinFailures: 0,
				isPro: true,
				proExpiresAt: '2027-01-03T00:00:00Z',
				createdAt: now
			}
		],
		affiliateDaily: [{ affiliateId: 'aff_dinda', day: today, clicks: 42, conversions: 6, gmv: 285000 }],
		commissionLedger: [
			{ id: 'led_seed_1', affiliateId: 'aff_dinda', kind: 'earning', amount: 150000, ref: 'SEED-BONUS', createdAt: now }
		],
		payoutAccounts: [
			{ id: 'acc_bca_1', affiliateId: 'aff_dinda', method: 'bank', bankOrEwallet: 'BCA', accountNo: '8820192831', accountHolder: 'Dinda Kreator' }
		],
		withdrawals: [],
		hallThreads: [
			{
				id: 'thr_1',
				game: 'Mobile Legends',
				tags: ['patch', 'jungler'],
				author: 'dinda',
				title: 'Rotasi Turtle Menit 2 Patch Terbaru — Wajib Contested?',
				body: 'Setelah buff exp jungle di patch terbaru, menurut kalian lebih worth contest Turtle pertama atau trade gold lane?',
				votes: 34,
				hidden: false,
				reports: [],
				comments: [{ id: 'c_1', author: 'rangy', body: 'Kalau mid menang wave, wajib contest sih!', createdAt: now }],
				createdAt: now
			},
			{
				id: 'thr_2',
				game: 'Valorant',
				tags: ['duelist', 'ranked'],
				author: 'rangy',
				title: 'Crosshair & Sens Terbaik Buat Push Immortal',
				body: 'Share setting DPI + eDPI kalian dong, lagi adaptasi dari 0.35 ke 0.28.',
				votes: 21,
				hidden: false,
				reports: [],
				comments: [],
				createdAt: now
			},
			...buildExtraThreads(now)
		],
		metaBuilds: [
			{
				id: 'meta_1',
				game: 'Mobile Legends',
				patch: '1.9.32',
				mode: 'Ranked',
				role: 'Jungler',
				rankRange: 'Mythic+',
				tier: 'S+',
				winRatePct: 56.4,
				sampleMatches: 12400,
				source: 'Komunitas Mythical Glory',
				title: 'Ling Critical Burst Patch 1.9',
				equipment: ['Tough Boots', 'Berserker Fury', 'Haas Claws', 'Endless Battle', 'Malefic Roar', 'Immortality'],
				spell: 'Retribution',
				emblem: 'Assassin (Rupture / Seasoned Hunter / Killing Spree)',
				author: 'dinda',
				votes: 48,
				status: 'published',
				createdAt: now
			},
			{
				id: 'meta_2',
				game: 'Valorant',
				patch: '9.08',
				mode: 'Competitive',
				role: 'Duelist',
				rankRange: 'Ascendant+',
				tier: 'S',
				winRatePct: 53.1,
				sampleMatches: 8200,
				source: 'Tracker Komunitas',
				title: 'Jett Entry Ascent Attack Setup',
				equipment: ['Vandal', 'Ghost', 'Heavy Shield', 'Cloudburst', 'Updraft', 'Tailwind'],
				spell: 'Blade Storm',
				emblem: 'Aggressive Entry',
				author: 'rangy',
				votes: 29,
				status: 'published',
				createdAt: now
			},
			...buildExtraMetas(now)
		],
		creatorVideos: [
			{ id: 'vid_1', affiliateId: 'aff_dinda', provider: 'youtube', url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', title: 'Tutorial Rotasi Jungler Mythical Glory', publishedAt: now }
		]
	};
}

let cachedPath: string | null = null;

function getDbPath(): string {
	if (process.env.DATA_FILE_PATH) return resolve(process.env.DATA_FILE_PATH);
	if (!cachedPath) cachedPath = resolve(process.cwd(), 'data/db.json');
	return cachedPath;
}

function createEmptyDatabase(): JsonDatabase {
	return {
		providers: [],
		games: [],
		products: [],
		promoCodes: [],
		orders: [],
		affiliates: [],
		affiliateDaily: [],
		commissionLedger: [],
		payoutAccounts: [],
		withdrawals: [],
		hallThreads: [],
		metaBuilds: [],
		creatorVideos: [],
		profile: {
			handle: '',
			name: '',
			bio: '',
			favoriteGames: [],
			socialLinks: {},
			banned: false,
			sessions: []
		}
	};
}

export function readDb(): JsonDatabase {
	const file = getDbPath();
	if (!existsSync(file)) {
		const initial = process.env.NODE_ENV === 'production' ? createEmptyDatabase() : createSeedDatabase();
		writeDb(initial);
		return initial;
	}
	return JSON.parse(readFileSync(file, 'utf8')) as JsonDatabase;
}

export function writeDb(db: JsonDatabase): void {
	const file = getDbPath();
	const dir = dirname(file);
	if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
	const tmp = `${file}.${process.pid}.${Date.now()}.tmp`;
	writeFileSync(tmp, JSON.stringify(db, null, 2), 'utf8');
	renameSync(tmp, file);
}

export function mutateDb<T>(fn: (db: JsonDatabase) => T): T {
	const db = readDb();
	const result = fn(db);
	writeDb(db);
	return result;
}
