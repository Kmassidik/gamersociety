<script lang="ts">
	import '../app.css';
	import { invalidateAll } from '$app/navigation';
	import type { LayoutData } from './$types';

	let { data, children }: { data: LayoutData; children: any } = $props();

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
	<header class="h-16 border-b border-slate-200/80 px-5 flex items-center justify-between sticky top-0 bg-white/95 backdrop-blur-md z-40">
		<div class="max-w-6xl w-full mx-auto flex items-center justify-between gap-4">
			<a href="/" class="flex items-center gap-2.5 shrink-0">
				<span class="w-8 h-8 rounded-lg bg-[#0194F3] text-white font-bold text-base flex items-center justify-center shadow-xs">G</span>
				<span class="font-bold text-base tracking-tight text-slate-900">gamersociety<span class="text-[#0194F3]">.id</span></span>
			</a>

			<nav aria-label="Navigasi utama" class="hidden md:flex items-center gap-5 text-xs font-semibold text-slate-600">
				<a href="/" class="hover:text-[#0194F3] transition">Top Up</a>
				<a href="/ppob" class="hover:text-[#0194F3] transition">PPOB</a>
				<a href="/hall" class="hover:text-[#0194F3] transition">Hall</a>
				<a href="/meta" class="hover:text-[#0194F3] transition">Meta</a>
				<a href="/affiliate" class="hover:text-[#0194F3] transition">Affiliate</a>
				<a href="/creator/commissions" class="hover:text-[#0194F3] transition">Kreator</a>
				<a href="/search" class="hover:text-[#0194F3] transition">Cari</a>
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
