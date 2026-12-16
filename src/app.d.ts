import type { Session, SupabaseClient, User } from '@supabase/supabase-js';

export type UserRole = 'gamer' | 'creator' | 'ops' | 'admin';
export type MerchantKycStatus = 'unregistered' | 'pending_kyc' | 'approved' | 'rejected';

declare global {
	namespace App {
		interface Locals {
			supabase: SupabaseClient | null;
			session: Session | null;
			user: User | null;
			profile: { role: UserRole; banned: boolean; handle: string } | null;
			merchantStatus: MerchantKycStatus;
		}
	}
}

export {};
