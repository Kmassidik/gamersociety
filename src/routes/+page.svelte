<script lang="ts">
	import { goto } from '$app/navigation';
	import DealShelf from '$lib/components/DealShelf.svelte';
	import LazyImage from '$lib/components/LazyImage.svelte';
	import Pagination from '$lib/components/Pagination.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	let activeCat = $state('Semua');
	let query = $state('');
	let currentPage = $state(1);
	const pageSize = 12;
	let heroSlide = $state(0);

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
	let targetId = $state('');
	let targetZone = $state('');
	let paymentMethod = $state<'QRIS' | 'EWALLET' | 'VA'>('QRIS');
	let promoCode = $state('');
	let referralCode = $state('');
	let submitting = $state(false);
	let errorMsg = $state<string | null>(null);

	$effect(() => {
		if (data.refCode && !referralCode) referralCode = data.refCode;
	});

	let filtered = $derived(
		data.products.filter(
			(p) =>
				(activeCat === 'Semua' || p.category === activeCat) &&
				`${p.name} ${p.gameName ?? ''} ${p.category}`.toLowerCase().includes(query.toLowerCase())
		)
	);
	let selected = $derived(data.products.find((p) => p.id === modalProductId) ?? null);
	let subtotal = $derived(selected ? selected.basePrice + selected.markup : 0);
	let discount = $derived(
		promoCode.trim().toUpperCase() === 'HEMATDIGITAL' && subtotal >= 20000
			? Math.min(Math.floor(subtotal * 0.15), 25000)
			: 0
	);
	let fee = $derived.by(() => {
		const net = Math.max(0, subtotal - discount);
		if (paymentMethod === 'QRIS') return Math.ceil(net * 0.007);
		if (paymentMethod === 'EWALLET') return Math.ceil(net * 0.015);
		return 4000;
	});
	let total = $derived(Math.max(0, subtotal - discount) + fee);

	function openCheckout(id: string, presetPromo?: string) {
		modalProductId = id;
		if (presetPromo) promoCode = presetPromo;
		errorMsg = null;
	}

	async function submitOrder() {
		if (!selected) return;
		submitting = true;
		errorMsg = null;
		try {
			const res = await fetch('/api/orders', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					productId: selected.id,
					targetId,
					targetZone: selected.requiresZone ? targetZone : undefined,
					paymentMethod,
					promoCode: promoCode.trim() || undefined,
					referralCode: referralCode.trim() || undefined,
					idempotencyKey: `web_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`
				})
			});
			const json = await res.json();
			if (!res.ok) throw new Error(json.error || 'Gagal membuat pesanan');
			await goto(`/orders/${json.order.id}`);
		} catch (e) {
			errorMsg = e instanceof Error ? e.message : 'Terjadi kesalahan';
		} finally {
			submitting = false;
		}
	}
</script>

