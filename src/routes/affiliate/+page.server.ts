import { fail, redirect } from '@sveltejs/kit';
import { encryptKycPqc, hashKycIdentifier, maskKycValue } from '$lib/server/security/pqcVault';
import { getServiceSupabase } from '$lib/server/supabaseAdmin';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, url }) => {
	const sb = getServiceSupabase();
	let merchant: { store_name: string; kyc_status: string; rejection_reason: string | null } | null = null;
	if (sb && locals.user) {
		const { data } = await sb
			.from('merchants')
			.select('store_name, kyc_status, rejection_reason')
			.eq('user_id', locals.user.id)
			.maybeSingle();
		merchant = data ?? null;
	}
	return {
		isLoggedIn: Boolean(locals.user),
		kycRequired: url.searchParams.get('kyc_required') === '1',
		merchant
	};
};

function parseKycForm(f: FormData) {
	return {
		storeName: String(f.get('store_name') ?? '').trim().slice(0, 80),
		taxId: String(f.get('tax_id') ?? '').replace(/\D/g, ''),
		bankCode: String(f.get('bank_code') ?? '').trim().toUpperCase().slice(0, 20),
		accountNo: String(f.get('account_no') ?? '').replace(/\D/g, ''),
		accountHolder: String(f.get('account_holder') ?? '').trim().slice(0, 80)
	};
}

function validateKyc(kyc: ReturnType<typeof parseKycForm>): string | null {
	if (!kyc.storeName || !kyc.bankCode || !kyc.accountNo || !kyc.accountHolder) {
		return 'Semua kolom data toko & rekening wajib diisi.';
	}
	if (kyc.taxId.length !== 16) return 'NIK / NPWP (16 digit) wajib diisi sesuai PMK 136/2023.';
	return null;
}

export const actions: Actions = {
	submitKyc: async ({ request, locals }) => {
		if (!locals.user) redirect(303, '/login?next=/affiliate');
		const sb = getServiceSupabase();
		if (!sb) return fail(503, { error: 'Database belum terhubung.' });

		const kyc = parseKycForm(await request.formData());
		const err = validateKyc(kyc);
		if (err) return fail(400, { error: err });

		const idCardHash = hashKycIdentifier(kyc.taxId);
		const encryptedAccount = encryptKycPqc(kyc.accountNo, locals.user.id);
		const maskedAccount = maskKycValue(kyc.accountNo);

		const { error } = await sb.from('merchants').upsert(
			{
				user_id: locals.user.id,
				store_name: kyc.storeName,
				kyc_status: 'pending_kyc',
				id_card_number_hash: idCardHash,
				bank_code: kyc.bankCode,
				bank_account_number: `${maskedAccount}|${encryptedAccount}`,
				bank_account_holder: kyc.accountHolder,
				updated_at: new Date().toISOString()
			},
			{ onConflict: 'user_id' }
		);
		if (error) return fail(400, { error: error.message });
		return { submitted: true };
	}
};
