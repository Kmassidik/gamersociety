<script lang="ts">
	import DealShelf from '$lib/components/DealShelf.svelte';
	import LazyImage from '$lib/components/LazyImage.svelte';
	import Pagination from '$lib/components/Pagination.svelte';
	import ProductCard from '$lib/components/ProductCard.svelte';
	import QuickCheckoutModal from '$lib/components/QuickCheckoutModal.svelte';
	import { readStorage, writeStorage } from '$lib/utils/storage';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	let activeCat = $state(readStorage('gs_home_category', 'Semua'));
	let currentPage = $state(1);
	const pageSize = 12;
	let heroSlide = $state(0);

	$effect(() => {
		writeStorage('gs_home_category', activeCat);
	});

	const heroSlides = [
		{
			badge: 'PROMO SPESIAL · HEMATDIGITAL',
			title: 'Diskon 15% Semua Game & PPOB',
			sub: 'Bayar via Xendit QRIS 0.7%, E-Wallet, atau Virtual Account. Proses otomatis < 30 detik.',
			img: '/assets/hero-discount.webp',
			cta: 'Pakai HEMATDIGITAL',
			action: 'promo' as const
		},
		{
			badge: 'MOBILE LEGENDS · TERLARIS',
			title: 'Weekly Diamond Pass & 86–2195 Diamonds',
			sub: 'Top up resmi Moonton 24/7. Harga transparan tanpa biaya tersembunyi.',
			img: '/assets/hero-mlbb.webp',
			cta: 'Top Up MLBB',
			href: '/topup/mobile-legends'
		},
		{
			badge: 'VALORANT · RIOT GAMES',
			title: 'Valorant Points Instan 475–11.000 VP',
			sub: 'Langsung masuk ke akun Riot ID kamu dalam hitungan detik.',
			img: '/assets/valorant.jpg',
			cta: 'Top Up Valorant',
			href: '/topup/valorant'
		}
	];

	const slide = $derived(heroSlides[heroSlide]);

	let railEl: HTMLDivElement | undefined = $state();

	function scrollRail(dir: number) {
		railEl?.scrollBy({ left: dir * 260, behavior: 'smooth' });
	}

	function stepSlide(delta: number) {
		heroSlide = (heroSlide + delta + heroSlides.length) % heroSlides.length;
	}
	let modalProductId = $state<string | null>(null);
	let modalPromo = $state('');

	let filtered = $derived(
		data.products.filter((p) => activeCat === 'Semua' || p.category === activeCat)
	);
	let selected = $derived(data.products.find((p) => p.id === modalProductId) ?? null);

	function openCheckout(id: string, presetPromo = '') {
		modalProductId = id;
		modalPromo = presetPromo;
	}
</script>

