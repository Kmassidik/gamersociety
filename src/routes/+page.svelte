<script lang="ts">
	import { goto } from '$app/navigation';
	import LazyImage from '$lib/components/LazyImage.svelte';
	import Pagination from '$lib/components/Pagination.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	let activeCat = $state('Semua');
	let query = $state('');
	let currentPage = $state(1);
	const pageSize = 12;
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

<!-- Traveloka-Style Hero + Floating White Search Widget -->
<section class="relative overflow-hidden bg-[#0F172A]">
	<img src="/assets/hero-esports.jpg" alt="GamerSociety Hero" class="absolute inset-0 w-full h-full object-cover opacity-45" />
	<div class="absolute inset-0 bg-gradient-to-b from-[#0B192C]/80 via-[#0B192C]/55 to-[#0B192C]/85"></div>

	<div class="relative z-10 max-w-5xl mx-auto px-6 pt-10 pb-14 space-y-6">
		<h1 class="text-center text-2xl sm:text-4xl font-bold text-white tracking-tight">
			Top Up Game &amp; PPOB Instan Pilihan Gamer Indonesia
		</h1>

		<div class="bg-white rounded-2xl shadow-2xl p-5 space-y-4 text-slate-900">
			<div role="tablist" class="flex flex-wrap items-center gap-2 pb-3 border-b border-slate-100">
				{#each ['Semua', 'Top Up Game', 'E-Wallet', 'Token & Tagihan', 'Pulsa & Data'] as cat}
					<button
						type="button"
						role="tab"
						aria-selected={activeCat === cat}
						onclick={() => (activeCat = cat)}
						class="px-4 py-2 rounded-full text-xs font-semibold transition cursor-pointer {activeCat === cat
							? 'bg-[#0194F3] text-white'
							: 'text-slate-600 hover:bg-slate-100'}"
					>
						{cat}
					</button>
				{/each}
			</div>

			<div class="flex flex-col sm:flex-row gap-2.5">
				<div class="flex-1 flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3.5 h-11 focus-within:bg-white focus-within:border-[#0194F3] transition">
					<svg class="w-4 h-4 text-slate-400 mr-2.5 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
					<input bind:value={query} type="search" placeholder="Cari Mobile Legends, Valorant, Token PLN, Saldo DANA..." class="w-full bg-transparent text-xs text-slate-900 placeholder-slate-400 outline-none" />
				</div>
				<a href="/search?q={encodeURIComponent(query)}" class="h-11 px-6 rounded-xl bg-[#0194F3] hover:bg-[#007CE8] text-white font-semibold text-xs flex items-center justify-center shrink-0 transition">
					Cari Semua
				</a>
			</div>

			<div class="flex flex-wrap items-center justify-center gap-5 text-[11px] text-slate-500 pt-1">
				<span>Pembayaran Resmi <strong class="text-slate-700">Xendit</strong></span>
				<span>·</span>
				<span>Proses Otomatis &lt; 30 Detik</span>
				<span>·</span>
				<span>QRIS 0.7% · E-Wallet · Virtual Account</span>
			</div>
		</div>
	</div>
</section>

