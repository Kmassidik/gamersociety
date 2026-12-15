<script lang="ts">
	import { goto } from '$app/navigation';
	import Tooltip from '$lib/components/Tooltip.svelte';
	import type { Product } from '$lib/server/jsonDb';
	import { readStorage, writeStorage } from '$lib/utils/storage';

	interface CheckoutPrefs {
		paymentMethod: 'QRIS' | 'EWALLET' | 'VA';
		targetId: string;
		targetZone: string;
	}

	let {
		product,
		initialPromo = '',
		onClose
	}: {
		product: Product | null;
		initialPromo?: string;
		onClose: () => void;
	} = $props();

	const saved = readStorage<CheckoutPrefs>('gs_checkout_prefs', {
		paymentMethod: 'QRIS',
		targetId: '',
		targetZone: ''
	});

	let targetId = $state(saved.targetId);
	let targetZone = $state(saved.targetZone);
	let paymentMethod = $state<'QRIS' | 'EWALLET' | 'VA'>(saved.paymentMethod);
	let promoCode = $state('');
	let referralCode = $state('');
	let submitting = $state(false);
	let errorMsg = $state<string | null>(null);

	$effect(() => {
		if (product) {
			promoCode = initialPromo;
			errorMsg = null;
		}
	});

	$effect(() => {
		writeStorage<CheckoutPrefs>('gs_checkout_prefs', { paymentMethod, targetId, targetZone });
	});

	const subtotal = $derived(product ? product.basePrice + product.markup : 0);
	const discount = $derived(
		promoCode.trim().toUpperCase() === 'HEMATDIGITAL' && subtotal >= 20000
			? Math.min(Math.round(subtotal * 0.15), 25000)
			: 0
	);
	const afterDisc = $derived(Math.max(0, subtotal - discount));
	const fee = $derived(
		paymentMethod === 'QRIS'
			? Math.round(afterDisc * 0.007)
			: paymentMethod === 'EWALLET'
				? Math.round(afterDisc * 0.015)
				: 4000
	);
	const total = $derived(afterDisc + fee);

	const payMethods = [
		{ id: 'QRIS' as const, label: 'QRIS 0.7%', tip: 'Fee 0,7% · Scan semua bank & e-wallet' },
		{ id: 'EWALLET' as const, label: 'E-Wallet', tip: 'Fee 1,5% · OVO, DANA, ShopeePay, LinkAja' },
		{ id: 'VA' as const, label: 'VA 4rb', tip: 'Fee tetap Rp 4.000 · BCA, Mandiri, BRI, BNI' }
	];

	async function submitOrder() {
		if (!product) return;
		submitting = true;
		errorMsg = null;
		try {
			const res = await fetch('/api/orders', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					productId: product.id,
					targetId,
					targetZone: product.requiresZone ? targetZone : undefined,
					paymentMethod,
					promoCode: promoCode.trim() || undefined,
					referralCode: referralCode.trim() || undefined,
					idempotencyKey: `ui_${product.id}_${Date.now()}`
				})
			});
			const json = await res.json();
			if (!res.ok) throw new Error(json.error || 'Gagal membuat order');
			await goto(`/orders/${json.order.id}`);
		} catch (e) {
			errorMsg = e instanceof Error ? e.message : 'Terjadi kesalahan';
		} finally {
			submitting = false;
		}
	}
</script>

<svelte:window onkeydown={(e) => e.key === 'Escape' && product && onClose()} />

{#if product}
	<div role="dialog" aria-modal="true" class="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
		<div class="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-200">
			<div class="flex items-start justify-between pb-3 border-b border-slate-100">
				<div>
					<div class="text-xs font-bold text-[#0194F3] uppercase">Checkout Xendit</div>
					<h3 class="font-bold text-base text-slate-900 mt-0.5">
						{product.gameName ? `${product.gameName} — ${product.name}` : product.name}
					</h3>
				</div>
				<button type="button" onclick={onClose} aria-label="Tutup" class="w-8 h-8 rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 cursor-pointer">✕</button>
			</div>

			{#if errorMsg}
				<div class="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">{errorMsg}</div>
			{/if}

			<div class="grid grid-cols-3 gap-2.5 text-xs">
				<label class="space-y-1 {product.requiresZone ? 'col-span-2' : 'col-span-3'}">
					<span class="font-semibold text-slate-700">{product.kind === 'ppob' ? 'Nomor HP / ID Meter' : 'User ID Pemain'}</span>
					<input bind:value={targetId} placeholder={product.kind === 'ppob' ? '081234567890' : '123456789'} class="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2.5 font-mono outline-none focus:bg-white focus:border-[#0194F3]" />
				</label>
				{#if product.requiresZone}
					<label class="space-y-1">
						<span class="font-semibold text-slate-700 inline-flex items-center gap-1">
							Zone
							<Tooltip text="4–5 digit di dalam kurung sebelah User ID di profil MLBB">
								<span class="w-3.5 h-3.5 rounded-full bg-slate-200 text-slate-600 text-[9px] inline-flex items-center justify-center font-bold cursor-help">?</span>
							</Tooltip>
						</span>
						<input bind:value={targetZone} placeholder="2024" class="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2.5 font-mono outline-none focus:bg-white focus:border-[#0194F3]" />
					</label>
				{/if}
			</div>

			<div class="grid grid-cols-3 gap-2 text-xs font-bold">
				{#each payMethods as m}
					<Tooltip text={m.tip}>
						<button
							type="button"
							onclick={() => (paymentMethod = m.id)}
							class="w-full py-2.5 rounded-xl border cursor-pointer {paymentMethod === m.id
								? 'bg-[#ECF8FF] border-[#0194F3] text-[#0194F3]'
								: 'bg-slate-50 border-slate-200 text-slate-600'}"
						>
							{m.label}
						</button>
					</Tooltip>
				{/each}
			</div>

			<div class="grid grid-cols-2 gap-2 text-xs">
				<input bind:value={promoCode} placeholder="Promo: HEMATDIGITAL" class="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 uppercase font-mono outline-none focus:border-[#0194F3]" />
				<input bind:value={referralCode} placeholder="Referral: DINDA10" class="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 uppercase font-mono outline-none focus:border-[#0194F3]" />
			</div>

			<div class="bg-slate-50 rounded-xl p-4 text-xs space-y-1.5 border border-slate-200">
				<div class="flex justify-between text-slate-600"><span>Harga Produk</span><span class="font-mono font-semibold text-slate-900">Rp {subtotal.toLocaleString('id-ID')}</span></div>
				{#if discount > 0}
					<div class="flex justify-between text-emerald-600 font-semibold"><span>Diskon HEMATDIGITAL</span><span class="font-mono">-Rp {discount.toLocaleString('id-ID')}</span></div>
				{/if}
				<div class="flex justify-between text-slate-600"><span>Biaya Xendit</span><span class="font-mono font-semibold text-slate-900">Rp {fee.toLocaleString('id-ID')}</span></div>
				<div class="flex justify-between font-bold text-sm pt-2 border-t border-slate-200"><span>Total Bayar</span><span class="font-mono text-[#FF5E1F]">Rp {total.toLocaleString('id-ID')}</span></div>
			</div>

			<button type="button" disabled={submitting || !targetId.trim()} onclick={submitOrder} class="w-full py-3 rounded-xl bg-[#0194F3] hover:bg-[#007CE8] disabled:opacity-40 text-white font-bold text-xs cursor-pointer">
				{submitting ? 'Membuat Invoice Xendit...' : 'Bayar via Xendit'}
			</button>
		</div>
	</div>
{/if}
