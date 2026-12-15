import type { HallThread, MetaBuild, Order, Product, PromoCode } from './jsonDb';

export function buildExtraProducts(): Product[] {
	const mlbbPacks: [string, string, number, number, string?][] = [
		['prod_mlbb_14', '14 Diamonds', 3800, 500],
		['prod_mlbb_42', '42 Diamonds', 10800, 1000],
		['prod_mlbb_257', '257 Diamonds', 58500, 3000, 'Save 8%'],
		['prod_mlbb_344', '344 Diamonds', 78000, 3500, 'Populer'],
		['prod_mlbb_514', '514 Diamonds', 116500, 4500, 'Save 10%'],
		['prod_mlbb_706', '706 Diamonds', 156000, 5500, 'Best Value'],
		['prod_mlbb_1050', '1050 Diamonds', 234000, 7000, 'Save 12%'],
		['prod_mlbb_2195', '2195 Diamonds', 468000, 12000, 'Sultan'],
		['prod_mlbb_wdp', 'Weekly Diamond Pass', 26500, 1500, 'Terlaris'],
		['prod_mlbb_twilight', 'Twilight Pass', 142000, 5000, 'Instan']
	];
	const valPacks: [string, string, number, number, string?][] = [
		['prod_val_1000', '1000 Valorant Points', 105000, 4000, 'Populer'],
		['prod_val_1475', '1475 Valorant Points', 155000, 5000],
		['prod_val_2050', '2050 Valorant Points', 210000, 6500, 'Save 8%'],
		['prod_val_3650', '3650 Valorant Points', 368000, 9000, 'Bundle'],
		['prod_val_5350', '5350 Valorant Points', 525000, 12000, 'Best Value'],
		['prod_val_11000', '11000 Valorant Points', 1045000, 20000, 'Pro'],
		['prod_val_bp', 'Battle Pass Act Pack (1000 VP)', 105000, 4000, 'Instan']
	];
	const ffPacks: [string, string, number, number, string?][] = [
		['prod_ff_50', '50 Diamonds', 7000, 800],
		['prod_ff_70', '70 Diamonds', 9200, 900, 'Hemat'],
		['prod_ff_355', '355 Diamonds', 45500, 2500, 'Populer'],
		['prod_ff_720', '720 Diamonds', 91000, 4000, 'Save 10%'],
		['prod_ff_1450', '1450 Diamonds', 182000, 6000, 'Best Value'],
		['prod_ff_2180', '2180 Diamonds', 273000, 8000],
		['prod_ff_mm', 'Membership Mingguan', 27500, 1500, 'Terlaris']
	];
	const ppobPacks: [string, string, string, number, number, string, string?][] = [
		['prod_ppob_pln20', 'Token Listrik PLN 20rb', 'Token & Tagihan', 20500, 1500, '/assets/ppob-pln.png', '24/7'],
		['prod_ppob_pln100', 'Token Listrik PLN 100rb', 'Token & Tagihan', 100500, 1500, '/assets/ppob-pln.png', 'Populer'],
		['prod_ppob_pln200', 'Token Listrik PLN 200rb', 'Token & Tagihan', 200500, 1500, '/assets/ppob-pln.png', '24/7'],
		['prod_ppob_pln500', 'Token Listrik PLN 500rb', 'Token & Tagihan', 500500, 2000, '/assets/ppob-pln.png', 'Instan'],
		['prod_ppob_pln1jt', 'Token Listrik PLN 1jt', 'Token & Tagihan', 1000500, 2500, '/assets/ppob-pln.png', 'Instan'],
		['prod_ppob_dana20', 'Saldo DANA Rp 20.000', 'E-Wallet', 20500, 1200, '/assets/ppob-dana.png', 'Instan'],
		['prod_ppob_dana100', 'Saldo DANA Rp 100.000', 'E-Wallet', 100500, 1500, '/assets/ppob-dana.png', 'Populer'],
		['prod_ppob_dana250', 'Saldo DANA Rp 250.000', 'E-Wallet', 250500, 2000, '/assets/ppob-dana.png', 'Instan'],
		['prod_ppob_ovo50', 'Saldo OVO Rp 50.000', 'E-Wallet', 50500, 1500, '/assets/payments/ovo.webp', 'Instan'],
		['prod_ppob_ovo100', 'Saldo OVO Rp 100.000', 'E-Wallet', 100500, 1500, '/assets/payments/ovo.webp', 'Instan'],
		['prod_ppob_gopay50', 'Saldo GoPay Rp 50.000', 'E-Wallet', 50500, 1500, '/assets/payments/gopay.webp', 'Populer'],
		['prod_ppob_gopay100', 'Saldo GoPay Rp 100.000', 'E-Wallet', 100500, 1500, '/assets/payments/gopay.webp', 'Instan'],
		['prod_ppob_spay50', 'ShopeePay Rp 50.000', 'E-Wallet', 50500, 1500, '/assets/payments/shopeepay.webp', 'Instan'],
		['prod_ppob_spay100', 'ShopeePay Rp 100.000', 'E-Wallet', 100500, 1500, '/assets/payments/shopeepay.webp', 'Instan'],
		['prod_ppob_tsel10', 'Pulsa Telkomsel 10rb', 'Pulsa & Data', 10500, 1000, '/assets/ppob-telkomsel.png', 'Instan'],
		['prod_ppob_tsel25', 'Pulsa Telkomsel 25rb', 'Pulsa & Data', 25000, 1200, '/assets/ppob-telkomsel.png', 'Instan'],
		['prod_ppob_tsel100', 'Pulsa Telkomsel 100rb', 'Pulsa & Data', 98500, 1500, '/assets/ppob-telkomsel.png', 'Save 2%'],
		['prod_ppob_tsel_data15', 'Telkomsel Combo Sakti 15GB', 'Pulsa & Data', 52000, 2000, '/assets/ppob-telkomsel.png', 'Populer'],
		['prod_ppob_xl50', 'Pulsa XL Axiata 50rb', 'Pulsa & Data', 49800, 1500, '/assets/ppob-telkomsel.png', 'Instan'],
		['prod_ppob_xl_data20', 'XL Xtra Combo Flex 20GB', 'Pulsa & Data', 62000, 2000, '/assets/ppob-telkomsel.png', 'Hemat'],
		['prod_ppob_isat50', 'Pulsa Indosat IM3 50rb', 'Pulsa & Data', 49500, 1500, '/assets/ppob-telkomsel.png', 'Instan'],
		['prod_ppob_tri50', 'Pulsa Tri (3) 50rb', 'Pulsa & Data', 49200, 1500, '/assets/ppob-telkomsel.png', 'Instan']
	];

	return [
		...mlbbPacks.map(([id, name, basePrice, markup, saveBadge], idx) => ({
			id,
			kind: 'topup' as const,
			gameSlug: 'mobile-legends',
			gameName: 'Mobile Legends',
			requiresZone: true,
			providerId: 'prov_manual',
			providerSku: id.toUpperCase(),
			name,
			category: 'Top Up Game',
			basePrice,
			markup,
			saveBadge: saveBadge ?? 'Instan',
			ratingLabel: `9.${8 - (idx % 2)}/10 · ${400 + idx * 180} orders`,
			img: '/assets/mlbb.jpg',
			active: true
		})),
		...valPacks.map(([id, name, basePrice, markup, saveBadge], idx) => ({
			id,
			kind: 'topup' as const,
			gameSlug: 'valorant',
			gameName: 'Valorant',
			requiresZone: false,
			providerId: 'prov_manual',
			providerSku: id.toUpperCase(),
			name,
			category: 'Top Up Game',
			basePrice,
			markup,
			saveBadge: saveBadge ?? 'Instan',
			ratingLabel: `9.9/10 · ${320 + idx * 140} orders`,
			img: '/assets/valorant.jpg',
			active: true
		})),
		...ffPacks.map(([id, name, basePrice, markup, saveBadge], idx) => ({
			id,
			kind: 'topup' as const,
			gameSlug: 'free-fire',
			gameName: 'Free Fire',
			requiresZone: false,
			providerId: 'prov_manual',
			providerSku: id.toUpperCase(),
			name,
			category: 'Top Up Game',
			basePrice,
			markup,
			saveBadge: saveBadge ?? 'Instan',
			ratingLabel: `9.8/10 · ${290 + idx * 150} orders`,
			img: '/assets/free-fire.jpg',
			active: true
		})),
		...ppobPacks.map(([id, name, category, basePrice, markup, img, saveBadge], idx) => ({
			id,
			kind: 'ppob' as const,
			providerId: 'prov_manual',
			providerSku: id.toUpperCase(),
			name,
			category,
			basePrice,
			markup,
			saveBadge: saveBadge ?? 'Instan',
			ratingLabel: `9.${9 - (idx % 2)}/10 · ${210 + idx * 95} orders`,
			img,
			active: true
		}))
	];
}

