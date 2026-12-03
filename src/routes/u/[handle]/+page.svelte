<script lang="ts">
	import type { PageData } from './$types';
	let { data }: { data: PageData } = $props();
</script>

<main class="max-w-4xl mx-auto px-6 py-10 space-y-6">
	<div class="bg-white border border-slate-200 rounded-2xl p-6 flex items-center gap-4">
		<div class="w-14 h-14 rounded-full bg-[#0194F3] text-white font-bold text-xl flex items-center justify-center uppercase">
			{data.handle.slice(0, 1)}
		</div>
		<div>
			<h1 class="text-xl font-bold text-slate-900">@{data.handle}</h1>
			<div class="text-xs text-slate-500">{data.builds.length} Meta Builds · {data.threads.length} Hall Threads</div>
		</div>
	</div>
	<div class="grid grid-cols-1 md:grid-cols-2 gap-5">
		<div class="bg-white border border-slate-200 rounded-2xl p-5 space-y-2.5 text-xs">
			<h2 class="font-bold text-sm">Meta Builds</h2>
			{#each data.builds as b}
				<div class="p-3 rounded-xl bg-slate-50 font-semibold">{b.title} ({b.game})</div>
			{/each}
		</div>
		<div class="bg-white border border-slate-200 rounded-2xl p-5 space-y-2.5 text-xs">
			<h2 class="font-bold text-sm">Hall Threads</h2>
			{#each data.threads as t}
				<a href="/hall/{t.id}" class="block p-3 rounded-xl bg-slate-50 font-semibold hover:bg-[#ECF8FF]">{t.title}</a>
			{/each}
		</div>
	</div>
</main>
