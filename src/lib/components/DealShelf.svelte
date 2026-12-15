<script lang="ts">
	import ProductCard from '$lib/components/ProductCard.svelte';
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
				class="w-40 sm:w-44 shrink-0 rounded-xl bg-gradient-to-b {spotlightBg} border border-blue-200/60 p-4 flex flex-col justify-between text-center hover:shadow-md transition"
			>
				<div class="space-y-1.5">
					<span class="inline-block px-2.5 py-0.5 rounded-full bg-[#0066E5] text-white text-[10px] font-extrabold">{spotlightBadge}</span>
					<div class="text-lg font-extrabold text-slate-900 leading-tight">{spotlightTitle}</div>
					<div class="text-[11px] font-medium text-slate-600">{spotlightSub}</div>
				</div>
				<img src={spotlightIcon} alt={spotlightTitle} loading="lazy" decoding="async" class="w-24 h-24 mx-auto object-contain mt-3" />
			</a>

			<!-- Horizontal product cards -->
			{#each products as p (p.id)}
				<ProductCard product={p} {onSelect} class="w-44 sm:w-48 shrink-0" />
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
