<script lang="ts">
	import type { PageData } from './$types';
	let { data }: { data: PageData } = $props();
</script>

<main class="max-w-5xl mx-auto px-6 py-10 space-y-8">
	<form method="GET" class="flex gap-2">
		<input name="q" value={data.q} placeholder="Cari game, produk PPOB, thread Hall, atau Meta build..." class="flex-1 rounded-xl bg-slate-50 border border-slate-200 px-4 py-3 text-xs outline-none focus:bg-white focus:border-[#0194F3]" />
		<button type="submit" class="px-6 py-3 rounded-xl bg-[#0194F3] text-white text-xs font-bold cursor-pointer">Cari</button>
	</form>

	<div class="grid grid-cols-1 md:grid-cols-2 gap-6">
		<section class="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
			<h2 class="text-sm font-bold">Produk &amp; Top Up ({data.products.length})</h2>
			{#each data.products as p}
				<a href={p.gameSlug ? `/topup/${p.gameSlug}` : '/ppob'} class="block p-3 rounded-xl bg-slate-50 hover:bg-[#ECF8FF] text-xs">
					<div class="font-bold text-slate-900">{p.gameName ? `${p.gameName} — ${p.name}` : p.name}</div>
					<div class="font-mono text-[#FF5E1F] mt-0.5">Rp {(p.basePrice + p.markup).toLocaleString('id-ID')}</div>
				</a>
			{/each}
		</section>

		<section class="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
			<h2 class="text-sm font-bold">Hall &amp; Meta ({data.threads.length + data.metas.length})</h2>
			{#each data.threads as t}
				<a href="/hall/{t.id}" class="block p-3 rounded-xl bg-slate-50 hover:bg-[#ECF8FF] text-xs">
					<span class="text-[10px] font-bold text-[#0194F3]">HALL · {t.game}</span>
					<div class="font-bold text-slate-900 mt-0.5">{t.title}</div>
				</a>
			{/each}
			{#each data.metas as m}
				<a href="/meta" class="block p-3 rounded-xl bg-slate-50 hover:bg-[#ECF8FF] text-xs">
					<span class="text-[10px] font-bold text-[#FF5E1F]">META {m.tier} · {m.game}</span>
					<div class="font-bold text-slate-900 mt-0.5">{m.title}</div>
				</a>
			{/each}
		</section>
	</div>
</main>
