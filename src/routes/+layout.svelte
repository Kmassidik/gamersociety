<script lang="ts">
	import '../app.css';
	import { goto } from '$app/navigation';
	import { navigating, page } from '$app/state';
	import AiChatWidget from '$lib/components/AiChatWidget.svelte';
	import { i18n } from '$lib/i18n.svelte';
	import type { Snippet } from 'svelte';
	import type { LayoutData } from './$types';

	let { data, children }: { data: LayoutData; children: Snippet } = $props();
	let headerQuery = $state('');
	let userMenuOpen = $state(false);
	const isAuthPage = $derived(page.url.pathname === '/login' || page.url.pathname.startsWith('/login/'));

	const navItems = $derived([
		{ href: '/', label: i18n.t('nav.topup'), match: (p: string) => p === '/' || p.startsWith('/topup') || p.startsWith('/ppob') },
		{ href: '/hall', label: i18n.t('nav.hall'), match: (p: string) => p.startsWith('/hall') },
		{ href: '/meta', label: i18n.t('nav.meta'), match: (p: string) => p.startsWith('/meta') },
		{ href: '/affiliate', label: i18n.t('nav.affiliate'), match: (p: string) => p.startsWith('/affiliate') },
		{ href: '/creator/commissions', label: i18n.t('nav.creator'), match: (p: string) => p.startsWith('/creator') }
	]);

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

	{#if !isAuthPage}
	<header class="sticky top-0 z-40 relative bg-gradient-to-r from-[#01204F] via-[#063273] to-[#01204F] text-white shadow-md">
		<!-- Custom diagonal prism wireframe + Esports Arena motifs matched to logo (#01204F / #03E2FB) -->
		<div aria-hidden="true" class="pointer-events-none absolute inset-0 overflow-hidden">
		<svg
			aria-hidden="true"
			viewBox="0 0 1440 120"
			preserveAspectRatio="none"
			class="w-full h-full"
		>
			<defs>
				<linearGradient id="gs-beam-1" x1="0%" y1="0%" x2="100%" y2="100%">
					<stop offset="0%" stop-color="#03E2FB" stop-opacity="0.22" />
					<stop offset="100%" stop-color="#01204F" stop-opacity="0" />
				</linearGradient>
				<linearGradient id="gs-beam-2" x1="100%" y1="0%" x2="0%" y2="100%">
					<stop offset="0%" stop-color="#38BDF8" stop-opacity="0.18" />
					<stop offset="100%" stop-color="#01204F" stop-opacity="0" />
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
			<line x1="340" y1="0" x2="220" y2="120" stroke="#03E2FB" stroke-opacity="0.3" stroke-width="1.5" />
			<line x1="560" y1="0" x2="460" y2="120" stroke="#03E2FB" stroke-opacity="0.2" stroke-width="1.5" />
			<line x1="920" y1="0" x2="1040" y2="120" stroke="#03E2FB" stroke-opacity="0.25" stroke-width="1.5" />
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
		</div>
		<!-- Top micro utility bar -->
		<div class="relative z-10 hidden md:block border-b border-white/10">
			<div class="max-w-6xl mx-auto px-4 sm:px-6 h-8 flex items-center justify-between text-[11px] text-blue-100">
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
		<div class="relative z-30 max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex items-center gap-4 sm:gap-6">
			<a href="/" class="flex items-center gap-2.5 shrink-0 hover:opacity-95 transition">
				<span class="w-10 h-10 rounded-xl bg-white p-1 flex items-center justify-center shadow-sm shrink-0">
					<img src="/assets/logo-mark.webp" alt="Gamer Society" class="w-full h-full object-contain" />
				</span>
				<span class="hidden sm:flex flex-col leading-[1.02] font-extrabold" style="font-family: var(--font-heading);">
					<span class="text-[18px] tracking-[0.08em] text-white">Gamer</span>
					<span class="text-[18px] tracking-[0.04em] text-[#03E2FB]">Society</span>
				</span>
			</a>

			<form onsubmit={submitHeaderSearch} class="flex-1 flex items-center bg-white rounded-full p-1 pl-4 shadow-xs">
				<input
					bind:value={headerQuery}
					type="search"
					placeholder={i18n.t('nav.search_placeholder')}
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
				<button
					type="button"
					onclick={() => i18n.toggle()}
					title={i18n.locale === 'id' ? 'Switch to English' : 'Ganti ke Bahasa Indonesia'}
					class="px-2.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold flex items-center gap-1 transition cursor-pointer"
				>
					<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
						<circle cx="12" cy="12" r="10" />
						<path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
					</svg>
					<span>{i18n.locale.toUpperCase()}</span>
				</button>
				{#if data.user}
					<div class="relative">
						<button
							type="button"
							onclick={() => (userMenuOpen = !userMenuOpen)}
							aria-expanded={userMenuOpen}
							class="flex items-center gap-2 px-2 py-1 rounded-full hover:bg-white/10 transition cursor-pointer"
						>
							<span class="w-7 h-7 rounded-full border border-white/60 overflow-hidden bg-white/15 flex items-center justify-center shrink-0">
								{#if data.user.avatarUrl}
									<img
										src={data.user.avatarUrl}
										alt={data.user.name}
										referrerpolicy="no-referrer"
										class="w-full h-full object-cover"
									/>
								{:else}
									<span class="text-[11px] font-extrabold text-white uppercase">
										{data.user.name.slice(0, 2)}
									</span>
								{/if}
							</span>
							<span class="hidden sm:inline font-bold text-white max-w-[130px] truncate">{data.user.name}</span>
							<svg class="w-3.5 h-3.5 text-white/80 transition-transform {userMenuOpen ? 'rotate-180' : ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true">
								<path d="m6 9 6 6 6-6" stroke-linecap="round" stroke-linejoin="round" />
							</svg>
						</button>

						{#if userMenuOpen}
							<div class="absolute right-0 mt-2 w-48 bg-white text-slate-800 rounded-xl shadow-xl border border-slate-200 py-1.5 z-50">
								<div class="px-3.5 py-2 border-b border-slate-100">
									<div class="font-bold text-xs text-[#01204F] truncate">{data.user.name}</div>
									<div class="text-[11px] text-slate-400 truncate">{data.user.email}</div>
								</div>
								<a href="/settings" onclick={() => (userMenuOpen = false)} class="block px-3.5 py-2 text-xs font-semibold hover:bg-slate-50">
									{i18n.t('nav.my_account')}
								</a>
								<a href="/settings?tab=orders" onclick={() => (userMenuOpen = false)} class="block px-3.5 py-2 text-xs font-semibold hover:bg-slate-50">
									{i18n.t('nav.my_orders')}
								</a>
								<a href="/creator/commissions" onclick={() => (userMenuOpen = false)} class="block px-3.5 py-2 text-xs font-semibold hover:bg-slate-50">
									{i18n.t('nav.creator_dashboard')}
								</a>
								<div class="my-1 border-t border-slate-100"></div>
								<form method="POST" action="/auth/logout">
									<button type="submit" class="w-full text-left px-3.5 py-2 text-xs font-bold text-red-600 hover:bg-red-50 cursor-pointer">
										{i18n.t('nav.logout')}
									</button>
								</form>
							</div>
						{/if}
					</div>
				{:else}
					<a href="/login" class="px-5 py-1.5 rounded-full bg-white text-[#01204F] font-extrabold hover:bg-blue-50 transition shadow-xs">
						{i18n.t('nav.login')}
					</a>
				{/if}
			</div>
		</div>

		<!-- Sub-header category & quick nav row -->
		<div class="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pb-3 flex items-center justify-between gap-4 text-[11px] overflow-x-auto no-scrollbar">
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
	{/if}

	<div class="flex-1">
		{@render children()}
	</div>

	{#if !isAuthPage}
	<footer class="bg-[#01204F] text-slate-300 pt-12 pb-8 px-6 text-xs mt-14 border-t border-white/10">
		<div class="max-w-6xl mx-auto space-y-8">
			<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
				<!-- Brand & Contact -->
				<div class="space-y-3">
					<a href="/" class="inline-flex items-center gap-2.5">
						<span class="w-9 h-9 rounded-xl bg-white p-1 flex items-center justify-center shadow-xs shrink-0">
							<img src="/assets/logo-mark.webp" alt="Gamer Society" loading="lazy" class="w-full h-full object-contain" />
						</span>
						<span class="flex flex-col leading-[1.02] font-extrabold" style="font-family: var(--font-heading);">
							<span class="text-base tracking-[0.08em] text-white">Gamer</span>
							<span class="text-base tracking-[0.04em] text-[#03E2FB]">Society</span>
						</span>
					</a>
					<p class="text-slate-400 leading-relaxed">
						Platform top up game resmi, PPOB, komunitas Hall, dan Meta Build terverifikasi di Indonesia. Proses otomatis 24/7.
					</p>
					<div class="text-slate-300 font-semibold">support@gamersociety.id</div>
				</div>

				<!-- Layanan -->
				<div class="space-y-2.5">
					<h3 class="text-white font-extrabold uppercase tracking-wider text-[11px]">Layanan</h3>
					<ul class="space-y-2 text-slate-300">
						<li><a href="/" class="hover:text-[#03E2FB] transition">Top Up Game &amp; PPOB</a></li>
						<li><a href="/hall" class="hover:text-[#03E2FB] transition">Hall Komunitas</a></li>
						<li><a href="/meta" class="hover:text-[#03E2FB] transition">Meta &amp; Build Pro</a></li>
						<li><a href="/meta/leaderboard" class="hover:text-[#03E2FB] transition">Leaderboard</a></li>
						<li><a href="/settings?tab=orders" class="hover:text-[#03E2FB] transition">Cek Daftar Pesanan</a></li>
					</ul>
				</div>

				<!-- Kemitraan -->
				<div class="space-y-2.5">
					<h3 class="text-white font-extrabold uppercase tracking-wider text-[11px]">Kemitraan</h3>
					<ul class="space-y-2 text-slate-300">
						<li><a href="/affiliate" class="hover:text-[#03E2FB] transition">Daftar Affiliate &amp; Merchant</a></li>
						<li><a href="/creator/commissions" class="hover:text-[#03E2FB] transition">Dashboard Kreator</a></li>
						<li><a href="/creator/pro" class="hover:text-[#03E2FB] transition">Kreator Pro</a></li>
						<li><a href="/sitemap.xml" class="hover:text-[#03E2FB] transition">Sitemap XML</a></li>
					</ul>
				</div>

				<!-- Legal & Bantuan -->
				<div class="space-y-2.5">
					<h3 class="text-white font-extrabold uppercase tracking-wider text-[11px]">Legal &amp; Bantuan</h3>
					<ul class="space-y-2 text-slate-300">
						<li><a href="/faq" class="hover:text-[#03E2FB] transition">Pusat Bantuan (FAQ)</a></li>
						<li><a href="/terms" class="hover:text-[#03E2FB] transition">Syarat &amp; Ketentuan</a></li>
						<li><a href="/privacy" class="hover:text-[#03E2FB] transition">Kebijakan Privasi</a></li>
						<li><a href="/refund-policy" class="hover:text-[#03E2FB] transition">Kebijakan Refund</a></li>
					</ul>
				</div>
			</div>

			<div class="pt-6 border-t border-white/10 flex flex-wrap items-center gap-2">
				<span class="text-[11px] text-slate-400 mr-1">Pembayaran Resmi Mayar:</span>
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

			<div class="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-[11px] text-slate-400">
				<div>© {new Date().getFullYear()} GamerSociety.id · All rights reserved.</div>
				<div>Keamanan Enkripsi Post-Quantum (ML-KEM-768 + AES-256-GCM) · Transaksi Aman 24/7</div>
			</div>
		</div>
	</footer>

	<AiChatWidget />
	{/if}
</div>
