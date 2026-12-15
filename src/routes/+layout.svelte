<script lang="ts">
	import '../app.css';
	import { goto } from '$app/navigation';
	import { navigating, page } from '$app/state';
	import type { Snippet } from 'svelte';

	let { children }: { children: Snippet } = $props();
	let headerQuery = $state('');
	let aiChatOpen = $state(false);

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

	<header class="sticky top-0 z-40 relative overflow-hidden bg-gradient-to-r from-[#0E56E8] via-[#2674FF] to-[#0E56E8] text-white shadow-md">
		<!-- Custom diagonal prism wireframe + festive golden accents (Blibli-style) -->
		<svg
			aria-hidden="true"
			viewBox="0 0 1440 120"
			preserveAspectRatio="none"
			class="pointer-events-none absolute inset-0 w-full h-full"
		>
			<defs>
				<linearGradient id="gs-beam-1" x1="0%" y1="0%" x2="100%" y2="100%">
					<stop offset="0%" stop-color="#60A5FA" stop-opacity="0.32" />
					<stop offset="100%" stop-color="#1D4ED8" stop-opacity="0" />
				</linearGradient>
				<linearGradient id="gs-beam-2" x1="100%" y1="0%" x2="0%" y2="100%">
					<stop offset="0%" stop-color="#93C5FD" stop-opacity="0.28" />
					<stop offset="100%" stop-color="#1E40AF" stop-opacity="0" />
				</linearGradient>
				<linearGradient id="gs-gold" x1="0%" y1="0%" x2="100%" y2="100%">
					<stop offset="0%" stop-color="#FFE066" />
					<stop offset="100%" stop-color="#F59E0B" />
				</linearGradient>
			</defs>
			<!-- Diagonal light-prism facets -->
			<polygon points="260,0 540,0 380,120 140,120" fill="url(#gs-beam-1)" />
			<polygon points="520,0 860,0 740,120 420,120" fill="url(#gs-beam-2)" />
			<polygon points="840,0 1120,0 1240,120 960,120" fill="url(#gs-beam-1)" />
			<line x1="340" y1="0" x2="220" y2="120" stroke="#93C5FD" stroke-opacity="0.35" stroke-width="1.5" />
			<line x1="560" y1="0" x2="460" y2="120" stroke="#BAE6FD" stroke-opacity="0.28" stroke-width="1.5" />
			<line x1="920" y1="0" x2="1040" y2="120" stroke="#93C5FD" stroke-opacity="0.3" stroke-width="1.5" />
			<!-- Left gaming motifs: faceted cyan/gold diamond + subtle D-pad -->
			<g transform="translate(34, 18) rotate(-10)" opacity="0.92">
				<polygon points="18,0 36,14 18,38 0,14" fill="#38BDF8" />
				<polygon points="18,0 36,14 18,14" fill="#BAE6FD" />
				<polygon points="18,14 36,14 18,38" fill="#0284C7" />
			</g>
			<g transform="translate(8, 72) rotate(12)" opacity="0.88">
				<rect x="12" y="0" width="12" height="36" rx="3" fill="url(#gs-gold)" />
				<rect x="0" y="12" width="36" height="12" rx="3" fill="url(#gs-gold)" />
			</g>
			<!-- Right gaming motifs: coral-orange lightning bolt + 4-button controller cluster -->
			<polygon
				points="1410,12 1388,46 1404,46 1396,74 1424,38 1408,38"
				fill="#FF5E1F"
				opacity="0.95"
			/>
			<g transform="translate(1344, 72)" opacity="0.9">
				<circle cx="16" cy="4" r="5" fill="#FFE066" />
				<circle cx="28" cy="16" r="5" fill="#FF5E1F" />
				<circle cx="16" cy="28" r="5" fill="#38BDF8" />
				<circle cx="4" cy="16" r="5" fill="#FFFFFF" />
			</g>
		</svg>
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

	<!-- Floating Bottom-Right AI Chatbot (Coming Soon) -->
	<div class="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2.5">
		{#if aiChatOpen}
			<div class="w-80 rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden text-xs">
				<div class="bg-gradient-to-r from-[#0E56E8] to-[#0184F3] px-4 py-3 text-white flex items-center justify-between">
					<div class="flex items-center gap-2">
						<span class="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center font-bold">✦</span>
						<div>
							<div class="font-bold text-sm leading-tight">GamerSociety AI</div>
							<div class="text-[10px] text-blue-100">Asisten Top Up &amp; Meta</div>
						</div>
					</div>
					<button
						type="button"
						aria-label="Tutup AI Chat"
						onclick={() => (aiChatOpen = false)}
						class="w-7 h-7 rounded-full hover:bg-white/15 flex items-center justify-center text-base cursor-pointer"
					>
						×
					</button>
				</div>
				<div class="p-4 space-y-3 bg-slate-50">
					<span class="inline-block px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-extrabold uppercase tracking-wide">
						Coming Soon
					</span>
					<p class="text-slate-600 leading-relaxed">
						Asisten AI sedang kami siapkan untuk bantu cek status pesanan, rekomendasi hero/meta build, dan cari promo top up termurah secara instan.
					</p>
				</div>
				<div class="p-3 bg-white border-t border-slate-100 flex items-center gap-2">
					<input
						disabled
						placeholder="Segera hadir..."
						class="flex-1 rounded-full bg-slate-100 px-3.5 py-2 text-xs text-slate-400 cursor-not-allowed"
					/>
					<button
						type="button"
						disabled
						class="px-3.5 py-2 rounded-full bg-slate-200 text-slate-400 font-bold text-xs cursor-not-allowed"
					>
						Kirim
					</button>
				</div>
			</div>
		{/if}

		<button
			type="button"
			aria-label="GamerSociety AI Chat (Coming Soon)"
			onclick={() => (aiChatOpen = !aiChatOpen)}
			class="animate-float relative flex items-center gap-2 pl-3.5 pr-4 py-3 rounded-full bg-gradient-to-r from-[#0E56E8] to-[#0184F3] hover:from-[#0B47C2] hover:to-[#0070D2] text-white shadow-xl cursor-pointer transition"
		>
			<span class="text-base leading-none">✦</span>
			<span class="text-xs font-extrabold tracking-tight">AI Chat</span>
			<span class="px-1.5 py-0.5 rounded-full bg-[#FFB800] text-slate-900 text-[9px] font-extrabold leading-none">Soon</span>
		</button>
	</div>
</div>
