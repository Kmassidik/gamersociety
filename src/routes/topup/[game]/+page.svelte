<script lang="ts">
	import { goto } from '$app/navigation';
	import LazyImage from '$lib/components/LazyImage.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
	let selectedId = $state('');
	let targetId = $state('');
	let targetZone = $state('');
	let paymentMethod = $state<'QRIS' | 'EWALLET' | 'VA'>('QRIS');
	let promoCode = $state('');
	let referralCode = $state('');
	let errorMsg = $state<string | null>(null);
	let busy = $state(false);

	let activeId = $derived(selectedId || data.products[0]?.id || '');
	let prod = $derived(data.products.find((p) => p.id === activeId));

	async function submit() {
		if (!prod) return;
		busy = true;
		errorMsg = null;
		try {
			const res = await fetch('/api/orders', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					productId: prod.id,
					targetId,
					targetZone: data.game.requiresZone ? targetZone : undefined,
					paymentMethod,
					promoCode: promoCode.trim() || undefined,
					referralCode: referralCode.trim() || undefined
				})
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
	<section class="lg:col-span-7 space-y-6">
		<div class="flex items-center gap-4">
			<LazyImage src={data.game.img} alt={data.game.name} eager class="w-16 h-16 shrink-0" />
			<div>
				<div class="text-xs font-semibold text-[#0194F3]">{data.game.publisher}</div>
				<h1 class="text-2xl font-bold text-slate-900">{data.game.name}</h1>
			</div>
		</div>

		<div class="grid grid-cols-2 gap-3">
			{#each data.products as p (p.id)}
				<button
					type="button"
					onclick={() => (selectedId = p.id)}
					class="p-4 rounded-xl border text-left cursor-pointer transition {activeId === p.id
						? 'border-[#0194F3] bg-[#ECF8FF]'
						: 'border-slate-200 bg-white hover:border-slate-300'}"
				>
					<div class="text-sm font-bold text-slate-900">{p.name}</div>
					<div class="text-sm font-mono font-bold text-[#FF5E1F] mt-1">Rp {(p.basePrice + p.markup).toLocaleString('id-ID')}</div>
				</button>
			{/each}
		</div>
	</section>

	<aside class="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-sm h-fit">
		<h2 class="text-sm font-bold">Checkout {data.game.name}</h2>
		{#if errorMsg}
			<div class="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">{errorMsg}</div>
		{/if}
		<div class="grid grid-cols-3 gap-2 text-xs">
			<input bind:value={targetId} placeholder="User ID (8-10 digit)" class="rounded-xl bg-slate-50 border border-slate-200 p-2.5 font-mono {data.game.requiresZone ? 'col-span-2' : 'col-span-3'}" />
			{#if data.game.requiresZone}
				<input bind:value={targetZone} placeholder="Zone" class="rounded-xl bg-slate-50 border border-slate-200 p-2.5 font-mono" />
			{/if}
		</div>
		<div class="grid grid-cols-3 gap-2 text-xs font-bold">
			{#each ['QRIS', 'EWALLET', 'VA'] as m}
				<button type="button" onclick={() => (paymentMethod = m as 'QRIS' | 'EWALLET' | 'VA')} class="py-2 rounded-xl border cursor-pointer {paymentMethod === m ? 'bg-[#ECF8FF] border-[#0194F3] text-[#0194F3]' : 'bg-slate-50 border-slate-200 text-slate-600'}">{m}</button>
			{/each}
		</div>
		<div class="grid grid-cols-2 gap-2 text-xs">
			<input bind:value={promoCode} placeholder="Promo (HEMATDIGITAL)" class="rounded-xl bg-slate-50 border border-slate-200 p-2.5 uppercase font-mono" />
			<input bind:value={referralCode} placeholder="Referral (DINDA10)" class="rounded-xl bg-slate-50 border border-slate-200 p-2.5 uppercase font-mono" />
		</div>
		<button type="button" disabled={busy || !targetId.trim()} onclick={submit} class="w-full py-3 rounded-xl bg-[#0194F3] hover:bg-[#007CE8] text-white font-bold text-xs cursor-pointer">
			{busy ? 'Memproses...' : 'Bayar via Xendit'}
		</button>
	</aside>
</main>
