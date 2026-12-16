<script lang="ts">
	import LazyImage from '$lib/components/LazyImage.svelte';
	import Pagination from '$lib/components/Pagination.svelte';
	import type { PageData } from './$types';
	let { data }: { data: PageData } = $props();
	let currentPage = $state(1);
	const pageSize = 6;
</script>

<main class="max-w-5xl mx-auto px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
	<section class="lg:col-span-8 space-y-5">
		<div class="flex flex-wrap items-center justify-between gap-3">
			<h1 class="text-2xl font-bold text-slate-900">Hall Komunitas</h1>
			<div class="flex gap-1.5 text-xs">
				{#each ['terbaru', 'populer', 'ramai'] as s}
					<a href="/hall?game={encodeURIComponent(data.game)}&sort={s}" class="px-3 py-1.5 rounded-full font-semibold {data.sort === s ? 'bg-[#0194F3] text-white' : 'bg-slate-100 text-slate-600'}">{s}</a>
				{/each}
			</div>
		</div>

		<div class="flex flex-wrap gap-1.5 text-xs">
			{#each ['Semua', 'Mobile Legends', 'Valorant', 'Free Fire'] as g}
				<a href="/hall?game={encodeURIComponent(g)}&sort={data.sort}" class="px-3 py-1 rounded-full font-semibold border {data.game === g ? 'bg-[#ECF8FF] border-[#0194F3] text-[#0194F3]' : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'}">{g}</a>
			{/each}
		</div>

		<div class="space-y-3">
			{#each data.threads.slice((currentPage - 1) * pageSize, currentPage * pageSize) as t (t.id)}
				<div class="bg-white border border-slate-200 rounded-2xl p-5 space-y-2.5">
					<div class="flex items-center justify-between text-xs">
						<span class="px-2.5 py-0.5 rounded bg-[#ECF8FF] text-[#0194F3] font-bold">{t.game}</span>
						<a href="/u/{t.author}" class="text-slate-500 hover:underline">@{t.author}</a>
					</div>
					<a href="/hall/{t.id}" class="block text-base font-bold text-slate-900 hover:text-[#0194F3]">{t.title}</a>
					<p class="text-xs text-slate-600 line-clamp-2">{t.body}</p>
					{#if t.mediaUrl}
						<LazyImage src={t.mediaUrl} alt={t.title} class="rounded-xl max-h-56 border border-slate-100" />
					{/if}
					<div class="flex items-center gap-3 pt-2 border-t border-slate-100 text-xs">
						<form method="POST" action="?/vote" class="inline">
							<input type="hidden" name="id" value={t.id} />
							<input type="hidden" name="delta" value="1" />
							<button type="submit" class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-blue-50 font-semibold cursor-pointer">▲ {t.votes}</button>
						</form>
						<form method="POST" action="?/vote" class="inline">
							<input type="hidden" name="id" value={t.id} />
							<input type="hidden" name="delta" value="-1" />
							<button type="submit" class="px-2 py-1 rounded-lg bg-slate-100 hover:bg-red-50 cursor-pointer">▼</button>
						</form>
						<a href="/hall/{t.id}" class="text-slate-500 hover:text-[#0194F3]">{t.comments.length} komentar</a>
						<form method="POST" action="?/report" class="ml-auto">
							<input type="hidden" name="id" value={t.id} />
							<button type="submit" class="text-[11px] text-slate-400 hover:text-red-600 cursor-pointer">Laporkan</button>
						</form>
					</div>
				</div>
			{:else}
				<div class="bg-white border border-slate-200 rounded-2xl p-8 text-center text-xs text-slate-500">
					Belum ada thread diskusi. Jadilah yang pertama membuat thread!
				</div>
			{/each}
		</div>
		<Pagination totalItems={data.threads.length} {pageSize} bind:currentPage />
	</section>

	<aside class="lg:col-span-4">
		<form method="POST" action="?/create" enctype="multipart/form-data" class="bg-white border border-slate-200 rounded-2xl p-5 space-y-3 shadow-xs sticky top-20 text-xs">
			<h2 class="text-sm font-bold">Buat Thread Diskusi</h2>
			<select name="game" class="w-full rounded-xl bg-slate-50 border border-slate-200 p-2.5">
				<option>Mobile Legends</option>
				<option>Valorant</option>
				<option>Free Fire</option>
			</select>
			<input name="title" required placeholder="Judul diskusi..." class="w-full rounded-xl bg-slate-50 border border-slate-200 p-2.5" />
			<textarea name="body" required rows="4" placeholder="Tulis pertanyaan atau taktikmu..." class="w-full rounded-xl bg-slate-50 border border-slate-200 p-2.5"></textarea>
			<label class="block text-[11px] text-slate-500">
				Lampiran Gambar (opsional, maks 5 MB)
				<input type="file" name="media" accept="image/*" class="mt-1 block w-full text-[11px] text-slate-600" />
			</label>
			<button type="submit" class="w-full py-2.5 rounded-xl bg-[#0194F3] text-white font-bold cursor-pointer">Publikasikan Thread</button>
		</form>
	</aside>
</main>