export function buildExtraPromos(): PromoCode[] {
	return [
		{ code: 'CREATOR10', percentOff: 10, maxDiscount: 15000, minSpend: 15000, startsAt: '2026-01-01T00:00:00Z', endsAt: '2027-12-31T23:59:59Z', usageLimit: 5000, usedCount: 88, active: true },
		{ code: 'MLBBWEEKEND', percentOff: 12, maxDiscount: 20000, minSpend: 30000, startsAt: '2026-01-01T00:00:00Z', endsAt: '2027-12-31T23:59:59Z', usageLimit: 3000, usedCount: 41, active: true },
		{ code: 'VALO5K', percentOff: 8, maxDiscount: 10000, minSpend: 50000, startsAt: '2026-01-01T00:00:00Z', endsAt: '2027-12-31T23:59:59Z', usageLimit: 2000, usedCount: 19, active: true },
		{ code: 'PPOB247', percentOff: 5, maxDiscount: 5000, minSpend: 20000, startsAt: '2026-01-01T00:00:00Z', endsAt: '2027-12-31T23:59:59Z', usageLimit: 8000, usedCount: 120, active: true }
	];
}

export function buildExtraOrders(now: string): Order[] {
	const items: [string, string, string, string, number, number, Order['status']][] = [
		['GS-SEED-002', 'prod_mlbb_wdp', 'Mobile Legends — Weekly Diamond Pass', '881920112', 26500, 1500, 'paid'],
		['GS-SEED-003', 'prod_val_1000', 'Valorant — 1000 Valorant Points', 'RiotAce#ID1', 105000, 4000, 'success'],
		['GS-SEED-004', 'prod_ff_355', 'Free Fire — 355 Diamonds', '552109844', 45500, 2500, 'processing'],
		['GS-SEED-005', 'prod_ppob_pln100', 'Token Listrik PLN 100rb', '53821094812', 100500, 1500, 'success'],
		['GS-SEED-006', 'prod_ppob_dana100', 'Saldo DANA Rp 100.000', '081234567890', 100500, 1500, 'paid'],
		['GS-SEED-007', 'prod_ppob_tsel_data15', 'Telkomsel Combo Sakti 15GB', '081299887766', 52000, 2000, 'success'],
		['GS-SEED-008', 'prod_mlbb_514', 'Mobile Legends — 514 Diamonds', '334910283', 116500, 4500, 'pending'],
		['GS-SEED-009', 'prod_val_2050', 'Valorant — 2050 Valorant Points', 'DindaGG#SEA', 210000, 6500, 'refunded']
	];
	return items.map(([id, productId, productName, targetId, basePrice, markup, status]) => ({
		id,
		userId: 'dinda',
		productId,
		productName,
		providerId: 'prov_manual',
		targetId,
		basePrice,
		markup,
		discount: 0,
		paymentFee: Math.round((basePrice + markup) * 0.007),
		totalPrice: basePrice + markup + Math.round((basePrice + markup) * 0.007),
		referralCode: 'DINDA10',
		paymentMethod: 'QRIS',
		status,
		snReceipt: status === 'success' ? `SN-${id}` : undefined,
		createdAt: now,
		paidAt: status !== 'pending' ? now : undefined,
		fulfilledAt: status === 'success' ? now : undefined,
		events: [{ type: 'ORDER_CREATED', at: now, detail: `Seed order (${status})` }]
	}));
}