<main class="max-w-6xl mx-auto px-6 py-10 space-y-12">
	<!-- New User Coupons -->
	<section class="space-y-3">
		<div>
			<h2 class="text-lg font-bold text-slate-900">Kupon Promo Pengguna</h2>
			<p class="text-xs text-slate-500">Salin kode promo dan pakai langsung saat checkout Xendit.</p>
		</div>
		<div class="grid grid-cols-1 md:grid-cols-3 gap-4">
			<div class="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex flex-col justify-between gap-3">
				<div>
					<div class="flex items-center justify-between">
						<span class="text-xs font-bold text-slate-900">Diskon 15% Top Up &amp; PPOB</span>
						<span class="px-2 py-0.5 rounded bg-blue-50 text-[#0194F3] text-[10px] font-bold">Semua</span>
					</div>
					<p class="text-xs text-slate-500 mt-1">Maksimal Rp 25.000 · Min. belanja Rp 20.000</p>
				</div>
				<div class="pt-3 border-t border-dashed border-slate-200 flex items-center justify-between">
					<span class="font-mono text-xs font-bold text-slate-700">HEMATDIGITAL</span>
					<button type="button" onclick={() => openCheckout('prod_mlbb_86', 'HEMATDIGITAL')} class="px-3 py-1 rounded-full bg-[#ECF8FF] text-[#0194F3] text-xs font-bold hover:bg-blue-100 cursor-pointer">PAKAI</button>
				</div>
			</div>

			<div class="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex flex-col justify-between gap-3">
				<div>
					<div class="flex items-center justify-between">
						<span class="text-xs font-bold text-slate-900">Fee QRIS Hemat 0.7%</span>
						<span class="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[10px] font-bold">QRIS</span>
					</div>
					<p class="text-xs text-slate-500 mt-1">Otomatis aktif untuk semua metode bayar QRIS Xendit.</p>
				</div>
				<div class="pt-3 border-t border-dashed border-slate-200 flex items-center justify-between">
					<span class="font-mono text-xs font-bold text-slate-700">OTOMATIS</span>
					<a href="/ppob" class="px-3 py-1 rounded-full bg-[#ECF8FF] text-[#0194F3] text-xs font-bold hover:bg-blue-100">CEK PPOB</a>
				</div>
			</div>

			<div class="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex flex-col justify-between gap-3">
				<div>
					<div class="flex items-center justify-between">
						<span class="text-xs font-bold text-slate-900">Komisi Affiliate s/d 10%</span>
						<span class="px-2 py-0.5 rounded bg-orange-50 text-[#FF5E1F] text-[10px] font-bold">Kreator</span>
					</div>
					<p class="text-xs text-slate-500 mt-1">Cair kilat ke rekening/e-wallet via Xendit Payouts.</p>
				</div>
				<div class="pt-3 border-t border-dashed border-slate-200 flex items-center justify-between">
					<span class="font-mono text-xs font-bold text-slate-700">DINDA10</span>
					<a href="/affiliate" class="px-3 py-1 rounded-full bg-[#ECF8FF] text-[#0194F3] text-xs font-bold hover:bg-blue-100">DAFTAR</a>
				</div>
			</div>
		</div>
	</section>

	<!-- Sticker Pop Quick-Pick Icons -->
	<section class="space-y-3">
		<div class="flex items-center justify-between">
			<h2 class="text-sm font-bold text-slate-900">Kategori &amp; Akses Cepat</h2>
			<span class="text-[11px] text-slate-400 font-medium">Sticker Pop WebP Icons</span>
		</div>
		<div class="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-2.5">
			{#each [
				{ icon: '/assets/icons/diamond-gem.webp', label: 'Diamonds', href: '/topup/mobile-legends' },
				{ icon: '/assets/icons/moba-shield.webp', label: 'MOBA', href: '/topup/mobile-legends' },
				{ icon: '/assets/icons/moba-weapons.webp', label: 'Meta Build', href: '/meta' },
				{ icon: '/assets/icons/fps-crate.webp', label: 'Supply Crate', href: '/topup/free-fire' },
				{ icon: '/assets/icons/fps-core.webp', label: 'Valorant VP', href: '/topup/valorant' },
				{ icon: '/assets/icons/fps-crosshair.webp', label: 'Shooter', href: '/topup/valorant' },
				{ icon: '/assets/icons/rpg-prism.webp', label: 'PPOB', href: '/ppob' },
				{ icon: '/assets/icons/battle-pass.webp', label: 'Battle Pass', href: '/creator/pro' },
				{ icon: '/assets/icons/game-controller.webp', label: 'Komunitas', href: '/hall' }
			] as item}
				<a
					href={item.href}
					class="flex flex-col items-center gap-1.5 p-2.5 rounded-2xl bg-white border border-slate-200/80 hover:border-[#0194F3] hover:bg-[#ECF8FF]/40 transition group"
				>
					<img src={item.icon} alt={item.label} loading="lazy" decoding="async" class="w-12 h-12 object-contain group-hover:scale-110 transition-transform duration-200" />
					<span class="text-[11px] font-semibold text-slate-700 group-hover:text-[#0194F3] text-center leading-tight">{item.label}</span>
				</a>
			{/each}
		</div>
	</section>

	<!-- Ongoing Promotions Banner -->
	<section class="space-y-3">
		<h2 class="text-lg font-bold text-slate-900">Ongoing Promotions</h2>
		<button type="button" onclick={() => openCheckout('prod_mlbb_86', 'HEMATDIGITAL')} class="w-full relative rounded-2xl overflow-hidden h-44 sm:h-52 text-left group cursor-pointer shadow-md block border border-slate-200">
			<img src="/assets/hero-esports.jpg" alt="Ongoing Promo" class="w-full h-full object-cover group-hover:scale-[1.02] transition duration-500" />
			<div class="absolute inset-0 bg-gradient-to-r from-[#0057B8]/92 via-[#0194F3]/75 to-transparent"></div>
			<div class="absolute inset-0 p-6 sm:p-8 flex flex-col justify-between text-white">
				<span class="w-fit px-3 py-1 rounded-full bg-white text-[#0194F3] text-xs font-bold">PROMO SPESIAL · HEMATDIGITAL</span>
				<div class="max-w-lg space-y-1">
					<h3 class="text-2xl sm:text-3xl font-extrabold tracking-tight">Diskon 15% Semua Game &amp; PPOB</h3>
					<p class="text-xs sm:text-sm text-blue-100">Klik banner ini untuk langsung checkout dengan kode promo HEMATDIGITAL.</p>
				</div>
			</div>
		</button>
	</section>

	<!-- 4-Column Product Grid -->
	<section class="space-y-4">
		<div class="flex items-center justify-between">
			<div>
				<h2 class="text-lg font-bold text-slate-900">Top Up Game &amp; PPOB Populer</h2>
				<p class="text-xs text-slate-500">Klik kartu untuk checkout langsung atau buka halaman game.</p>
			</div>
			<div class="flex gap-2">
				{#each data.games as g}
					<a href="/topup/{g.slug}" class="text-xs font-semibold text-[#0194F3] hover:underline hidden sm:inline">{g.name}</a>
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
