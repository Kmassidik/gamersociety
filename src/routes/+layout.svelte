<script lang="ts">
	import '../app.css';
	import { goto } from '$app/navigation';
	import { navigating, page } from '$app/state';
	import type { Snippet } from 'svelte';

	let { children }: { children: Snippet } = $props();
	let headerQuery = $state('');

	const navItems = [
		{ href: '/', label: 'Top Up', match: (p: string) => p === '/' || p.startsWith('/topup') },
		{ href: '/ppob', label: 'PPOB', match: (p: string) => p.startsWith('/ppob') },
		{ href: '/hall', label: 'Hall', match: (p: string) => p.startsWith('/hall') },
		{ href: '/meta', label: 'Meta', match: (p: string) => p.startsWith('/meta') },
		{ href: '/affiliate', label: 'Affiliate', match: (p: string) => p.startsWith('/affiliate') },
		{ href: '/creator/commissions', label: 'Kreator', match: (p: string) => p.startsWith('/creator') }
	];

	function submitHeaderSearch(e: SubmitEvent) {
		e.preventDefault();
		const q = headerQuery.trim();
		goto(q ? `/search?q=${encodeURIComponent(q)}` : '/search');
	}
</script>

<div class="min-h-screen flex flex-col bg-white text-slate-900">
	{#if navigating.to}
		<div aria-label="Memuat halaman" class="fixed top-0 left-0 right-0 h-1 bg-white/30 z-50 overflow-hidden">
			<div class="h-full w-1/2 bg-[#FFB800] animate-pulse rounded-r-full"></div>
		</div>
	{/if}

	<header class="sticky top-0 z-40 relative overflow-hidden bg-gradient-to-r from-[#0057D9] via-[#0184F3] to-[#005CE6] text-white shadow-md">
		<!-- Subtle custom geometric wireframe overlay -->
		<div
			aria-hidden="true"
			class="pointer-events-none absolute inset-0 opacity-20"
			style="background-image: radial-gradient(circle at 12% 20%, rgba(125,211,252,0.55) 0%, transparent 32%), radial-gradient(circle at 88% 80%, rgba(255,184,0,0.35) 0%, transparent 28%), linear-gradient(rgba(255,255,255,0.22) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.22) 1px, transparent 1px); background-size: 100% 100%, 100% 100%, 32px 32px, 32px 32px;"
		></div>
		<!-- Top micro utility bar -->
		<div class="relative z-10 hidden md:block border-b border-white/10">
			<div class="max-w-6xl mx-auto px-5 h-7 flex items-center justify-between text-[11px] text-blue-100">
				<div class="flex items-center gap-4">
					<a href="/hall" class="hover:text-white transition">Hall Komunitas</a>
					<a href="/meta" class="hover:text-white transition">Meta &amp; Build</a>
					<a href="/meta/leaderboard" class="hover:text-white transition">Leaderboard</a>
				</div>
				<div class="flex items-center gap-4">
					<a href="/affiliate" class="hover:text-white transition">Jadi Affiliate</a>
					<a href="/creator/pro" class="hover:text-white transition">Kreator Pro</a>
					<a href="/settings" class="hover:text-white transition font-semibold text-white">Cek daftar pesanan</a>
				</div>
			</div>
		</div>

		<!-- Main Blibli-style search bar row -->
		<div class="relative z-10 max-w-6xl mx-auto px-5 py-2.5 flex items-center gap-3 sm:gap-5">
			<a href="/" class="flex items-center gap-2 shrink-0">
				<span class="w-8 h-8 rounded-xl bg-white text-[#0184F3] font-extrabold text-base flex items-center justify-center shadow-xs">G</span>
				<span class="font-extrabold text-lg tracking-tight text-white hidden sm:inline">gamersociety<span class="text-[#7DD3FC]">.id</span></span>
			</a>

			<form onsubmit={submitHeaderSearch} class="flex-1 flex items-center bg-white rounded-full p-1 pl-4 shadow-xs">
				<input
					bind:value={headerQuery}
					type="search"
					placeholder="Cari game, diamond, pulsa, token PLN, atau meta..."
					class="w-full bg-transparent text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
				/>
				<button
					type="submit"
					aria-label="Cari"
					class="w-8 h-8 rounded-full bg-[#0184F3] hover:bg-[#0066E5] text-white flex items-center justify-center shrink-0 cursor-pointer transition"
				>
					<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
						<circle cx="11" cy="11" r="7" />
						<path d="m20 20-3.5-3.5" stroke-linecap="round" />
					</svg>
				</button>
			</form>

			<div class="flex items-center gap-2 shrink-0 text-xs">
				<a href="/settings" class="px-4 py-1.5 rounded-full border border-white/80 text-white font-bold hover:bg-white/15 transition hidden sm:inline">Akun</a>
				<a href="/admin" class="px-4 py-1.5 rounded-full bg-white text-[#0184F3] font-bold hover:bg-blue-50 transition shadow-xs">Admin</a>
			</div>
		</div>

		<!-- Sub-header category & quick nav row -->
		<div class="relative z-10 max-w-6xl mx-auto px-5 pb-2.5 flex items-center justify-between gap-4 text-[11px] overflow-x-auto no-scrollbar">
			<nav aria-label="Navigasi utama" class="flex items-center gap-1.5 shrink-0">
				{#each navItems as item}
					{@const active = item.match(page.url.pathname)}
					<a
						href={item.href}
						aria-current={active ? 'page' : undefined}
						class="px-3 py-1 rounded-full font-semibold transition shrink-0 {active
							? 'bg-white text-[#0184F3]'
							: 'bg-white/10 text-blue-50 hover:bg-white/20'}"
					>
						{item.label}
					</a>
				{/each}
			</nav>
			<div class="hidden lg:flex items-center gap-3 text-blue-100 shrink-0">
				<a href="/topup/mobile-legends" class="hover:text-white">Mobile Legends</a>
				<span class="opacity-40">|</span>
				<a href="/topup/valorant" class="hover:text-white">Valorant</a>
				<span class="opacity-40">|</span>
				<a href="/topup/free-fire" class="hover:text-white">Free Fire</a>
				<span class="opacity-40">|</span>
				<a href="/ppob" class="hover:text-white">Token PLN &amp; DANA</a>
			</div>
		</div>
	</header>

	<div class="flex-1">
		{@render children()}
	</div>

	<footer class="bg-[#1B2A4A] text-slate-300 py-10 px-6 text-xs mt-12">
		<div class="max-w-6xl mx-auto space-y-6">
			<div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
				<div>
					<div class="font-bold text-base text-white">gamersociety<span class="text-[#7DD3FC]">.id</span></div>
					<div class="text-slate-400 mt-1">Pembayaran Resmi Xendit · Proses Otomatis 24/7</div>
				</div>
				<div class="flex flex-wrap gap-5">
					<a href="/ppob" class="hover:text-white">PPOB</a>
					<a href="/hall" class="hover:text-white">Hall Komunitas</a>
					<a href="/meta/leaderboard" class="hover:text-white">Leaderboard</a>
					<a href="/creator/pro" class="hover:text-white">Kreator Pro</a>
					<a href="/admin" class="hover:text-white">Admin Ops</a>
				</div>
			</div>
			<div class="pt-5 border-t border-white/10 flex flex-wrap items-center gap-2">
				<span class="text-[11px] text-slate-400 mr-1">Metode Pembayaran:</span>
				<span class="px-2.5 py-1 rounded-lg bg-white flex items-center"><img src="/assets/payments/qris.svg" alt="QRIS" loading="lazy" class="h-4 w-auto" /></span>
				{#each [
					{ src: '/assets/payments/dana.webp', alt: 'DANA' },
					{ src: '/assets/payments/ovo.webp', alt: 'OVO' },
					{ src: '/assets/payments/gopay.webp', alt: 'GoPay' },
					{ src: '/assets/payments/shopeepay.webp', alt: 'ShopeePay' },
					{ src: '/assets/payments/bca.webp', alt: 'BCA' },
					{ src: '/assets/payments/mandiri.webp', alt: 'Mandiri' },
					{ src: '/assets/payments/bri.webp', alt: 'BRI' },
					{ src: '/assets/payments/bni.webp', alt: 'BNI' }
				] as pm}
					<span class="px-2 py-1 rounded-lg bg-white flex items-center gap-1.5 text-[10px] font-bold text-slate-700">
						<img src={pm.src} alt={pm.alt} loading="lazy" class="w-4 h-4 rounded-xs object-contain" />
						{pm.alt}
					</span>
				{/each}
			</div>
		</div>
	</footer>
</div>
