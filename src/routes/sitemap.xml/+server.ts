import { fetchLiveCatalog } from '$lib/server/repositories/supabaseCatalog';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ url }) => {
	const origin = url.origin;
	const staticPaths = ['/', '/ppob', '/hall', '/meta', '/affiliate', '/terms', '/privacy', '/refund-policy'];
	const live = await fetchLiveCatalog().catch(() => null);
	const gamePaths = (live?.games ?? []).map((g) => `/topup/${g.slug}`);
	const allPaths = [...staticPaths, ...gamePaths];

	const xml = [
		'<?xml version="1.0" encoding="UTF-8"?>',
		'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
		...allPaths.map((p) => `  <url><loc>${origin}${p}</loc></url>`),
		'</urlset>'
	].join('\n');

	return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
