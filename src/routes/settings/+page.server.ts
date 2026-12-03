import { mutateDb, readDb } from '$lib/server/jsonDb';
import { hashPin } from '$lib/server/crypto';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const db = readDb();
	return {
		profile: db.profile,
		orders: db.orders.slice(0, 10)
	};
};

export const actions: Actions = {
	updateProfile: async ({ request }) => {
		const fd = await request.formData();
		const name = String(fd.get('name') ?? '').trim();
		const bio = String(fd.get('bio') ?? '').trim();
		mutateDb((db) => {
			if (name) db.profile.name = name;
			db.profile.bio = bio;
		});
		return { saved: true };
	},
	changePin: async ({ request }) => {
		const fd = await request.formData();
		const pin = String(fd.get('pin') ?? '').trim();
		if (!/^[0-9]{6}$/.test(pin)) return { error: 'PIN harus 6 digit angka' };
		mutateDb((db) => {
			const aff = db.affiliates[0];
			if (aff) {
				aff.pinHash = hashPin(pin);
				aff.pinFailures = 0;
				aff.pinLockedUntil = undefined;
			}
		});
		return { pinUpdated: true };
	},
	revokeSession: async ({ request }) => {
		const fd = await request.formData();
		const sessionId = String(fd.get('sessionId') ?? '');
		mutateDb((db) => {
			db.profile.sessions = db.profile.sessions.filter((s) => s.id !== sessionId);
		});
		return { revoked: true };
	}
};
