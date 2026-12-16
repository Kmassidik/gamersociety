import { createClient } from '@supabase/supabase-js';

const url = process.env.PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
	console.error('Missing PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
	process.exit(1);
}

const sb = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

const providers = [
	{ id: 'prov_digiflazz', name: 'Digiflazz H2H', slug: 'digiflazz', kind: 'h2h_webhook', active: true, priority: 1 },
	{ id: 'prov_manual', name: 'Manual Ops Queue', slug: 'manual', kind: 'manual', active: true, priority: 2 }
];

const games = [
	{ id: 'game_mlbb', slug: 'mlbb', name: 'Mobile Legends: Bang Bang', publisher: 'Moonton', requires_zone: true, img: '/assets/games/mlbb.webp', active: true },
	{ id: 'game_freefire', slug: 'freefire', name: 'Free Fire', publisher: 'Garena', requires_zone: false, img: '/assets/games/freefire.webp', active: true },
	{ id: 'game_pubgm', slug: 'pubgm', name: 'PUBG Mobile', publisher: 'Tencent / Level Infinite', requires_zone: false, img: '/assets/games/pubgm.webp', active: true },
	{ id: 'game_hok', slug: 'hok', name: 'Honor of Kings', publisher: 'Level Infinite', requires_zone: false, img: '/assets/games/hok.webp', active: true },
	{ id: 'game_valorant', slug: 'valorant', name: 'Valorant', publisher: 'Riot Games', requires_zone: false, img: '/assets/games/valorant.webp', active: true },
	{ id: 'game_genshin', slug: 'genshin', name: 'Genshin Impact', publisher: 'HoYoverse', requires_zone: true, img: '/assets/games/genshin.webp', active: true },
	{ id: 'game_hsr', slug: 'hsr', name: 'Honkai: Star Rail', publisher: 'HoYoverse', requires_zone: true, img: '/assets/games/hsr.webp', active: true },
	{ id: 'game_roblox', slug: 'roblox', name: 'Roblox', publisher: 'Roblox Corp', requires_zone: false, img: '/assets/games/roblox.webp', active: true },
	{ id: 'game_codm', slug: 'codm', name: 'Call of Duty: Mobile', publisher: 'Garena', requires_zone: false, img: '/assets/games/codm.webp', active: true },
	{ id: 'game_fcmobile', slug: 'fcmobile', name: 'EA SPORTS FC Mobile', publisher: 'Electronic Arts', requires_zone: false, img: '/assets/games/fcmobile.webp', active: true }
];

