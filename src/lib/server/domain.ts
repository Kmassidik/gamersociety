/**
 * Public domain facade (barrel) re-exporting SOLID services & security modules.
 * Individual domain responsibilities live in `./services/*.service.ts` and `./security/rateLimit.ts`.
 */
export { checkRateLimit } from './security/rateLimit';
export { validatePromoDiscount, validateOrderTarget } from './services/pricing.service';
export {
	getAvailableBalance,
	creditCommissionForOrder,
	reverseCommissionForOrder,
	recordReferralClick,
	registerAffiliate
} from './services/affiliate.service';
export {
	createOrder,
	applyXenditWebhook,
	fulfillOrder,
	refundOrder,
	type CreateOrderInput
} from './services/orders.service';
export { requestWithdrawal, type WithdrawResult } from './services/payout.service';
export { addProvider, getPublicProviders } from './services/provider.service';
export { computeLeaderboard, addCreatorVideo, addHallThread, addMetaBuild } from './services/community.service';
