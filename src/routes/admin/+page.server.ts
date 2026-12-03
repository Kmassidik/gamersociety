import { error, fail } from '@sveltejs/kit';
import { canAccessAdmin, canEditAffiliateRate, getRole } from '$lib/server/auth';
import { addProvider, fulfillOrder, getPublicProviders, refundOrder } from '$lib/server/domain';
import { mutateDb, readDb } from '$lib/server/jsonDb';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ cookies }) => {
	const role = getRole(cookies);
	if (!canAccessAdmin(role)) error(403, 'Akses ditolak: hanya role Ops atau Admin yang dapat membuka /admin.');
	const db = readDb();
	return {
		role,
		providers: getPublicProviders(db),
		orders: db.orders,
		affiliates: db.affiliates,
		pendingMetas: db.metaBuilds.filter((m) => m.status === 'review'),
		reportedThreads: db.hallThreads.filter((t) => !t.hidden && t.reports.length > 0)
	};
};

function formStr(fd: FormData, key: string, fallback = ''): string {
	return String(fd.get(key) ?? fallback).trim();
}

export const actions: Actions = {
	addProvider: async ({ request, cookies }) => {
		if (!canAccessAdmin(getRole(cookies))) return fail(403, { error: 'Forbidden' });
		const fd = await request.formData();
		const name = formStr(fd, 'name');
		if (!name) return fail(400, { error: 'Nama provider wajib diisi' });
		addProvider({
			name,
			kind: formStr(fd, 'kind', 'manual') as 'manual' | 'h2h_webhook',
			endpointUrl: formStr(fd, 'endpointUrl') || undefined,
			apiKey: formStr(fd, 'apiKey') || undefined
		});
		return { ok: true };
	},
	fulfill: async ({ request, cookies }) => {
		if (!canAccessAdmin(getRole(cookies))) return fail(403, { error: 'Forbidden' });
		const fd = await request.formData();
		fulfillOrder(String(fd.get('orderId') ?? ''), String(fd.get('snReceipt') ?? ''));
		return { ok: true };
	},
	refund: async ({ request, cookies }) => {
		if (!canAccessAdmin(getRole(cookies))) return fail(403, { error: 'Forbidden' });
		const fd = await request.formData();
		refundOrder(String(fd.get('orderId') ?? ''), 'Refund manual oleh Ops/Admin');
		return { ok: true };
	},
	updateRate: async ({ request, cookies }) => {
		if (!canEditAffiliateRate(getRole(cookies))) {
			return fail(403, { error: 'Hanya Admin yang boleh mengubah rate komisi affiliate (FR-AC-4).' });
		}
		const fd = await request.formData();
		const id = String(fd.get('affiliateId') ?? '');
		const rateBps = Math.max(0, Math.min(2000, Number(fd.get('rateBps') ?? 500)));
		mutateDb((db) => {
			const aff = db.affiliates.find((a) => a.id === id);
			if (aff) aff.rateBps = rateBps;
		});
		return { ok: true };
	},
	reviewMeta: async ({ request, cookies }) => {
		if (!canAccessAdmin(getRole(cookies))) return fail(403, { error: 'Forbidden' });
		const fd = await request.formData();
		const id = String(fd.get('metaId') ?? '');
		const decision = String(fd.get('decision') ?? 'published') as 'published' | 'rejected';
		mutateDb((db) => {
			const m = db.metaBuilds.find((x) => x.id === id);
			if (m) m.status = decision;
		});
		return { ok: true };
	},
	hideThread: async ({ request, cookies }) => {
		if (!canAccessAdmin(getRole(cookies))) return fail(403, { error: 'Forbidden' });
		const fd = await request.formData();
		const id = String(fd.get('threadId') ?? '');
		mutateDb((db) => {
			const t = db.hallThreads.find((x) => x.id === id);
			if (t) t.hidden = true;
		});
		return { ok: true };
	}
};