const products = [
	// Mobile Legends: Bang Bang
	{ id: 'mlbb_86', kind: 'topup', game_slug: 'mlbb', game_name: 'Mobile Legends', requires_zone: true, provider_id: 'prov_digiflazz', provider_sku: 'ML86', name: '86 Diamonds', category: 'Top Up Game', base_price: 19500, markup: 1500, old_price: 24500, save_badge: 'Save 14%', rating_label: '4.9', img: '/assets/games/mlbb.webp', active: true },
	{ id: 'mlbb_172', kind: 'topup', game_slug: 'mlbb', game_name: 'Mobile Legends', requires_zone: true, provider_id: 'prov_digiflazz', provider_sku: 'ML172', name: '172 Diamonds', category: 'Top Up Game', base_price: 39000, markup: 2500, old_price: 48000, save_badge: 'Save 13%', rating_label: '4.9', img: '/assets/games/mlbb.webp', active: true },
	{ id: 'mlbb_wdp', kind: 'topup', game_slug: 'mlbb', game_name: 'Mobile Legends', requires_zone: true, provider_id: 'prov_digiflazz', provider_sku: 'MLWDP', name: 'Weekly Diamond Pass', category: 'Top Up Game', base_price: 26500, markup: 1500, old_price: 32000, save_badge: 'Best Seller', rating_label: '5.0', img: '/assets/games/mlbb.webp', active: true },
	// Free Fire
	{ id: 'ff_140', kind: 'topup', game_slug: 'freefire', game_name: 'Free Fire', requires_zone: false, provider_id: 'prov_digiflazz', provider_sku: 'FF140', name: '140 Diamonds', category: 'Top Up Game', base_price: 18500, markup: 1500, old_price: 22000, save_badge: 'Instan', rating_label: '4.9', img: '/assets/games/freefire.webp', active: true },
	{ id: 'ff_355', kind: 'topup', game_slug: 'freefire', game_name: 'Free Fire', requires_zone: false, provider_id: 'prov_digiflazz', provider_sku: 'FF355', name: '355 Diamonds', category: 'Top Up Game', base_price: 46500, markup: 2500, old_price: 55000, save_badge: 'Save 11%', rating_label: '4.9', img: '/assets/games/freefire.webp', active: true },
	{ id: 'ff_mm', kind: 'topup', game_slug: 'freefire', game_name: 'Free Fire', requires_zone: false, provider_id: 'prov_digiflazz', provider_sku: 'FFMM', name: 'Membership Mingguan', category: 'Top Up Game', base_price: 27500, markup: 1500, old_price: 32000, save_badge: 'Populer', rating_label: '4.9', img: '/assets/games/freefire.webp', active: true },
	// PUBG Mobile
	{ id: 'pubgm_60', kind: 'topup', game_slug: 'pubgm', game_name: 'PUBG Mobile', requires_zone: false, provider_id: 'prov_digiflazz', provider_sku: 'PUBG60', name: '60 UC', category: 'Top Up Game', base_price: 13500, markup: 1500, old_price: 17000, save_badge: 'Instan', rating_label: '4.9', img: '/assets/games/pubgm.webp', active: true },
	{ id: 'pubgm_325', kind: 'topup', game_slug: 'pubgm', game_name: 'PUBG Mobile', requires_zone: false, provider_id: 'prov_digiflazz', provider_sku: 'PUBG325', name: '325 UC', category: 'Top Up Game', base_price: 68000, markup: 3500, old_price: 79000, save_badge: 'Save 9%', rating_label: '4.9', img: '/assets/games/pubgm.webp', active: true },
	// Honor of Kings
	{ id: 'hok_80', kind: 'topup', game_slug: 'hok', game_name: 'Honor of Kings', requires_zone: false, provider_id: 'prov_digiflazz', provider_sku: 'HOK80', name: '80 Tokens', category: 'Top Up Game', base_price: 14500, markup: 1500, old_price: 18000, save_badge: 'Trending', rating_label: '4.9', img: '/assets/games/hok.webp', active: true },
	{ id: 'hok_240', kind: 'topup', game_slug: 'hok', game_name: 'Honor of Kings', requires_zone: false, provider_id: 'prov_digiflazz', provider_sku: 'HOK240', name: '240 Tokens', category: 'Top Up Game', base_price: 43000, markup: 2500, old_price: 50000, save_badge: 'Save 9%', rating_label: '4.9', img: '/assets/games/hok.webp', active: true },
	// Valorant
	{ id: 'val_475', kind: 'topup', game_slug: 'valorant', game_name: 'Valorant', requires_zone: false, provider_id: 'prov_digiflazz', provider_sku: 'VAL475', name: '475 VP', category: 'Top Up Game', base_price: 51000, markup: 3500, old_price: 60000, save_badge: 'Instan', rating_label: '4.9', img: '/assets/games/valorant.webp', active: true },
	{ id: 'val_1000', kind: 'topup', game_slug: 'valorant', game_name: 'Valorant', requires_zone: false, provider_id: 'prov_digiflazz', provider_sku: 'VAL1000', name: '1000 VP', category: 'Top Up Game', base_price: 105000, markup: 5000, old_price: 120000, save_badge: 'Save 8%', rating_label: '4.9', img: '/assets/games/valorant.webp', active: true },
	// Genshin Impact
	{ id: 'gi_welkin', kind: 'topup', game_slug: 'genshin', game_name: 'Genshin Impact', requires_zone: true, provider_id: 'prov_digiflazz', provider_sku: 'GIWELKIN', name: 'Blessing of the Welkin Moon', category: 'Top Up Game', base_price: 58000, markup: 3000, old_price: 75000, save_badge: 'Best Seller', rating_label: '5.0', img: '/assets/games/genshin.webp', active: true },
	{ id: 'gi_300', kind: 'topup', game_slug: 'genshin', game_name: 'Genshin Impact', requires_zone: true, provider_id: 'prov_digiflazz', provider_sku: 'GI300', name: '300 + 30 Genesis Crystals', category: 'Top Up Game', base_price: 59000, markup: 3000, old_price: 75000, save_badge: 'Instan', rating_label: '4.9', img: '/assets/games/genshin.webp', active: true },
	// Honkai: Star Rail
	{ id: 'hsr_pass', kind: 'topup', game_slug: 'hsr', game_name: 'Honkai: Star Rail', requires_zone: true, provider_id: 'prov_digiflazz', provider_sku: 'HSRPASS', name: 'Express Supply Pass', category: 'Top Up Game', base_price: 58000, markup: 3000, old_price: 75000, save_badge: 'Populer', rating_label: '5.0', img: '/assets/games/hsr.webp', active: true },
	// Roblox
	{ id: 'rbx_800', kind: 'topup', game_slug: 'roblox', game_name: 'Roblox', requires_zone: false, provider_id: 'prov_digiflazz', provider_sku: 'RBX800', name: 'Gift Card 800 Robux', category: 'Voucher Game', base_price: 145000, markup: 7000, old_price: 165000, save_badge: 'Instan', rating_label: '4.9', img: '/assets/games/roblox.webp', active: true },
	// Call of Duty: Mobile
	{ id: 'codm_264', kind: 'topup', game_slug: 'codm', game_name: 'Call of Duty: Mobile', requires_zone: false, provider_id: 'prov_digiflazz', provider_sku: 'CODM264', name: '264 CP', category: 'Top Up Game', base_price: 46000, markup: 2500, old_price: 55000, save_badge: 'Instan', rating_label: '4.9', img: '/assets/games/codm.webp', active: true },
	// EA SPORTS FC Mobile
	{ id: 'fc_100', kind: 'topup', game_slug: 'fcmobile', game_name: 'EA SPORTS FC Mobile', requires_zone: false, provider_id: 'prov_digiflazz', provider_sku: 'FC100', name: '100 FC Points', category: 'Top Up Game', base_price: 15500, markup: 1500, old_price: 19000, save_badge: 'Instan', rating_label: '4.8', img: '/assets/games/fcmobile.webp', active: true },
	// PPOB Real Indonesia SKUs
	{ id: 'pln_50', kind: 'ppob', game_slug: null, game_name: null, requires_zone: false, provider_id: 'prov_digiflazz', provider_sku: 'PLN50', name: 'Token PLN 50.000', category: 'Token PLN', base_price: 50500, markup: 1500, old_price: 53500, save_badge: 'Instan', rating_label: '4.9', img: '/assets/ppob/pln.webp', active: true },
	{ id: 'pln_100', kind: 'ppob', game_slug: null, game_name: null, requires_zone: false, provider_id: 'prov_digiflazz', provider_sku: 'PLN100', name: 'Token PLN 100.000', category: 'Token PLN', base_price: 100500, markup: 1500, old_price: 104000, save_badge: 'Instan', rating_label: '4.9', img: '/assets/ppob/pln.webp', active: true },
	{ id: 'tsel_50', kind: 'ppob', game_slug: null, game_name: null, requires_zone: false, provider_id: 'prov_digiflazz', provider_sku: 'TSEL50', name: 'Pulsa Telkomsel 50.000', category: 'Pulsa & Data', base_price: 49800, markup: 1200, old_price: 52500, save_badge: 'Instan', rating_label: '4.9', img: '/assets/ppob/telkomsel.webp', active: true },
	{ id: 'dana_50', kind: 'ppob', game_slug: null, game_name: null, requires_zone: false, provider_id: 'prov_digiflazz', provider_sku: 'DANA50', name: 'Top Up DANA 50.000', category: 'E-Wallet', base_price: 50500, markup: 1500, old_price: 53000, save_badge: 'Instan', rating_label: '4.9', img: '/assets/payments/dana.webp', active: true }
];

async function run() {
	console.log('Cleaning old mock products/games...');
	await sb.from('products').delete().neq('id', '');
	await sb.from('games').delete().neq('id', '');

	console.log('Upserting real providers...');
	const pErr = (await sb.from('providers').upsert(providers)).error;
	if (pErr) throw pErr;

	console.log(`Upserting ${games.length} trending Indonesia games...`);
	const gErr = (await sb.from('games').upsert(games)).error;
	if (gErr) throw gErr;

	console.log(`Upserting ${products.length} real catalog SKUs...`);
	const prErr = (await sb.from('products').upsert(products)).error;
	if (prErr) throw prErr;

	console.log('Real Indonesia catalog seeded cleanly into Supabase.');
}

run().catch((err) => {
	console.error(err);
	process.exit(1);
});
