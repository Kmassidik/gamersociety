<script lang="ts">
	import DealShelf from '$lib/components/DealShelf.svelte';
	import LazyImage from '$lib/components/LazyImage.svelte';
	import Pagination from '$lib/components/Pagination.svelte';
	import ProductCard from '$lib/components/ProductCard.svelte';
	import QuickCheckoutModal from '$lib/components/QuickCheckoutModal.svelte';
	import { i18n } from '$lib/i18n.svelte';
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
		{ title: 'Top Up Game Lebih Mudah', img: '/assets/banners/banner-topup.webp', href: '/topup/mlbb' },
		{ title: 'Flash Sale Top Up Hemat', img: '/assets/banners/banner-flashsale.webp', href: '/search' },
		{ title: 'Bayar Tagihan Tanpa Ribet', img: '/assets/banners/banner-ppob.webp', href: '/ppob' },
		{ title: 'Bonus Spesial Member Baru', img: '/assets/banners/banner-member.webp', href: '/login' },
		{ title: 'Jadi Juara Top Up Dulu', img: '/assets/banners/banner-tournament.webp', href: '/topup/mlbb' }
	];

	const slide = $derived(heroSlides[heroSlide]);
	const prevSlide = $derived(heroSlides[(heroSlide - 1 + heroSlides.length) % heroSlides.length]);
	const nextSlide = $derived(heroSlides[(heroSlide + 1) % heroSlides.length]);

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
	<!-- 1. Blibli-Style Peek-a-Boo Hero Carousel -->
	<section class="relative -mx-4 sm:mx-0">
		<div class="flex items-stretch gap-3 overflow-hidden">
			<!-- Left peek -->
			<button
				type="button"
				onclick={() => stepSlide(-1)}
				aria-label="Slide sebelumnya"
				class="hidden md:block flex-1 min-w-0 rounded-2xl overflow-hidden opacity-85 hover:opacity-100 transition cursor-pointer bg-[#0073FF]"
			>
				<img src={prevSlide.img} alt={prevSlide.title} class="w-full h-full object-cover object-right" />
			</button>

			<!-- Center active exact 16:9 slide (zero crop) -->
			<div class="relative w-full md:w-[740px] lg:w-[820px] shrink-0 rounded-2xl overflow-hidden aspect-[16/9] bg-[#0073FF] shadow-md">
				<a href={slide.href} class="block w-full h-full">
					<img src={slide.img} alt={slide.title} class="w-full h-full object-contain" />
				</a>

				<!-- Prev / Next circular buttons -->
				<button
					type="button"
					aria-label="Slide sebelumnya"
					onclick={() => stepSlide(-1)}
					class="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/95 hover:bg-white text-[#01204F] shadow-md flex items-center justify-center font-bold cursor-pointer transition"
				>
					‹
				</button>
				<button
					type="button"
					aria-label="Slide berikutnya"
					onclick={() => stepSlide(1)}
					class="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/95 hover:bg-white text-[#01204F] shadow-md flex items-center justify-center font-bold cursor-pointer transition"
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

			<!-- Right peek -->
			<button
				type="button"
				onclick={() => stepSlide(1)}
				aria-label="Slide berikutnya"
				class="hidden md:block flex-1 min-w-0 rounded-2xl overflow-hidden opacity-85 hover:opacity-100 transition cursor-pointer bg-[#0073FF]"
			>
				<img src={nextSlide.img} alt={nextSlide.title} class="w-full h-full object-cover object-left" />
			</button>
		</div>
	</section>

	<!-- 2. Centered 4-Item Trust Strip (Blibli-style) -->
	<section class="flex flex-wrap items-center justify-center gap-x-7 gap-y-2 py-1 text-xs font-semibold text-slate-700">
		<span class="flex items-center gap-1.5"><span class="w-2 h-2 rounded-full bg-[#0184F3]"></span>{i18n.t('home.trust_official')}</span>
		<span class="flex items-center gap-1.5"><span class="w-2 h-2 rounded-full bg-[#0184F3]"></span>{i18n.t('home.trust_refund')}</span>
		<span class="flex items-center gap-1.5"><span class="w-2 h-2 rounded-full bg-[#0184F3]"></span>{i18n.t('home.trust_instant')}</span>
		<span class="flex items-center gap-1.5"><span class="w-2 h-2 rounded-full bg-[#0184F3]"></span>{i18n.t('home.trust_mayar')}</span>
	</section>

	<!-- 2.5. Dominant Hall Komunitas & Meta Build Feature Spotlight -->
	<section class="grid grid-cols-1 md:grid-cols-2 gap-4">
		<a
			href="/hall"
			class="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#01204F] via-[#063273] to-[#0284C7] p-6 text-white shadow-md hover:shadow-lg transition flex flex-col justify-between gap-4"
		>
			<div class="space-y-2">
				<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#03E2FB]/20 border border-[#03E2FB]/40 text-[#03E2FB] text-[10px] font-extrabold uppercase tracking-wider">
					{i18n.t('home.hall_badge')}
				</span>
				<h2 class="text-xl sm:text-2xl font-extrabold tracking-tight">{i18n.t('home.hall_title')}</h2>
				<p class="text-xs sm:text-sm text-blue-100/90 leading-relaxed">
					{i18n.t('home.hall_desc')}
				</p>
			</div>
			<div class="flex items-center justify-between pt-2 border-t border-white/15">
				<span class="text-xs font-extrabold text-[#03E2FB] group-hover:translate-x-1 transition-transform">
					{i18n.t('home.hall_cta')}
				</span>
				<span class="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-white/10">{i18n.t('home.hall_free')}</span>
			</div>
		</a>

		<div class="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#1E1B4B] via-[#312E81] to-[#4F46E5] p-6 text-white shadow-md hover:shadow-lg transition flex flex-col justify-between gap-4">
			<div class="space-y-2">
				<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FFB800]/20 border border-[#FFB800]/50 text-[#FFB800] text-[10px] font-extrabold uppercase tracking-wider">
					{i18n.t('home.meta_badge')}
				</span>
				<h2 class="text-xl sm:text-2xl font-extrabold tracking-tight">{i18n.t('home.meta_title')}</h2>
				<p class="text-xs sm:text-sm text-indigo-100/90 leading-relaxed">
					{i18n.t('home.meta_desc')}
				</p>
			</div>
			<div class="flex flex-wrap items-center gap-2.5 pt-2 border-t border-white/15">
				<a href="/meta" class="px-4 py-2 rounded-xl bg-[#FFB800] hover:bg-[#F5A800] text-slate-900 text-xs font-extrabold transition">
					{i18n.t('home.meta_cta')}
				</a>
				<a href="/meta/leaderboard" class="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition">
					{i18n.t('nav.leaderboard')}
				</a>
			</div>
		</div>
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
