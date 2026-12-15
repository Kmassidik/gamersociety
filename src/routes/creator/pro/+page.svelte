<script lang="ts">
	import type { ActionData, PageData } from './$types';
	let { data, form }: { data: PageData; form: ActionData } = $props();
</script>

<main class="max-w-4xl mx-auto px-6 py-10 space-y-8">
	<section class="rounded-2xl bg-gradient-to-r from-[#007CE8] to-[#0194F3] p-7 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
		<div class="flex items-center gap-4">
			<img src="/assets/icons/creator-pro-star.webp" alt="Kreator Pro" loading="lazy" decoding="async" class="w-14 h-14 object-contain shrink-0" />
			<div class="space-y-1">
				<span class="px-2.5 py-0.5 rounded-full bg-white text-[#0194F3] text-xs font-bold">
					{data.affiliate.isPro ? 'KREATOR PRO AKTIF' : 'PAKET KREATOR PRO'}
				</span>
				<h1 class="text-2xl font-bold mt-1">Kreator Pro &amp; Video Hub — Rp 98.000/bln</h1>
				<p class="text-xs text-blue-100">Badge Pro, prioritas review Meta, grace period 3 hari, dan embed Video Hub YouTube/TikTok.</p>
			</div>
		</div>
		<form method="POST" action="?/togglePro">
			<button type="submit" class="px-5 py-2.5 rounded-xl bg-white text-[#0194F3] text-xs font-bold cursor-pointer">
				{data.affiliate.isPro ? 'Nonaktifkan Pro (Mock)' : 'Aktifkan Pro (Mock)'}
			</button>
		</form>
	</section>

	<section class="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
		<h2 class="text-base font-bold">Video Hub (YouTube &amp; TikTok)</h2>
		{#if form?.error}
			<div class="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">{form.error}</div>
		{/if}
		<form method="POST" action="?/addVideo" class="grid grid-cols-1 sm:grid-cols-12 gap-2 text-xs">
			<input name="title" required placeholder="Judul video..." class="sm:col-span-4 rounded-xl bg-slate-50 border border-slate-200 p-2.5" />
			<input name="url" required placeholder="https://www.youtube.com/watch?v=..." class="sm:col-span-6 rounded-xl bg-slate-50 border border-slate-200 p-2.5 font-mono" />
			<button type="submit" class="sm:col-span-2 py-2.5 rounded-xl bg-[#0194F3] text-white font-bold cursor-pointer">+ Tambah</button>
		</form>

		<div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
			{#each data.videos as v}
				<a href={v.url} target="_blank" rel="noreferrer" class="p-4 rounded-xl bg-slate-50 border border-slate-200 hover:border-[#0194F3] text-xs space-y-1">
					<div class="uppercase font-bold text-[#0194F3] text-[10px]">{v.provider}</div>
					<div class="font-bold text-slate-900">{v.title}</div>
					<div class="text-slate-500 font-mono truncate">{v.url}</div>
				</a>
			{/each}
		</div>
	</section>
</main>
