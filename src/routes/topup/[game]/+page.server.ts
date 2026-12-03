import { error } from '@sveltejs/kit';
import { readDb } from '$lib/server/jsonDb';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
	const db = readDb();
	const game = db.games.find((g) => g.slug === params.game && g.active);
	if (!game) error(404, 'Game tidak ditemukan');
	return {
		game,
		products: db.products.filter((p) => p.gameSlug === game.slug && p.active)
	};
};
