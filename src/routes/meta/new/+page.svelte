<main class="max-w-2xl mx-auto px-6 py-10">
	<form method="POST" action="?/submit" class="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 text-xs shadow-sm">
		<h1 class="text-xl font-bold text-slate-900">Buat Kontribusi Meta Build (6 Slot)</h1>
		<p class="text-slate-500">Kontribusi masuk antrean review di <a href="/admin" class="text-[#0194F3] underline">/admin</a> sebelum tayang.</p>
		<input name="title" required placeholder="Judul Build (mis. Fanny Sustain Patch 1.9)" class="w-full rounded-xl bg-slate-50 border border-slate-200 p-2.5" />
		<div class="grid grid-cols-3 gap-2">
			<select name="game" class="rounded-xl bg-slate-50 border border-slate-200 p-2.5"><option>Mobile Legends</option><option>Valorant</option></select>
			<input name="patch" value="1.9.32" placeholder="Patch" class="rounded-xl bg-slate-50 border border-slate-200 p-2.5" />
			<input name="role" value="Jungler" placeholder="Role" class="rounded-xl bg-slate-50 border border-slate-200 p-2.5" />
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
