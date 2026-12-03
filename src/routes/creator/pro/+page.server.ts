import { fail } from '@sveltejs/kit';
import { addCreatorVideo } from '$lib/server/domain';
import { mutateDb, readDb } from '$lib/server/jsonDb';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const db = readDb();
	const aff = db.affiliates[0];
	return {
		affiliate: aff,
		videos: db.creatorVideos.filter((v) => v.affiliateId === aff.id)
	};
};

export const actions: Actions = {
	togglePro: async () => {
		mutateDb((db) => {
			const aff = db.affiliates[0];
			if (aff) aff.isPro = !aff.isPro;
		});
		return { ok: true };
	},
	addVideo: async ({ request }) => {
		const fd = await request.formData();
		const db = readDb();
		try {
			addCreatorVideo(db.affiliates[0].id, String(fd.get('title') ?? ''), String(fd.get('url') ?? ''));
			return { added: true };
		} catch (e) {
			return fail(400, { error: e instanceof Error ? e.message : 'URL tidak valid' });
		}
	}
};
