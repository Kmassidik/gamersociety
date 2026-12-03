<script lang="ts">
	import '../app.css';
	import { invalidateAll } from '$app/navigation';
	import { page } from '$app/state';
	import type { Snippet } from 'svelte';
	import type { LayoutData } from './$types';

	let { data, children }: { data: LayoutData; children: Snippet } = $props();

	const navItems = [
		{ href: '/', label: 'Top Up', match: (p: string) => p === '/' || p.startsWith('/topup') },
		{ href: '/ppob', label: 'PPOB', match: (p: string) => p.startsWith('/ppob') },
		{ href: '/hall', label: 'Hall', match: (p: string) => p.startsWith('/hall') },
		{ href: '/meta', label: 'Meta', match: (p: string) => p.startsWith('/meta') },
		{ href: '/affiliate', label: 'Affiliate', match: (p: string) => p.startsWith('/affiliate') },
		{ href: '/creator/commissions', label: 'Kreator', match: (p: string) => p.startsWith('/creator') },
		{ href: '/search', label: 'Cari', match: (p: string) => p.startsWith('/search') }
	];

	async function switchRole(e: Event) {
		const role = (e.currentTarget as HTMLSelectElement).value;
		await fetch('/api/auth/role', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ role })
		});
		await invalidateAll();
	}
</script>

<div class="min-h-screen flex flex-col bg-white text-slate-900">
	<header class="border-b border-slate-200/80 sticky top-0 bg-white/95 backdrop-blur-md z-40">
		<div class="h-16 px-5 max-w-6xl w-full mx-auto flex items-center justify-between gap-4">
			<a href="/" class="flex items-center gap-2.5 shrink-0">
				<span class="w-8 h-8 rounded-lg bg-[#0194F3] text-white font-bold text-base flex items-center justify-center shadow-xs">G</span>
				<span class="font-bold text-base tracking-tight text-slate-900">gamersociety<span class="text-[#0194F3]">.id</span></span>
			</a>

			<nav aria-label="Navigasi utama" class="hidden md:flex items-center gap-1 text-xs font-semibold">
				{#each navItems as item}
					{@const active = item.match(page.url.pathname)}
					<a
						href={item.href}
						aria-current={active ? 'page' : undefined}
						class="px-3 py-1.5 rounded-full transition {active
							? 'bg-[#ECF8FF] text-[#0194F3]'
							: 'text-slate-600 hover:text-[#0194F3] hover:bg-slate-50'}"
					>
						{item.label}
					</a>
				{/each}
			</nav>

			<div class="flex items-center gap-2 text-xs">
				<select
					aria-label="Demo Role Switcher"
					value={data.role}
					onchange={switchRole}
					class="rounded-full bg-[#ECF8FF] border border-[#0194F3]/30 text-[#0194F3] font-semibold px-3 py-1.5 text-[11px] cursor-pointer"
				>
					<option value="admin">Role: Admin</option>
					<option value="ops">Role: Ops</option>
					<option value="creator">Role: Creator</option>
					<option value="gamer">Role: Gamer</option>
					<option value="guest">Role: Guest</option>
				</select>
				<a href="/settings" class="px-3 py-1.5 rounded-full border border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 hidden sm:inline">Akun</a>
				<a href="/admin" class="px-3.5 py-1.5 rounded-full bg-[#0194F3] hover:bg-[#007CE8] text-white font-semibold transition">Admin</a>
			</div>
		</div>

		<nav aria-label="Navigasi mobile" class="md:hidden flex items-center gap-1.5 overflow-x-auto px-4 pb-2.5 text-[11px] font-semibold">
			{#each navItems as item}
				{@const active = item.match(page.url.pathname)}
				<a
					href={item.href}
					aria-current={active ? 'page' : undefined}
					class="px-3 py-1 rounded-full shrink-0 transition {active
						? 'bg-[#0194F3] text-white'
						: 'bg-slate-100 text-slate-600 hover:text-[#0194F3]'}"
				>
					{item.label}
				</a>
			{/each}
		</nav>
	</header>

	<div class="flex-1">
		{@render children()}
	</div>

	<footer class="bg-[#1B2A4A] text-slate-300 py-10 px-6 text-xs mt-12">
		<div class="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
			<div>
				<div class="font-bold text-base text-white">gamersociety<span class="text-[#7DD3FC]">.id</span></div>
				<div class="text-slate-400 mt-1">Pembayaran Resmi Xendit · QRIS · OVO · DANA · ShopeePay · Virtual Account</div>
			</div>
			<div class="flex flex-wrap gap-5">
				<a href="/ppob" class="hover:text-white">PPOB</a>
				<a href="/hall" class="hover:text-white">Hall Komunitas</a>
				<a href="/meta/leaderboard" class="hover:text-white">Leaderboard</a>
				<a href="/creator/pro" class="hover:text-white">Kreator Pro</a>
				<a href="/admin" class="hover:text-white">Admin Ops</a>
			</div>
		</div>
	</footer>
</div>
