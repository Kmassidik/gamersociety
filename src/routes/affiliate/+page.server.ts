import { fail } from '@sveltejs/kit';
import { registerAffiliate } from '$lib/server/domain';
import { readDb } from '$lib/server/jsonDb';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const db = readDb();
	return { affiliates: db.affiliates };
};

export const actions: Actions = {
	join: async ({ request }) => {
		const fd = await request.formData();
		try {
			const aff = registerAffiliate({
				handle: String(fd.get('handle') ?? ''),
				name: String(fd.get('name') ?? ''),
				channel: String(fd.get('channel') ?? ''),
				pin: String(fd.get('pin') ?? '')
			});
			return { joined: true, code: aff.code, handle: aff.handle };
		} catch (e) {
			return fail(400, { error: e instanceof Error ? e.message : 'Gagal mendaftar' });
		}
	}
};