<main class="max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-12 space-y-6">
	<!-- 1. Blibli-Style Hero Carousel -->
	<section class="relative">
		<div class="relative rounded-2xl overflow-hidden h-52 sm:h-72 bg-[#0047B3] shadow-md border border-slate-200/80">
			<LazyImage src={slide.img} alt={slide.title} eager class="absolute inset-0 w-full h-full" />
			<div class="absolute inset-0 bg-gradient-to-r from-[#003E9E]/75 via-[#0066E5]/35 to-transparent"></div>
			<div class="relative z-10 h-full p-6 sm:p-10 flex flex-col justify-between text-white max-w-2xl">
				<span class="w-fit px-3 py-1 rounded-full bg-white text-[#0066E5] text-[11px] font-extrabold tracking-wide shadow-xs">
					{slide.badge}
				</span>
				<div class="space-y-2">
					<h1 class="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">{slide.title}</h1>
					<p class="text-xs sm:text-sm text-blue-100 max-w-lg">{slide.sub}</p>
					<div class="pt-1">
						{#if slide.action === 'promo'}
							<button
								type="button"
								onclick={() => openCheckout('prod_mlbb_86', 'HEMATDIGITAL')}
								class="px-5 py-2 rounded-full bg-[#FFB800] hover:bg-[#F5A800] text-slate-900 font-extrabold text-xs cursor-pointer transition shadow-sm"
							>
								{slide.cta}
							</button>
						{:else}
							<a
								href={slide.href}
								class="inline-block px-5 py-2 rounded-full bg-white hover:bg-blue-50 text-[#0066E5] font-extrabold text-xs transition shadow-sm"
							>
								{slide.cta}
							</a>
						{/if}
					</div>
				</div>
			</div>

			<!-- Prev / Next circular buttons -->
			<button
				type="button"
				aria-label="Slide sebelumnya"
				onclick={() => stepSlide(-1)}
				class="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/95 hover:bg-white text-[#0066E5] shadow-md flex items-center justify-center font-bold cursor-pointer transition"
			>
				‹
			</button>
			<button
				type="button"
				aria-label="Slide berikutnya"
				onclick={() => stepSlide(1)}
				class="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/95 hover:bg-white text-[#0066E5] shadow-md flex items-center justify-center font-bold cursor-pointer transition"
			>
				›
			</button>

			<!-- Pill dot indicators -->
			<div class="absolute bottom-3 right-4 z-20 flex items-center gap-1.5 bg-slate-900/50 backdrop-blur-xs px-2.5 py-1.5 rounded-full">
				{#each heroSlides as _, idx}
					<button
						type="button"
						aria-label="Slide {idx + 1}"
						onclick={() => (heroSlide = idx)}
						class="h-1.5 rounded-full transition-all cursor-pointer {heroSlide === idx ? 'w-5 bg-white' : 'w-1.5 bg-white/50 hover:bg-white/80'}"
					></button>
				{/each}
			</div>
		</div>
	</section>

	<!-- 2. Centered 4-Item Trust Strip (Blibli-style) -->
	<section class="flex flex-wrap items-center justify-center gap-x-7 gap-y-2 py-1 text-xs font-semibold text-slate-700">
		<span class="flex items-center gap-1.5"><span class="w-2 h-2 rounded-full bg-[#0184F3]"></span>100% Resmi &amp; Legal</span>
		<span class="flex items-center gap-1.5"><span class="w-2 h-2 rounded-full bg-[#0184F3]"></span>Auto-Refund &gt;15 Menit</span>
		<span class="flex items-center gap-1.5"><span class="w-2 h-2 rounded-full bg-[#0184F3]"></span>Proses Instan 24/7</span>
		<span class="flex items-center gap-1.5"><span class="w-2 h-2 rounded-full bg-[#0184F3]"></span>Pembayaran Aman Xendit</span>
	</section>

	<!-- 3. Horizontal Category Icon Rail (Blibli-style, no default scrollbar) -->
	<section class="relative bg-white border border-slate-200/80 rounded-2xl p-2 shadow-xs">
		<div bind:this={railEl} class="flex items-center gap-1.5 overflow-x-auto no-scrollbar pr-12 scroll-smooth">
			{#each [
				{ icon: '/assets/icons/game-controller.webp', label: 'Top Up Game', href: '/topup/mobile-legends', promo: true },
				{ icon: '/assets/icons/payout-coins.webp', label: 'E-Wallet', href: '/ppob', promo: false },
				{ icon: '/assets/icons/rpg-prism.webp', label: 'Token Listrik', href: '/ppob', promo: false },
				{ icon: '/assets/icons/fps-core.webp', label: 'Pulsa & Data', href: '/ppob', promo: true },
				{ icon: '/assets/icons/battle-pass.webp', label: 'Voucher & Pass', href: '/topup/valorant', promo: false },
				{ icon: '/assets/icons/moba-weapons.webp', label: 'Meta & Build', href: '/meta', promo: false },
				{ icon: '/assets/icons/moba-shield.webp', label: 'Hall Komunitas', href: '/hall', promo: false },
				{ icon: '/assets/icons/aff-megaphone.webp', label: 'Affiliate', href: '/affiliate', promo: true },
				{ icon: '/assets/icons/creator-pro-star.webp', label: 'Kreator Pro', href: '/creator/pro', promo: false }
			] as item}
				<a
					href={item.href}
					class="relative flex items-center gap-2.5 px-3.5 py-2 rounded-xl hover:bg-[#ECF8FF] transition group shrink-0"
				>
					{#if item.promo}
						<span class="absolute top-0.5 left-2.5 px-1.5 py-0.5 rounded bg-rose-500 text-white text-[9px] font-extrabold leading-none">Promo</span>
					{/if}
					<img src={item.icon} alt={item.label} loading="lazy" decoding="async" class="w-9 h-9 object-contain group-hover:scale-110 transition-transform" />
					<span class="text-xs font-semibold text-slate-700 group-hover:text-[#0184F3] whitespace-nowrap">{item.label}</span>
				</a>
			{/each}
		</div>
		<div class="pointer-events-none absolute inset-y-0 right-0 w-14 bg-gradient-to-l from-white via-white/90 to-transparent rounded-r-2xl"></div>
		<button
			type="button"
			aria-label="Geser kategori ke kanan"
			onclick={() => scrollRail(1)}
			class="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white border border-slate-200 shadow-sm hover:border-[#0184F3] text-[#0184F3] flex items-center justify-center font-bold cursor-pointer transition"
		>
			›
		</button>
	</section>

	<!-- 4. Dual Promo Deal Banner (Blibli-style) -->
	<section class="grid grid-cols-1 lg:grid-cols-12 gap-4">
		<button
			type="button"
			onclick={() => openCheckout(data.products[0]?.id ?? 'mlbb_86', 'HEMATDIGITAL')}
			class="lg:col-span-7 relative rounded-2xl overflow-hidden bg-gradient-to-r from-[#01204F] via-[#063273] to-[#0284C7] min-h-36 p-6 text-left text-white shadow-sm hover:shadow-md transition cursor-pointer flex items-center justify-between gap-4 group"
		>
			<div class="relative z-10 space-y-2 max-w-[68%]">
				<span class="inline-block px-2.5 py-0.5 rounded bg-[#FFB800] text-[#01204F] text-[10px] font-extrabold uppercase tracking-wide">Tengah Bulan Cuan</span>
				<h2 class="text-xl sm:text-2xl font-extrabold tracking-tight leading-tight text-white">DISKON 15% TOP UP &amp; PPOB</h2>
				<p class="text-xs text-blue-100">Pakai kode <strong class="font-mono text-[#03E2FB]">HEMATDIGITAL</strong> · Ekstra Hemat s.d Rp 25.000</p>
			</div>
			<img
				src="/assets/promo-cuan.webp"
				alt="Tengah Bulan Cuan"
				loading="lazy"
				class="hidden sm:block w-36 h-24 object-cover rounded-xl border border-white/20 shadow-md shrink-0 group-hover:scale-105 transition"
			/>
		</button>

		<button
			type="button"
			onclick={() => openCheckout(data.products[0]?.id ?? 'mlbb_86', 'HEMATDIGITAL')}
			class="lg:col-span-5 rounded-2xl bg-gradient-to-r from-[#0F766E] to-[#14B8A6] p-5 text-left text-white shadow-sm hover:shadow-md transition cursor-pointer flex items-center justify-between gap-4"
		>
			<div class="space-y-1">
				<div class="text-xs font-bold text-teal-100">Mobile Legends · 86 Diamonds</div>
				<div class="inline-block px-3 py-1 rounded-xl bg-[#FFB800] text-slate-900 font-mono font-extrabold text-lg">Rp 21.000</div>
				<div class="flex items-center gap-2 text-xs">
					<span class="line-through text-teal-100 font-mono">Rp 24.500</span>
					<span class="px-1.5 py-0.5 rounded bg-rose-500 text-white text-[10px] font-extrabold">15%</span>
				</div>
			</div>
			<img src="/assets/games/mlbb.webp" alt="Mobile Legends 86 Diamonds" loading="lazy" class="w-20 h-20 rounded-xl shrink-0 border-2 border-white/40 object-cover" />
		</button>
	</section>

	<!-- 4.5. Blibli-Style Category Deal Shelves -->
	<DealShelf
		title="Special deals hari ini"
		viewAllHref="/topup/mobile-legends"
		spotlightBadge="Tengah Bulan Cuan"
		spotlightTitle="Diskon s/d 15%"
		spotlightSub="Top Up Game Resmi"
		spotlightIcon="/assets/icons/diamond-gem.webp"
		spotlightBg="from-[#EBF5FF] to-[#D6ECFF]"
		products={data.products.filter((p) => p.kind === 'topup').slice(0, 8)}
		onSelect={(id) => openCheckout(id, 'HEMATDIGITAL')}
	/>

	<DealShelf
		title="PPOB & Tagihan Instan 24/7"
		viewAllHref="/ppob"
		spotlightBadge="Bayar Cepat"
		spotlightTitle="Admin Hemat"
		spotlightSub="PLN · E-Wallet · Pulsa"
		spotlightIcon="/assets/icons/payout-coins.webp"
		spotlightBg="from-[#FFF7ED] to-[#FFEDD5]"
		products={data.products.filter((p) => p.kind === 'ppob').slice(0, 8)}
		onSelect={(id) => openCheckout(id)}
	/>

	<!-- 5. Paginated 4-Column Product Grid -->
	<section class="space-y-4 pt-2">
		<div class="flex flex-wrap items-center justify-between gap-3">
			<div>
				<h2 class="text-lg font-bold text-slate-900">Top Up Game &amp; PPOB Populer</h2>
				<p class="text-xs text-slate-500">Klik kartu untuk checkout langsung atau filter kategori di bawah.</p>
			</div>
			<div role="tablist" class="flex flex-wrap items-center gap-1.5">
				{#each ['Semua', 'Top Up Game', 'E-Wallet', 'Token & Tagihan', 'Pulsa & Data'] as cat}
					<button
						type="button"
						role="tab"
						aria-selected={activeCat === cat}
						onclick={() => {
							activeCat = cat;
							currentPage = 1;
						}}
						class="px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer {activeCat === cat
							? 'bg-[#0184F3] text-white'
							: 'bg-slate-100 text-slate-600 hover:bg-slate-200'}"
					>
						{cat}
					</button>
				{/each}
			</div>
		</div>

		{#if filtered.length === 0}
			<div class="rounded-2xl border border-dashed border-slate-200 bg-slate-50 py-12 text-center text-xs text-slate-500">
				Tidak ada produk yang cocok dengan pencarian atau kategori ini.
			</div>
		{:else}
			<div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
				{#each filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize) as p (p.id)}
					<ProductCard product={p} onSelect={(id) => openCheckout(id)} />
				{/each}
			</div>
			<Pagination totalItems={filtered.length} {pageSize} bind:currentPage />
		{/if}
	</section>
</main>

<QuickCheckoutModal product={selected} initialPromo={modalPromo} onClose={() => (modalProductId = null)} />
