<script lang="ts">
	import Pagination from '$lib/components/Pagination.svelte';
	import type { PageData } from './$types';
	let { data }: { data: PageData } = $props();
	let currentPage = $state(1);
	const pageSize = 6;
</script>

<main class="max-w-5xl mx-auto px-6 py-10 space-y-6">
	<div class="flex flex-wrap items-center justify-between gap-3">
		<div>
			<h1 class="text-2xl font-bold text-slate-900">Meta &amp; Build Komunitas</h1>
			<p class="text-xs text-slate-500">Patch terbaru, win rate, dan 6-slot equipment terverifikasi.</p>
		</div>
		<div class="flex gap-2 text-xs">
			<a href="/meta/leaderboard" class="px-4 py-2 rounded-xl border border-slate-200 font-semibold">Leaderboard</a>
			<a href="/meta/new" class="px-4 py-2 rounded-xl bg-[#0194F3] text-white font-bold">+ Buat Meta</a>
		</div>
	</div>

	<form method="GET" class="flex flex-wrap items-center gap-2 text-xs bg-slate-50 border border-slate-200 rounded-2xl p-3">
		<select name="game" value={data.game} class="rounded-xl bg-white border border-slate-200 px-3 py-1.5 font-semibold">
			<option value="Semua">Semua Game</option>
			<option value="Mobile Legends">Mobile Legends</option>
			<option value="Valorant">Valorant</option>
			<option value="Free Fire">Free Fire</option>
		</select>
		<select name="role" value={data.role} class="rounded-xl bg-white border border-slate-200 px-3 py-1.5 font-semibold">
			{#each data.roles as r}
				<option value={r}>{r === 'Semua' ? 'Semua Role' : r}</option>
			{/each}
		</select>
		<select name="patch" value={data.patch} class="rounded-xl bg-white border border-slate-200 px-3 py-1.5 font-semibold">
			{#each data.patches as p}
				<option value={p}>{p === 'Semua' ? 'Semua Patch' : `Patch ${p}`}</option>
			{/each}
		</select>
		<button type="submit" class="px-4 py-1.5 rounded-xl bg-[#0194F3] text-white font-bold cursor-pointer">Filter</button>
	</form>

	<div class="grid grid-cols-1 md:grid-cols-2 gap-5">
		{#each data.builds.slice((currentPage - 1) * pageSize, currentPage * pageSize) as m (m.id)}
			<div class="bg-white border border-slate-200 rounded-2xl p-5 space-y-3 shadow-xs">
				<div class="flex items-center justify-between text-xs">
					<span class="font-bold text-[#0194F3]">{m.game} · Patch {m.patch} · {m.role}</span>
					<span class="px-2 py-0.5 rounded bg-[#FF5E1F] text-white font-extrabold">Tier {m.tier}</span>
				</div>
				<h2 class="text-base font-bold text-slate-900">{m.title}</h2>
				<div class="text-xs text-slate-500">Win Rate <strong class="text-emerald-600">{m.winRatePct}%</strong> · {m.sampleMatches.toLocaleString('id-ID')} match · {m.rankRange}</div>
				<div class="grid grid-cols-3 gap-1.5 text-[11px]">
					{#each m.equipment as item}
						<span class="px-2 py-1 rounded bg-slate-50 border border-slate-200 text-slate-700 truncate">{item}</span>
					{/each}
				</div>
				<div class="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
					<a href="/u/{m.author}" class="text-slate-500 hover:underline">@{m.author}</a>
					<form method="POST" action="?/upvote">
						<input type="hidden" name="id" value={m.id} />
						<button type="submit" class="px-3 py-1 rounded-lg bg-[#ECF8FF] text-[#0194F3] font-bold cursor-pointer">▲ {m.votes}</button>
					</form>
				</div>
			</div>
		{:else}
			<div class="md:col-span-2 bg-white border border-slate-200 rounded-2xl p-8 text-center text-xs text-slate-500">
				Belum ada Meta &amp; Build yang dipublikasikan.
			</div>
		{/each}
	</div>
	<Pagination totalItems={data.builds.length} {pageSize} bind:currentPage />
</main>
