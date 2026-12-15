<script lang="ts">
	import { goto } from '$app/navigation';
	import Pagination from '$lib/components/Pagination.svelte';
	import ProductCard from '$lib/components/ProductCard.svelte';
	import type { PageData } from './$types';
	let { data }: { data: PageData } = $props();
	let currentPage = $state(1);
	const pageSize = 8;

	function goProduct(id: string) {
		const p = data.products.find((x) => x.id === id);
		goto(p?.gameSlug ? `/topup/${p.gameSlug}` : '/ppob');
	}
</script>

<main class="max-w-6xl mx-auto px-6 py-8 space-y-8">
	<form method="GET" class="flex gap-2">
		<input name="q" value={data.q} placeholder="Cari game, produk PPOB, thread Hall, atau Meta build..." class="flex-1 rounded-full bg-slate-50 border border-slate-200 px-5 py-3 text-xs outline-none focus:bg-white focus:border-[#0184F3]" />
		<button type="submit" class="px-6 py-3 rounded-full bg-[#0184F3] hover:bg-[#0066E5] text-white text-xs font-bold cursor-pointer">Cari</button>
	</form>

	<section class="space-y-4">
		<h2 class="text-base font-extrabold text-slate-900">Produk &amp; Top Up ({data.products.length})</h2>
		{#if data.products.length === 0}
			<div class="rounded-xl border border-dashed border-slate-200 bg-slate-50 py-10 text-center text-xs text-slate-500">
				Tidak ada produk yang cocok dengan pencarian "{data.q}".
			</div>
		{:else}
			<div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
				{#each data.products.slice((currentPage - 1) * pageSize, currentPage * pageSize) as p (p.id)}
					<ProductCard product={p} onSelect={goProduct} />
				{/each}
			</div>
			<Pagination totalItems={data.products.length} {pageSize} bind:currentPage />
		{/if}
	</section>

	<section class="space-y-3">
		<h2 class="text-base font-extrabold text-slate-900">Hall &amp; Meta ({data.threads.length + data.metas.length})</h2>
		{#if data.threads.length + data.metas.length === 0}
			<div class="rounded-xl border border-dashed border-slate-200 bg-slate-50 py-8 text-center text-xs text-slate-500">
				Belum ada thread Hall atau Meta build yang cocok.
			</div>
		{:else}
			<div class="grid grid-cols-1 md:grid-cols-2 gap-3">
				{#each data.threads as t}
					<a href="/hall/{t.id}" class="block p-4 rounded-xl bg-slate-50 hover:bg-[#ECF8FF] transition text-xs">
						<span class="text-[10px] font-bold text-[#0184F3]">HALL · {t.game}</span>
						<div class="font-bold text-slate-900 mt-0.5">{t.title}</div>
					</a>
				{/each}
				{#each data.metas as m}
					<a href="/meta" class="block p-4 rounded-xl bg-slate-50 hover:bg-[#ECF8FF] transition text-xs">
						<span class="text-[10px] font-bold text-[#FF5E1F]">META {m.tier} · {m.game}</span>
						<div class="font-bold text-slate-900 mt-0.5">{m.title}</div>
					</a>
				{/each}
			</div>
		{/if}
	</section>
</main>
