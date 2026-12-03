import { redirect } from '@sveltejs/kit';
import { recordReferralClick } from '$lib/server/domain';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ params }) => {
	recordReferralClick(params.code);
	redirect(302, `/?ref=${encodeURIComponent(params.code.toUpperCase())}`);
};
