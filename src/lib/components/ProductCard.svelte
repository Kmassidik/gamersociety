<script lang="ts">
	import LazyImage from '$lib/components/LazyImage.svelte';
	import Tooltip from '$lib/components/Tooltip.svelte';
	import type { Product } from '$lib/server/jsonDb';

	let {
		product,
		onSelect,
		class: className = ''
	}: {
		product: Product;
		onSelect: (productId: string) => void;
		class?: string;
	} = $props();

	const finalPrice = $derived(product.basePrice + product.markup);
	const oldPrice = $derived(product.oldPrice ?? Math.round(finalPrice * 1.15));
	const discPct = $derived(Math.max(5, Math.round(((oldPrice - finalPrice) / oldPrice) * 100)));
</script>

<button
	type="button"
	onclick={() => onSelect(product.id)}
	class="bg-transparent text-left cursor-pointer flex flex-col {className}"
>
	<div class="relative aspect-square w-full bg-slate-100 overflow-hidden">
		<LazyImage src={product.img} alt={product.name} class="w-full h-full" />
		<div class="absolute bottom-2 left-2 flex items-center gap-1">
			<span class="px-2 py-0.5 bg-[#0055D4]/95 text-white text-[10px] font-bold">{product.saveBadge}</span>
		</div>
	</div>
	<div class="pt-2.5 px-0.5 space-y-1.5 flex-1 flex flex-col justify-between w-full">
		<div class="space-y-1">
			<div class="text-xs font-medium text-slate-800 line-clamp-1">
				{product.gameName ? `${product.gameName} · ${product.name}` : product.name}
			</div>
			<div class="flex items-center gap-1.5 flex-wrap">
				<span class="text-sm font-extrabold font-mono text-slate-900">Rp{finalPrice.toLocaleString('id-ID')}</span>
				<span class="text-[10px] line-through text-slate-400 font-mono">{oldPrice.toLocaleString('id-ID')}</span>
				<span class="px-1.5 py-0.5 bg-rose-50 text-rose-600 text-[10px] font-extrabold">{discPct}%</span>
			</div>
			<div class="flex items-center gap-1 pt-0.5">
				<Tooltip text="Distributor resmi — proses otomatis < 30 detik, auto-refund jika >15 menit">
					<span class="px-1.5 py-0.5 border border-emerald-500/70 text-emerald-700 text-[10px] font-semibold leading-none">Resmi</span>
				</Tooltip>
				<span class="px-1.5 py-0.5 border border-emerald-500/70 text-emerald-700 text-[10px] font-semibold leading-none">Instan</span>
			</div>
		</div>
		<div class="space-y-0.5 pt-1 text-[11px] text-slate-500">
			<div class="flex items-center gap-1">
				<span class="text-[#FFB800]">★</span>
				<span>4,9 · {product.ratingLabel.split('·')[1]?.trim() ?? '1,2k orders'}</span>
			</div>
			<div class="flex items-center gap-1 text-[10px] text-slate-500 truncate">
				<span class="w-3.5 h-3.5 rounded-full bg-[#0184F3] text-white inline-flex items-center justify-center text-[8px] font-bold shrink-0">✓</span>
				<span class="truncate">GamerSociety · {product.gameName ?? product.category}</span>
			</div>
		</div>
	</div>
</button>
