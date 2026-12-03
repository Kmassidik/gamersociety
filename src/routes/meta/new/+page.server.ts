import { redirect } from '@sveltejs/kit';
import { addMetaBuild } from '$lib/server/domain';
import type { Actions } from './$types';

function formVal(fd: FormData, key: string, fallback: string): string {
	return String(fd.get(key) ?? fallback).trim() || fallback;
}

export const actions: Actions = {
	submit: async ({ request }) => {
		const fd = await request.formData();
		const equipment = [1, 2, 3, 4, 5, 6].map((i) => formVal(fd, `slot${i}`, `Item ${i}`));
		addMetaBuild({
			game: formVal(fd, 'game', 'Mobile Legends'),
			patch: formVal(fd, 'patch', '1.9.32'),
			mode: formVal(fd, 'mode', 'Ranked'),
			role: formVal(fd, 'role', 'Jungler'),
			rankRange: formVal(fd, 'rankRange', 'Mythic+'),
			tier: 'S',
			winRatePct: 54.0,
			sampleMatches: 100,
			source: 'Kontribusi Komunitas',
			title: formVal(fd, 'title', 'Build Baru'),
			equipment,
			spell: formVal(fd, 'spell', 'Retribution'),
			emblem: formVal(fd, 'emblem', 'Assassin'),
			author: 'dinda'
		});
		redirect(303, '/admin');
	}
};
