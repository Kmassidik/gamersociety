import { isValidVideoEmbedUrl } from '../fees';
import type { HallThread, JsonDatabase, MetaBuild } from '../jsonDb';
import { jsonFileRepository, type DatabaseRepository } from '../repositories/repository';
import { checkRateLimit } from '../security/rateLimit';

export function computeLeaderboard(db: JsonDatabase): { handle: string; published: number; upvotes: number; score: number }[] {
	const map = new Map<string, { handle: string; published: number; upvotes: number; score: number }>();
	for (const m of db.metaBuilds) {
		if (m.status !== 'published') continue;
		const row = map.get(m.author) ?? { handle: m.author, published: 0, upvotes: 0, score: 0 };
		row.published += 1;
		row.upvotes += m.votes;
		row.score += 10 + m.votes * 2;
		map.set(m.author, row);
	}
	return [...map.values()].sort((a, b) => b.score - a.score);
}

export function addCreatorVideo(
	affiliateId: string,
	title: string,
	rawUrl: string,
	repo: DatabaseRepository = jsonFileRepository
): void {
	const valid = isValidVideoEmbedUrl(rawUrl);
	if (!valid) throw new Error('Hanya URL publik YouTube atau TikTok (HTTPS) yang diterima.');
	repo.mutate((db) => {
		db.creatorVideos.unshift({
			id: `vid_${Date.now().toString(36)}`,
			affiliateId,
			provider: valid.provider,
			url: valid.url,
			title: title.trim() || 'Video Kreator',
			publishedAt: new Date().toISOString()
		});
	});
}

export function addHallThread(
	params: { game: string; title: string; body: string; tags: string[]; author: string },
	repo: DatabaseRepository = jsonFileRepository
): HallThread {
	if (!checkRateLimit(`post:${params.author}`, 10, 3_600_000)) {
		throw new Error('Batas 10 post/jam tercapai.');
	}
	return repo.mutate((db) => {
		const thread: HallThread = {
			id: `thr_${Date.now().toString(36)}`,
			game: params.game,
			tags: params.tags,
			author: params.author,
			title: params.title.trim(),
			body: params.body.trim(),
			votes: 1,
			hidden: false,
			reports: [],
			comments: [],
			createdAt: new Date().toISOString()
		};
		db.hallThreads.unshift(thread);
		return thread;
	});
}

export function addMetaBuild(
	params: Omit<MetaBuild, 'id' | 'votes' | 'status' | 'createdAt'>,
	repo: DatabaseRepository = jsonFileRepository
): MetaBuild {
	return repo.mutate((db) => {
		const build: MetaBuild = {
			...params,
			id: `meta_${Date.now().toString(36)}`,
			votes: 0,
			status: 'review',
			createdAt: new Date().toISOString()
		};
		db.metaBuilds.unshift(build);
		return build;
	});
}
