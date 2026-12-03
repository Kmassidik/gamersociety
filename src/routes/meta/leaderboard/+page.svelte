<script lang="ts">
	import type { PageData } from './$types';
	let { data }: { data: PageData } = $props();
</script>

<main class="max-w-3xl mx-auto px-6 py-10 space-y-6">
	<h1 class="text-2xl font-bold text-slate-900">Leaderboard Kontributor Meta</h1>
	<div class="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100">
		{#each data.rows as r, idx}
			<div class="px-5 py-4 flex items-center justify-between text-xs">
				<div class="flex items-center gap-3">
					<span class="w-7 h-7 rounded-full bg-[#ECF8FF] text-[#0194F3] font-extrabold flex items-center justify-center">#{idx + 1}</span>
					<div>
						<a href="/u/{r.handle}" class="font-bold text-slate-900 hover:text-[#0194F3]">@{r.handle}</a>
						<div class="text-slate-500">{r.published} meta published · {r.upvotes} upvotes</div>
					</div>
				</div>
				<span class="font-mono text-sm font-extrabold text-[#FF5E1F]">{r.score} pts</span>
			</div>
		{/each}
	</div>
</main>