export function buildExtraThreads(now: string): HallThread[] {
	const raw: [string, string, string, string, string, number][] = [
		['thr_3', 'Mobile Legends', 'kaito', 'Tier List Roamer Solo Rank Mythic Honor', 'Menurut kalian Mathilda masih auto-ban atau Tigreal lebih konsisten buat solo queue?', 45],
		['thr_4', 'Valorant', 'sora', 'Lineup Sova Ascent A-Site Post-Plant', 'Ada yang punya lineup double shock dart terbaru dari A-Main setelah nerf?', 31],
		['thr_5', 'Free Fire', 'bima', 'Kombinasi Skill Karakter Rush Clash Squad', 'Tatsuya + Jota + Caroline + Kelly masih paling kenceng buat rush jarak dekat.', 28],
		['thr_6', 'Mobile Legends', 'dinda', 'Build Ling Full Crit vs Semi-Tank Patch 1.9', 'Setelah adjustment energi, apakah Berserker Fury wajib item kedua?', 52],
		['thr_7', 'Valorant', 'rangy', 'Agent Controller Terbaik di Map Abyss', 'Omen atau Astra yang lebih enak buat hold mid dan retake B?', 19],
		['thr_8', 'Free Fire', 'nabila', 'Setting Sensitivitas Auto Headshot HP Mid-Range', 'Drop DPI dan General Sens kalian buat layar 120Hz dong!', 37],
		['thr_9', 'Mobile Legends', 'rizky', 'Counter Efektif Nolan & Hayabusa di Late Game', 'Selain Winter Crown dan Wind of Nature, hero lock apa yang paling ampuh?', 41],
		['thr_10', 'Valorant', 'dinda', 'Tips Ekonomi Round 2 Setelah Menang Pistol', 'Masih banyak tim di Diamond yang nggak full buy Spectre/Bulldog di round 2.', 29]
	];
	return raw.map(([id, game, author, title, body, votes]) => ({
		id,
		game,
		tags: [game.toLowerCase(), 'diskusi'],
		author,
		title,
		body,
		votes,
		hidden: false,
		reports: [],
		comments: [{ id: `c_${id}`, author: 'dinda', body: 'Setuju banget, ini kepake banget di ranked!', createdAt: now }],
		createdAt: now
	}));
}

