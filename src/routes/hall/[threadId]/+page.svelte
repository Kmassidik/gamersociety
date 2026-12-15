<script lang="ts">
	import LazyImage from '$lib/components/LazyImage.svelte';
	import type { PageData } from './$types';
	let { data }: { data: PageData } = $props();
</script>

<main class="max-w-3xl mx-auto px-6 py-10 space-y-6">
	<a href="/hall" class="text-xs font-semibold text-[#0194F3] hover:underline">← Kembali ke Hall</a>
	<article class="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
		<div class="text-xs font-bold text-[#0194F3]">{data.thread.game} · @{data.thread.author}</div>
		<h1 class="text-xl font-bold text-slate-900">{data.thread.title}</h1>
		<p class="text-sm text-slate-700 leading-relaxed">{data.thread.body}</p>
		{#if data.thread.mediaUrl}
			<LazyImage src={data.thread.mediaUrl} alt={data.thread.title} class="max-h-96" />
		{/if}
		<div class="flex items-center gap-2 pt-3 border-t border-slate-100 text-xs">
			<form method="POST" action="?/vote" class="inline">
				<input type="hidden" name="delta" value="1" />
				<button type="submit" class="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-blue-50 font-semibold cursor-pointer">▲ {data.thread.votes}</button>
			</form>
			<form method="POST" action="?/vote" class="inline">
				<input type="hidden" name="delta" value="-1" />
				<button type="submit" class="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-red-50 cursor-pointer">▼</button>
			</form>
			<form method="POST" action="?/report" class="ml-auto">
				<button type="submit" class="text-[11px] text-slate-400 hover:text-red-600 cursor-pointer">Laporkan</button>
			</form>
		</div>
	</article>

	<section class="space-y-3">
		<h2 class="text-sm font-bold">Komentar ({data.thread.comments.length})</h2>
		{#each data.thread.comments as c}
			<div class="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs space-y-1">
				<div class="font-bold text-slate-900">@{c.author}</div>
				<p class="text-slate-700">{c.body}</p>
			</div>
		{/each}
		<form method="POST" action="?/comment" class="flex gap-2 text-xs">
			<input name="body" required placeholder="Tulis balasan..." class="flex-1 rounded-xl bg-white border border-slate-200 px-3 py-2.5" />
			<button type="submit" class="px-5 py-2.5 rounded-xl bg-[#0194F3] text-white font-bold cursor-pointer">Balas</button>
		</form>
	</section>
</main>
