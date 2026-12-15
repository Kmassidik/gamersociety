<script lang="ts">
	import LazyImage from '$lib/components/LazyImage.svelte';
	import type { Product } from '$lib/server/jsonDb';

	let {
		title,
		viewAllHref,
		spotlightBadge,
		spotlightTitle,
		spotlightSub,
		spotlightIcon,
		spotlightBg = 'from-[#E8F4FF] to-[#D4EBFF]',
		products,
		onSelect
	}: {
		title: string;
		viewAllHref: string;
		spotlightBadge: string;
		spotlightTitle: string;
		spotlightSub: string;
		spotlightIcon: string;
		spotlightBg?: string;
		products: Product[];
		onSelect: (productId: string) => void;
	} = $props();

	let shelfEl: HTMLDivElement | undefined = $state();

	function scrollShelf(dir: number) {
		shelfEl?.scrollBy({ left: dir * 320, behavior: 'smooth' });
	}
</script>

<section class="space-y-3">
	<div class="flex items-center justify-between">
		<h2 class="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight">{title}</h2>
		<a href={viewAllHref} class="text-xs font-bold text-[#0184F3] hover:underline">Lihat semua</a>
	</div>

	<div class="relative">
		<div bind:this={shelfEl} class="flex gap-3 overflow-x-auto no-scrollbar pb-1 pr-10 scroll-smooth">
			<!-- Left vertical spotlight card (Blibli-style) -->
			<a
				href={viewAllHref}
				class="w-40 sm:w-44 shrink-0 rounded-2xl bg-gradient-to-b {spotlightBg} border border-blue-200/60 p-4 flex flex-col justify-between text-center hover:shadow-md transition"
			>
				<div class="space-y-1.5">
					<span class="inline-block px-2.5 py-0.5 rounded-full bg-[#0066E5] text-white text-[10px] font-extrabold">{spotlightBadge}</span>
					<div class="text-lg font-extrabold text-slate-900 leading-tight">{spotlightTitle}</div>
					<div class="text-[11px] font-medium text-slate-600">{spotlightSub}</div>
				</div>
				<img src={spotlightIcon} alt={spotlightTitle} loading="lazy" decoding="async" class="w-24 h-24 mx-auto object-contain mt-3" />
			</a>

			<!-- Horizontal Blibli-style product cards -->
			{#each products as p (p.id)}
				{@const finalPrice = p.basePrice + p.markup}
				{@const oldPrice = p.oldPrice ?? Math.round(finalPrice * 1.15)}
				{@const discPct = Math.max(5, Math.round(((oldPrice - finalPrice) / oldPrice) * 100))}
				<button
					type="button"
					onclick={() => onSelect(p.id)}
					class="w-44 sm:w-48 shrink-0 bg-white rounded-2xl border border-slate-200/80 hover:border-[#0184F3] hover:shadow-md transition text-left cursor-pointer flex flex-col overflow-hidden group"
				>
					<div class="relative aspect-square w-full bg-slate-100 overflow-hidden">
						<LazyImage src={p.img} alt={p.name} class="w-full h-full group-hover:scale-105 transition duration-300" />
						<div class="absolute bottom-2 left-2 flex items-center gap-1">
							<span class="px-2 py-0.5 rounded-md bg-[#0055D4]/95 text-white text-[10px] font-bold shadow-xs">{p.saveBadge}</span>
						</div>
					</div>
					<div class="p-3 space-y-1.5 flex-1 flex flex-col justify-between">
						<div class="space-y-1">
							<div class="text-xs font-medium text-slate-800 line-clamp-1">{p.gameName ? `${p.gameName} · ${p.name}` : p.name}</div>
							<div class="flex items-center gap-1.5 flex-wrap">
								<span class="text-sm font-extrabold font-mono text-slate-900">Rp{finalPrice.toLocaleString('id-ID')}</span>
								<span class="text-[10px] line-through text-slate-400 font-mono">{oldPrice.toLocaleString('id-ID')}</span>
								<span class="px-1.5 py-0.5 rounded bg-rose-50 text-rose-600 text-[10px] font-extrabold">{discPct}%</span>
							</div>
							<div class="flex items-center gap-1 pt-0.5">
								<span class="px-1.5 py-0.5 rounded border border-emerald-500/70 text-emerald-700 text-[10px] font-semibold leading-none">Resmi</span>
								<span class="px-1.5 py-0.5 rounded border border-emerald-500/70 text-emerald-700 text-[10px] font-semibold leading-none">Instan</span>
							</div>
						</div>
						<div class="space-y-0.5 pt-1 text-[11px] text-slate-500">
							<div class="flex items-center gap-1">
								<span class="text-[#FFB800]">★</span>
								<span>4,9 · {p.ratingLabel.split('·')[1]?.trim() ?? '1,2k orders'}</span>
							</div>
							<div class="flex items-center gap-1 text-[10px] text-slate-500 truncate">
								<span class="w-3.5 h-3.5 rounded-full bg-[#0184F3] text-white inline-flex items-center justify-center text-[8px] font-bold shrink-0">✓</span>
								<span class="truncate">GamerSociety · {p.gameName ?? p.category}</span>
							</div>
						</div>
					</div>
				</button>
			{/each}
		</div>

		<button
			type="button"
			aria-label="Geser {title}"
			onclick={() => scrollShelf(1)}
			class="absolute right-1 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white border border-slate-200 shadow-md hover:border-[#0184F3] text-[#0184F3] flex items-center justify-center font-bold cursor-pointer transition"
		>
			›
		</button>
	</div>
</section>
