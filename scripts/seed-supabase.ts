import { createClient } from '@supabase/supabase-js';
import { readDb } from '../src/lib/server/jsonDb';

const url = process.env.PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
	console.error('Set PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env before seeding.');
	process.exit(1);
}

const supabase = createClient(url, serviceKey, { auth: { persistSession: false } });
const seed = readDb();

async function run() {
	console.log('Seeding providers...');
	await supabase.from('providers').upsert(
		seed.providers.map((p) => ({
			id: p.id,
			name: p.name,
			kind: p.kind,
			endpoint_url: p.endpointUrl ?? null,
			masked_key: p.maskedKey ?? null,
			active: p.active
		}))
	);

	console.log(`Seeding ${seed.games.length} games...`);
	await supabase.from('games').upsert(
		seed.games.map((g) => ({
			id: g.id,
			slug: g.slug,
			name: g.name,
			publisher: g.publisher,
			requires_zone: g.requiresZone,
			img: g.img,
			active: g.active
		}))
	);

	console.log(`Seeding ${seed.products.length} products...`);
	await supabase.from('products').upsert(
		seed.products.map((p) => ({
			id: p.id,
			kind: p.kind,
			game_slug: p.gameSlug ?? null,
			game_name: p.gameName ?? null,
			requires_zone: Boolean(p.requiresZone),
			provider_id: p.providerId,
			provider_sku: p.providerSku,
			name: p.name,
			category: p.category,
			base_price: p.basePrice,
			markup: p.markup,
			old_price: p.oldPrice ?? null,
			save_badge: p.saveBadge,
			rating_label: p.ratingLabel,
			img: p.img,
			active: p.active
		}))
	);

	console.log(`Seeding ${seed.promoCodes.length} promo codes...`);
	await supabase.from('promo_codes').upsert(
		seed.promoCodes.map((c) => ({
			code: c.code,
			percent_off: c.percentOff,
			max_discount: c.maxDiscount,
			min_spend: c.minSpend,
			starts_at: c.startsAt,
			ends_at: c.endsAt,
			usage_limit: c.usageLimit,
			used_count: c.usedCount,
			active: c.active
		}))
	);

	console.log('Supabase seed complete.');
}

run().catch((err) => {
	console.error(err);
	process.exit(1);
});
