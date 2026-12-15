<script lang="ts">
	import { goto } from '$app/navigation';
	import LazyImage from '$lib/components/LazyImage.svelte';
	import Pagination from '$lib/components/Pagination.svelte';
	import { readStorage, writeStorage } from '$lib/utils/storage';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
	let category = $state(readStorage('gs_ppob_category', 'Semua'));
	let currentPage = $state(1);
	const pageSize = 8;
	let selectedId = $state('');
	let targetId = $state('');
	let paymentMethod = $state<'QRIS' | 'EWALLET' | 'VA'>(
		readStorage<{ paymentMethod: 'QRIS' | 'EWALLET' | 'VA' }>('gs_checkout_prefs', { paymentMethod: 'QRIS' }).paymentMethod
	);

	$effect(() => {
		writeStorage('gs_ppob_category', category);
	});
	let promoCode = $state('');
	let errorMsg = $state<string | null>(null);
	let busy = $state(false);

	let filteredProducts = $derived(
		data.products.filter((p) => category === 'Semua' || p.category === category)
	);
	let activeId = $derived(selectedId || filteredProducts[0]?.id || data.products[0]?.id || '');
	let operator = $derived.by(() => {
		const c = targetId.replace(/\D/g, '').replace(/^62/, '0').slice(0, 4);
		if (['0811', '0812', '0813', '0821', '0822', '0852', '0853'].includes(c)) return 'Telkomsel';
		if (['0817', '0818', '0819', '0877', '0878'].includes(c)) return 'XL Axiata';
		if (['0814', '0815', '0816', '0856', '0857', '0858'].includes(c)) return 'Indosat Ooredoo';
		if (['0895', '0896', '0897', '0898', '0899'].includes(c)) return 'Tri (3)';
		return null;
	});

	async function submit() {
		busy = true;
		errorMsg = null;
		try {
			const res = await fetch('/api/orders', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ productId: activeId, targetId, paymentMethod, promoCode: promoCode.trim() || undefined })
			});
			const json = await res.json();
			if (!res.ok) throw new Error(json.error || 'Gagal');
			await goto(`/orders/${json.order.id}`);
		} catch (e) {
			errorMsg = e instanceof Error ? e.message : 'Error';
		} finally {
			busy = false;
		}
	}
</script>

<main class="max-w-5xl mx-auto px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
	<section class="lg:col-span-7 space-y-4">
		<h1 class="text-2xl font-bold text-slate-900">Produk Digital &amp; PPOB</h1>
		<p class="text-xs text-slate-500">E-Wallet, Pulsa &amp; Data, dan Token Listrik PLN 24/7.</p>
		<div class="flex flex-wrap gap-1.5 text-xs">
			{#each ['Semua', 'Token & Tagihan', 'E-Wallet', 'Pulsa & Data'] as cat}
				<button
					type="button"
					onclick={() => {
						category = cat;
						currentPage = 1;
					}}
					class="px-3 py-1.5 rounded-full font-semibold border cursor-pointer {category === cat
						? 'bg-[#0194F3] border-[#0194F3] text-white'
						: 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'}"
				>
					{cat}
				</button>
			{/each}
		</div>
		<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
			{#each filteredProducts.slice((currentPage - 1) * pageSize, currentPage * pageSize) as p (p.id)}
				<button type="button" onclick={() => (selectedId = p.id)} class="p-3.5 rounded-xl border text-left cursor-pointer flex items-center gap-3 {activeId === p.id ? 'border-[#0194F3] bg-[#ECF8FF]' : 'border-slate-200 bg-white hover:border-slate-300'}">
					<LazyImage src={p.img} alt={p.name} class="w-12 h-12 shrink-0" />
					<div class="min-w-0">
						<div class="text-[11px] font-bold text-[#0194F3]">{p.category}</div>
						<div class="text-sm font-bold text-slate-900 truncate">{p.name}</div>
						<div class="text-sm font-mono font-bold text-[#FF5E1F] mt-0.5">Rp {(p.basePrice + p.markup).toLocaleString('id-ID')}</div>
					</div>
				</button>
			{/each}
		</div>
		<Pagination totalItems={filteredProducts.length} {pageSize} bind:currentPage />
	</section>

	<aside class="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-sm h-fit">
		<h2 class="text-sm font-bold">Checkout PPOB (Xendit)</h2>
		{#if errorMsg}
			<div class="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">{errorMsg}</div>
		{/if}
		<div class="space-y-1 text-xs">
			<div class="flex justify-between">
				<span class="font-semibold text-slate-700">Nomor HP / ID Meter PLN</span>
				{#if operator}
					<span class="font-bold text-[#0194F3]">{operator}</span>
				{/if}
			</div>
			<input bind:value={targetId} placeholder="081234567890" class="w-full rounded-xl bg-slate-50 border border-slate-200 p-2.5 font-mono" />
		</div>
		<div class="grid grid-cols-3 gap-2 text-xs font-bold">
			{#each ['QRIS', 'EWALLET', 'VA'] as m}
				<button type="button" onclick={() => (paymentMethod = m as 'QRIS' | 'EWALLET' | 'VA')} class="py-2 rounded-xl border cursor-pointer {paymentMethod === m ? 'bg-[#ECF8FF] border-[#0194F3] text-[#0194F3]' : 'bg-slate-50 border-slate-200 text-slate-600'}">{m}</button>
			{/each}
		</div>
		<input bind:value={promoCode} placeholder="Kode promo (HEMATDIGITAL)" class="w-full rounded-xl bg-slate-50 border border-slate-200 p-2.5 text-xs uppercase font-mono" />
		<button type="button" disabled={busy || !targetId.trim()} onclick={submit} class="w-full py-3 rounded-xl bg-[#0194F3] hover:bg-[#007CE8] text-white font-bold text-xs cursor-pointer">
			{busy ? 'Memproses...' : 'Bayar via Xendit'}
		</button>
	</aside>
</main>
