<script lang="ts">
	import { browser } from '$app/environment';

	const DRAFT_KEY = 'gs_meta_draft_v1';
	let title = $state('');
	let game = $state('Mobile Legends');
	let patch = $state('1.9.32');
	let role = $state('Jungler');
	let mode = $state('Ranked');
	let rankRange = $state('Mythic+');
	let savedNote = $state('');

	if (browser) {
		try {
			const raw = localStorage.getItem(DRAFT_KEY);
			if (raw) {
				const d = JSON.parse(raw);
				title = d.title ?? '';
				game = d.game ?? 'Mobile Legends';
				patch = d.patch ?? '1.9.32';
				role = d.role ?? 'Jungler';
				mode = d.mode ?? 'Ranked';
				rankRange = d.rankRange ?? 'Mythic+';
			}
		} catch {
			// ignore invalid draft
		}
	}

	function saveDraft() {
		if (!browser) return;
		localStorage.setItem(DRAFT_KEY, JSON.stringify({ title, game, patch, role, mode, rankRange }));
		savedNote = 'Draft tersimpan otomatis';
	}

	function clearDraft() {
		if (browser) localStorage.removeItem(DRAFT_KEY);
	}
</script>

<main class="max-w-2xl mx-auto px-6 py-10">
	<form method="POST" action="?/submit" onsubmit={clearDraft} oninput={saveDraft} class="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 text-xs shadow-sm">
		<div class="flex items-center justify-between">
			<h1 class="text-xl font-bold text-slate-900">Buat Kontribusi Meta Build (6 Slot)</h1>
			{#if savedNote}<span class="text-[11px] text-emerald-600 font-semibold">{savedNote}</span>{/if}
		</div>
		<p class="text-slate-500">Kontribusi masuk antrean review di <a href="/admin" class="text-[#0194F3] underline">/admin</a> sebelum tayang.</p>
		<input name="title" bind:value={title} required placeholder="Judul Build (mis. Fanny Sustain Patch 1.9)" class="w-full rounded-xl bg-slate-50 border border-slate-200 p-2.5" />
		<div class="grid grid-cols-3 gap-2">
			<select name="game" bind:value={game} class="rounded-xl bg-slate-50 border border-slate-200 p-2.5"><option>Mobile Legends</option><option>Valorant</option><option>Free Fire</option></select>
			<input name="patch" bind:value={patch} placeholder="Patch" class="rounded-xl bg-slate-50 border border-slate-200 p-2.5" />
			<input name="role" bind:value={role} placeholder="Role" class="rounded-xl bg-slate-50 border border-slate-200 p-2.5" />
		</div>
		<div class="grid grid-cols-2 gap-2">
			<select name="mode" bind:value={mode} class="rounded-xl bg-slate-50 border border-slate-200 p-2.5">
				<option>Ranked</option>
				<option>Classic</option>
				<option>Tournament</option>
			</select>
			<input name="rankRange" bind:value={rankRange} placeholder="Rank Range (mis. Mythic+)" class="rounded-xl bg-slate-50 border border-slate-200 p-2.5" />
		</div>
		<div class="grid grid-cols-2 sm:grid-cols-3 gap-2">
			{#each [1, 2, 3, 4, 5, 6] as i}
				<input name="slot{i}" required placeholder="Slot Equipment {i}" class="rounded-xl bg-slate-50 border border-slate-200 p-2.5" />
			{/each}
		</div>
		<div class="grid grid-cols-2 gap-2">
			<input name="spell" placeholder="Spell (mis. Retribution)" class="rounded-xl bg-slate-50 border border-slate-200 p-2.5" />
			<input name="emblem" placeholder="Emblem" class="rounded-xl bg-slate-50 border border-slate-200 p-2.5" />
		</div>
		<button type="submit" class="w-full py-3 rounded-xl bg-[#0194F3] text-white font-bold cursor-pointer">Kirim untuk Review</button>
	</form>
</main>