<svelte:window onkeydown={(e) => e.key === 'Escape' && (modalProductId = null)} />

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
			onclick={() => openCheckout('prod_mlbb_86', 'HEMATDIGITAL')}
			class="lg:col-span-7 relative rounded-2xl overflow-hidden min-h-36 p-6 text-left text-white shadow-sm hover:shadow-md transition cursor-pointer flex items-center border border-blue-400/30 group"
		>
			<LazyImage src="/assets/promo-cuan.webp" alt="Tengah Bulan Cuan" class="absolute inset-0 w-full h-full group-hover:scale-[1.02] transition duration-500" />
			<div class="relative z-10 space-y-1.5 max-w-[65%]">
				<span class="inline-block px-2.5 py-0.5 rounded bg-[#FFB800] text-slate-900 text-[10px] font-extrabold uppercase shadow-xs">Tengah Bulan Cuan</span>
				<h2 class="text-xl sm:text-2xl font-extrabold tracking-tight drop-shadow-xs">DISKON 15% TOP UP &amp; PPOB</h2>
				<p class="text-xs text-blue-50">Pakai kode <strong class="font-mono text-white">HEMATDIGITAL</strong> · Ekstra Hemat s.d Rp 25.000</p>
			</div>
		</button>

		<button
			type="button"
			onclick={() => openCheckout('prod_mlbb_86', 'HEMATDIGITAL')}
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
			<LazyImage src="/assets/mlbb.jpg" alt="Mobile Legends 86 Diamonds" class="w-20 h-20 rounded-xl shrink-0 border-2 border-white/40" />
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
			<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
				{#each filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize) as p (p.id)}
					<button
						type="button"
						onclick={() => openCheckout(p.id)}
						class="bg-white rounded-xl border border-slate-200/90 overflow-hidden shadow-xs hover:shadow-md hover:border-[#0194F3] transition text-left cursor-pointer flex flex-col group"
					>
						<div class="relative h-40 w-full bg-slate-100 overflow-hidden">
							<LazyImage src={p.img} alt={p.name} class="w-full h-full group-hover:scale-105 transition duration-300" />
							<span class="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-md bg-[#1B2A4A]/90 text-white text-[11px] font-semibold">{p.gameName ?? p.category}</span>
							<span class="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded bg-[#FF5E1F] text-white text-[11px] font-bold">{p.saveBadge}</span>
						</div>
						<div class="p-3.5 flex-1 flex flex-col justify-between space-y-2 w-full">
							<div>
								<div class="text-sm font-bold text-slate-900">{p.name}</div>
								<div class="text-xs text-[#0194F3] font-medium mt-0.5">{p.ratingLabel}</div>
							</div>
							<div class="pt-1">
								{#if p.oldPrice}
									<div class="text-xs line-through text-slate-400 font-mono">Rp {p.oldPrice.toLocaleString('id-ID')}</div>
								{/if}
								<div class="text-base font-bold font-mono text-[#FF5E1F]">
									Rp {(p.basePrice + p.markup).toLocaleString('id-ID')}
								</div>
							</div>
						</div>
					</button>
				{/each}
			</div>
			<Pagination totalItems={filtered.length} {pageSize} bind:currentPage />
		{/if}
	</section>
</main>

<!-- Accessible White/Blue Checkout Dialog -->
{#if selected}
	<div role="dialog" aria-modal="true" class="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
		<div class="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-200">
			<div class="flex items-start justify-between pb-3 border-b border-slate-100">
				<div>
					<div class="text-xs font-bold text-[#0194F3] uppercase">Checkout Xendit</div>
					<h3 class="font-bold text-base text-slate-900 mt-0.5">{selected.gameName ? `${selected.gameName} — ${selected.name}` : selected.name}</h3>
				</div>
				<button type="button" onclick={() => (modalProductId = null)} aria-label="Tutup" class="w-8 h-8 rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 cursor-pointer">✕</button>
			</div>

			{#if errorMsg}
				<div class="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">{errorMsg}</div>
			{/if}

			<div class="grid grid-cols-3 gap-2.5 text-xs">
				<label class="space-y-1 {selected.requiresZone ? 'col-span-2' : 'col-span-3'}">
					<span class="font-semibold text-slate-700">{selected.kind === 'ppob' ? 'Nomor HP / ID Meter' : 'User ID Pemain'}</span>
					<input bind:value={targetId} placeholder={selected.kind === 'ppob' ? '081234567890' : '123456789'} class="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2.5 font-mono outline-none focus:bg-white focus:border-[#0194F3]" />
				</label>
				{#if selected.requiresZone}
					<label class="space-y-1">
						<span class="font-semibold text-slate-700">Zone</span>
						<input bind:value={targetZone} placeholder="2024" class="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2.5 font-mono outline-none focus:bg-white focus:border-[#0194F3]" />
					</label>
				{/if}
			</div>

			<div class="grid grid-cols-3 gap-2 text-xs font-bold">
				{#each [
					{ id: 'QRIS', label: 'QRIS 0.7%' },
					{ id: 'EWALLET', label: 'E-Wallet' },
					{ id: 'VA', label: 'VA 4rb' }
				] as m}
					<button
						type="button"
						onclick={() => (paymentMethod = m.id as 'QRIS' | 'EWALLET' | 'VA')}
						class="py-2.5 rounded-xl border cursor-pointer {paymentMethod === m.id
							? 'bg-[#ECF8FF] border-[#0194F3] text-[#0194F3]'
							: 'bg-slate-50 border-slate-200 text-slate-600'}"
					>
						{m.label}
					</button>
				{/each}
			</div>

			<div class="grid grid-cols-2 gap-2 text-xs">
				<input bind:value={promoCode} placeholder="Promo: HEMATDIGITAL" class="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 uppercase font-mono outline-none focus:border-[#0194F3]" />
				<input bind:value={referralCode} placeholder="Referral: DINDA10" class="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 uppercase font-mono outline-none focus:border-[#0194F3]" />
			</div>

			<div class="bg-slate-50 rounded-xl p-4 text-xs space-y-1.5 border border-slate-200">
				<div class="flex justify-between text-slate-600"><span>Harga Produk</span><span class="font-mono font-semibold text-slate-900">Rp {subtotal.toLocaleString('id-ID')}</span></div>
				{#if discount > 0}
					<div class="flex justify-between text-emerald-600 font-semibold"><span>Diskon HEMATDIGITAL</span><span class="font-mono">-Rp {discount.toLocaleString('id-ID')}</span></div>
				{/if}
				<div class="flex justify-between text-slate-600"><span>Biaya Xendit</span><span class="font-mono font-semibold text-slate-900">Rp {fee.toLocaleString('id-ID')}</span></div>
				<div class="flex justify-between font-bold text-sm pt-2 border-t border-slate-200"><span>Total Bayar</span><span class="font-mono text-[#FF5E1F]">Rp {total.toLocaleString('id-ID')}</span></div>
			</div>

			<button type="button" disabled={submitting || !targetId.trim()} onclick={submitOrder} class="w-full py-3 rounded-xl bg-[#0194F3] hover:bg-[#007CE8] disabled:opacity-40 text-white font-bold text-xs cursor-pointer">
				{submitting ? 'Membuat Invoice Xendit...' : 'Bayar via Xendit'}
			</button>
		</div>
	</div>
{/if}