export function buildExtraMetas(now: string): MetaBuild[] {
	const raw: [string, string, string, string, string, MetaBuild['tier'], number, number, string, string, MetaBuild['status']][] = [
		['meta_3', 'Mobile Legends', '1.9.32', 'Gold Lane', 'Mythic+', 'S+', 59.4, 3810, 'Harith Sustain Shield', 'fajar', 'published'],
		['meta_4', 'Mobile Legends', '1.9.32', 'Roamer', 'Mythical Glory', 'S', 56.8, 2940, 'Mathilda Pick-Off Tempo', 'kaito', 'published'],
		['meta_5', 'Valorant', '9.08', 'Controller', 'Ascendant+', 'S+', 55.2, 2410, 'Omen One-Way Ascent', 'alif', 'published'],
		['meta_6', 'Valorant', '9.08', 'Sentinel', 'Immortal+', 'S', 54.9, 1980, 'Cypher Unbreakable B-Site', 'sora', 'published'],
		['meta_7', 'Free Fire', 'OB46', 'Rusher', 'Heroic+', 'S+', 61.1, 4120, 'Tatsuya MP40 Cobra Rush', 'bima', 'published'],
		['meta_8', 'Free Fire', 'OB46', 'Support', 'Master+', 'A', 53.7, 1650, 'Dimitri + Thiva Fast Revive', 'nabila', 'published'],
		['meta_9', 'Mobile Legends', '1.9.32', 'Mid Lane', 'Mythic+', 'S', 57.3, 2110, 'Zhuxin Control Burst', 'rizky', 'review']
	];
	return raw.map(([id, game, patch, role, rankRange, tier, winRatePct, sampleMatches, title, author, status]) => ({
		id,
		game,
		patch,
		mode: 'Ranked',
		role,
		rankRange,
		tier,
		winRatePct,
		sampleMatches,
		source: 'Community Verified',
		title,
		equipment: ['Core Item 1', 'Core Item 2', 'Core Item 3', 'Defense 1', 'Penetration', 'Late Flex'],
		spell: game === 'Mobile Legends' ? 'Flicker' : 'Standard',
		emblem: game === 'Mobile Legends' ? 'Custom Emblem' : 'Pro Loadout',
		author,
		votes: Math.min(40, Math.round(winRatePct / 2)),
		status,
		createdAt: now
	}));
}
