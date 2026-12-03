import { readDb } from '$lib/server/jsonDb';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
	const db = readDb();
	return {
		handle: params.handle,
		threads: db.hallThreads.filter((t) => t.author === params.handle && !t.hidden),
		builds: db.metaBuilds.filter((m) => m.author === params.handle && m.status === 'published')
	};
};
