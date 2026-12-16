import { redirect } from '@sveltejs/kit';
import { getServiceSupabase } from '$lib/server/supabaseAdmin';
import type { PageServerLoad } from './$types';

function fallbackAffiliate(userId: string, handle: string, email: string) {
	return {
		id: userId,
		handle,
		name: email.split('@')[0] || 'Creator',
		code: handle.toUpperCase().slice(0, 10),
		tier: 'starter' as const,
		rateBps: 500,
		isPro: false
	};
}

async function fetchLedgerAndDaily(affiliateId: string) {
	const sb = getServiceSupabase()!;
	const [ledRes, dayRes] = await Promise.all([
		sb.from('commission_ledger').select('*').eq('affiliate_id', affiliateId).order('created_at', { ascending: false }).limit(50),
		sb.from('affiliate_daily').select('*').eq('affiliate_id', affiliateId).order('day', { ascending: false }).limit(14)
	]);
	const ledger = (ledRes.data ?? []).map((l) => ({
		id: l.id,
		kind: l.kind,
		amount: Number(l.amount ?? 0),
		ref: l.ref,
		createdAt: l.created_at
	}));
	const daily = (dayRes.data ?? []).map((d) => ({
		day: d.day,
		clicks: Number(d.clicks ?? 0),
		conversions: Number(d.conversions ?? 0),
		gmv: Number(d.gmv ?? 0)
	}));
	return { ledger, daily, availableBalance: ledger.reduce((sum, l) => sum + l.amount, 0) };
}

function getRange(url: URL) {
	return { from: url.searchParams.get('from') ?? '', to: url.searchParams.get('to') ?? '' };
}

export const load: PageServerLoad = async ({ locals, url }) => {
	if (!locals.user) redirect(303, '/login?next=/creator/commissions');
	const range = getRange(url);
	const fallback = fallbackAffiliate(locals.user.id, locals.profile?.handle ?? 'creator', locals.user.email ?? '');
	const sb = getServiceSupabase();
	const affRow = sb ? (await sb.from('affiliates').select('*').eq('user_id', locals.user.id).maybeSingle()).data : null;
	if (!affRow) return { affiliate: fallback, availableBalance: 0, ledger: [], daily: [], ...range };

	const affiliate = {
		id: affRow.id,
		handle: affRow.handle,
		name: affRow.name,
		code: affRow.code,
		tier: affRow.tier,
		rateBps: affRow.rate_bps,
		isPro: affRow.is_pro
	};
	return { affiliate, ...(await fetchLedgerAndDaily(affRow.id)), ...range };
};
