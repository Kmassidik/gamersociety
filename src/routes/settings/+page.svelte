<script lang="ts">
	import Pagination from '$lib/components/Pagination.svelte';
	import type { ActionData, PageData } from './$types';

	let { data, form }: { data: PageData; form: ActionData } = $props();
	let activeTab = $state<'profile' | 'orders' | 'notifications' | 'tickets' | 'security'>(
		(['profile', 'orders', 'notifications', 'tickets', 'security'].includes(data.tab) ? data.tab : 'profile') as
			| 'profile'
			| 'orders'
			| 'notifications'
			| 'tickets'
			| 'security'
	);

	let orderStatus = $state('all');
	let orderSearch = $state('');
	let orderPage = $state(1);
	const pageSize = 10;
	let copiedKey = $state('');
	let ticketOrderId = $state('');
	let showPassword = $state(false);

	const filteredOrders = $derived(
		data.orders.filter((o) => {
			const matchStatus = orderStatus === 'all' || o.status === orderStatus;
			const q = orderSearch.trim().toLowerCase();
			const matchQuery = !q || o.id.toLowerCase().includes(q) || o.product_name.toLowerCase().includes(q) || o.target_id.toLowerCase().includes(q);
			return matchStatus && matchQuery;
		})
	);

	const totalSpent = $derived(
		data.orders.filter((o) => o.status === 'success' || o.status === 'paid').reduce((s, o) => s + Number(o.total_price ?? 0), 0)
	);
	const unreadCount = $derived(data.notifications.filter((n) => !n.read_at).length);
	const social = $derived((data.profile.social_links ?? {}) as Record<string, string>);

	async function copyText(val: string, key: string) {
		await navigator.clipboard?.writeText(val);
		copiedKey = key;
		setTimeout(() => {
			if (copiedKey === key) copiedKey = '';
		}, 1500);
	}

	function reportOrder(orderId: string) {
		ticketOrderId = orderId;
		activeTab = 'tickets';
	}
</script>

<svelte:head>
	<title>Akun Saya &amp; Pesanan — GamerSociety.id</title>
</svelte:head>

<main class="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
	<!-- Top Profile & Stats Banner -->
	<section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-5">
		<div class="flex flex-wrap items-center justify-between gap-4">
			<div class="flex items-center gap-4">
				<div class="w-14 h-14 rounded-full border-2 border-[#03E2FB] overflow-hidden bg-[#01204F] text-white flex items-center justify-center font-extrabold text-lg shrink-0">
					{#if data.avatarUrl}
						<img src={data.avatarUrl} alt={data.profile.name} referrerpolicy="no-referrer" class="w-full h-full object-cover" />
					{:else}
						{data.profile.name.slice(0, 2).toUpperCase()}
					{/if}
				</div>
				<div>
					<div class="flex items-center gap-2 flex-wrap">
						<h1 class="text-lg font-extrabold text-[#01204F]">{data.profile.name}</h1>
						<span class="px-2 py-0.5 rounded-full bg-blue-50 text-[#01204F] text-[10px] font-extrabold uppercase">{data.profile.role}</span>
					</div>
					<div class="text-xs text-slate-500">@{data.profile.handle} · {data.userEmail}</div>
				</div>
			</div>

			<div class="flex items-center gap-2.5 text-xs">
				{#if data.profile.role === 'creator' || data.merchant?.kyc_status === 'approved'}
					<a href="/creator/commissions" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold">
						Dashboard Kreator →
					</a>
				{:else}
					<a href="/affiliate" class="px-4 py-2 rounded-xl bg-[#01204F] hover:bg-[#022d6e] text-white font-bold">
						{data.merchant?.kyc_status === 'pending_kyc' ? 'KYC Menunggu Review' : 'Daftar Kreator / KYC →'}
					</a>
				{/if}
			</div>
		</div>

		<div class="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-slate-100 text-xs">
			<div class="p-3 rounded-xl bg-slate-50">
				<div class="text-slate-500">Total Pesanan</div>
				<div class="text-lg font-extrabold font-mono text-[#01204F] mt-0.5">{data.orders.length}</div>
			</div>
			<div class="p-3 rounded-xl bg-slate-50">
				<div class="text-slate-500">Total Belanja</div>
				<div class="text-lg font-extrabold font-mono text-[#01204F] mt-0.5">Rp {totalSpent.toLocaleString('id-ID')}</div>
			</div>
			<div class="p-3 rounded-xl bg-slate-50">
				<div class="text-slate-500">Berhasil</div>
				<div class="text-lg font-extrabold font-mono text-emerald-700 mt-0.5">{data.orders.filter((o) => o.status === 'success').length}</div>
			</div>
			<div class="p-3 rounded-xl bg-slate-50">
				<div class="text-slate-500">Menunggu Bayar</div>
				<div class="text-lg font-extrabold font-mono text-amber-600 mt-0.5">{data.orders.filter((o) => o.status === 'pending').length}</div>
			</div>
		</div>
	</section>

	{#if form?.error}
		<div class="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-semibold">{form.error}</div>
	{/if}
	{#if form?.success}
		<div class="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-700 font-semibold">{form.success}</div>
	{/if}

	<!-- 5-Tab Bar -->
	<div class="flex flex-wrap gap-2 border-b border-slate-200 pb-3 text-xs">
		{#each [
			{ id: 'profile', label: 'Profil Saya' },
			{ id: 'orders', label: `Pesanan Saya (${data.orders.length})` },
			{ id: 'notifications', label: unreadCount > 0 ? `Notifikasi (${unreadCount})` : 'Notifikasi' },
			{ id: 'tickets', label: `Tiket Bantuan (${data.tickets.length})` },
			{ id: 'security', label: 'Keamanan' }
		] as t}
			<button
				type="button"
				onclick={() => (activeTab = t.id as typeof activeTab)}
				class="px-4 py-2 rounded-xl font-bold transition cursor-pointer {activeTab === t.id
					? 'bg-[#01204F] text-white'
					: 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'}"
			>
				{t.label}
			</button>
		{/each}
	</div>

	<!-- TAB 1: PROFIL -->
	{#if activeTab === 'profile'}
		<form method="POST" action="?/updateProfile" class="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 text-xs">
			<h2 class="text-base font-extrabold text-[#01204F]">Edit Profil Publik</h2>
			<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
				<div>
					<label for="name" class="block font-bold text-slate-700 mb-1">Nama Tampilan</label>
					<input id="name" name="name" value={data.profile.name} required class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200" />
				</div>
				<div>
					<label for="handle" class="block font-bold text-slate-700 mb-1">Username / Handle</label>
					<input id="handle" name="handle" value={data.profile.handle} required class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 font-mono" />
				</div>
			</div>
			<div>
				<label for="bio" class="block font-bold text-slate-700 mb-1">Bio Singkat (maks 240 karakter)</label>
				<textarea id="bio" name="bio" rows="3" maxlength="240" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200">{data.profile.bio}</textarea>
			</div>
			<div>
				<label for="favorite_games" class="block font-bold text-slate-700 mb-1">Game Favorit (pisahkan dengan koma)</label>
				<input id="favorite_games" name="favorite_games" value={(data.profile.favorite_games ?? []).join(', ')} placeholder="Mobile Legends, Valorant, PUBG Mobile" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200" />
			</div>
			<div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
				<input name="social_youtube" value={social.youtube ?? ''} placeholder="https://youtube.com/@..." class="px-3.5 py-2 rounded-xl border border-slate-200" />
				<input name="social_tiktok" value={social.tiktok ?? ''} placeholder="https://tiktok.com/@..." class="px-3.5 py-2 rounded-xl border border-slate-200" />
				<input name="social_instagram" value={social.instagram ?? ''} placeholder="https://instagram.com/..." class="px-3.5 py-2 rounded-xl border border-slate-200" />
				<input name="social_discord" value={social.discord ?? ''} placeholder="https://discord.gg/..." class="px-3.5 py-2 rounded-xl border border-slate-200" />
			</div>
			<button type="submit" class="px-5 py-2.5 rounded-xl bg-[#01204F] hover:bg-[#022d6e] text-white font-bold cursor-pointer">
				Simpan Perubahan
			</button>
		</form>
	{/if}

	<!-- TAB 2: PESANAN SAYA -->
	{#if activeTab === 'orders'}
		<section id="orders" class="space-y-4">
			<div class="flex flex-wrap items-center justify-between gap-3 text-xs">
				<div class="flex flex-wrap gap-1.5">
					{#each ['all', 'pending', 'paid', 'success', 'refunded'] as st}
						<button
							type="button"
							onclick={() => { orderStatus = st; orderPage = 1; }}
							class="px-3 py-1.5 rounded-full font-bold uppercase cursor-pointer {orderStatus === st ? 'bg-[#01204F] text-white' : 'bg-white border border-slate-200 text-slate-600'}"
						>
							{st === 'all' ? 'Semua' : st}
						</button>
					{/each}
				</div>
				<input bind:value={orderSearch} placeholder="Cari Order ID / Produk / Target..." class="px-3.5 py-2 rounded-xl border border-slate-200 bg-white w-full sm:w-64" />
			</div>

			<div class="space-y-3">
				{#each filteredOrders.slice((orderPage - 1) * pageSize, orderPage * pageSize) as o (o.id)}
					<div class="bg-white border border-slate-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4 text-xs">
						<div class="space-y-1">
							<div class="flex items-center gap-2">
								<button type="button" onclick={() => copyText(o.id, o.id)} class="font-mono font-bold text-[#01204F] hover:underline cursor-pointer">
									{o.id} {copiedKey === o.id ? '(Tersalin!)' : ''}
								</button>
								<span class="px-2 py-0.5 rounded-full font-bold uppercase text-[10px] {o.status === 'success' ? 'bg-emerald-50 text-emerald-700' : o.status === 'pending' ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-700'}">
									{o.status}
								</span>
							</div>
							<div class="font-bold text-slate-900">{o.product_name}</div>
							<div class="text-slate-500">Target: <span class="font-mono">{o.target_id}{o.target_zone ? ` (${o.target_zone})` : ''}</span> · {new Date(o.created_at).toLocaleString('id-ID')}</div>
							{#if o.sn_receipt}
								<button type="button" onclick={() => copyText(o.sn_receipt ?? '', `sn-${o.id}`)} class="text-emerald-700 font-mono font-bold hover:underline cursor-pointer">
									SN: {o.sn_receipt} {copiedKey === `sn-${o.id}` ? '(Tersalin!)' : ''}
								</button>
							{/if}
						</div>

						<div class="flex flex-col items-end gap-2">
							<div class="font-mono font-extrabold text-sm text-[#FF5E1F]">Rp {Number(o.total_price).toLocaleString('id-ID')}</div>
							<div class="flex flex-wrap items-center gap-2">
								{#if o.status === 'pending' && o.mayar_payment_link}
									<a href={o.mayar_payment_link} target="_blank" rel="noreferrer" class="px-3 py-1.5 rounded-lg bg-[#FF5E1F] text-white font-bold">Bayar Sekarang</a>
								{/if}
								<a href="/orders/{o.id}" class="px-3 py-1.5 rounded-lg border border-slate-200 font-bold text-[#01204F] hover:bg-slate-50">Lihat Struk</a>
								<button type="button" onclick={() => reportOrder(o.id)} class="px-3 py-1.5 rounded-lg text-slate-500 hover:text-red-600 font-semibold cursor-pointer">Laporkan</button>
							</div>
						</div>
					</div>
				{:else}
					<div class="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-3">
						<div class="text-sm font-bold text-slate-700">Belum ada pesanan</div>
						<p class="text-xs text-slate-500">Semua riwayat top up &amp; voucher digital kamu akan muncul otomatis di sini.</p>
						<a href="/" class="inline-block px-4 py-2 rounded-xl bg-[#01204F] text-white text-xs font-bold">Mulai Top Up →</a>
					</div>
				{/each}
			</div>
			<Pagination totalItems={filteredOrders.length} {pageSize} bind:currentPage={orderPage} />
		</section>
	{/if}

	<!-- TAB 3: NOTIFIKASI -->
	{#if activeTab === 'notifications'}
		<section class="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 text-xs">
			<div class="flex items-center justify-between">
				<h2 class="text-base font-extrabold text-[#01204F]">Notifikasi</h2>
				{#if unreadCount > 0}
					<form method="POST" action="?/markNotificationsRead">
						<button type="submit" class="text-blue-600 font-bold hover:underline cursor-pointer">Tandai semua dibaca</button>
					</form>
				{/if}
			</div>
			<div class="divide-y divide-slate-100">
				{#each data.notifications as n}
					<div class="py-3 flex items-start justify-between gap-3 {n.read_at ? 'opacity-65' : ''}">
						<div>
							<div class="font-bold text-slate-900">{n.title}</div>
							<div class="text-slate-600 mt-0.5">{n.body}</div>
						</div>
						<span class="text-[11px] text-slate-400 shrink-0">{new Date(n.created_at).toLocaleDateString('id-ID')}</span>
					</div>
				{:else}
					<div class="py-8 text-center text-slate-400">Belum ada notifikasi baru.</div>
				{/each}
			</div>
		</section>
	{/if}

	<!-- TAB 4: TIKET BANTUAN -->
	{#if activeTab === 'tickets'}
		<section class="grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs">
			<form method="POST" action="?/createTicket" class="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 space-y-3 h-fit">
				<h2 class="text-sm font-extrabold text-[#01204F]">Buat Tiket Bantuan</h2>
				<input name="order_id" bind:value={ticketOrderId} placeholder="Order ID (opsional, e.g. GS-...)" class="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono" />
				<input name="subject" required placeholder="Subjek kendala" class="w-full px-3 py-2 rounded-xl border border-slate-200" />
				<textarea name="message" required rows="4" placeholder="Jelaskan kendala pesanan atau akun kamu..." class="w-full px-3 py-2 rounded-xl border border-slate-200"></textarea>
				<button type="submit" class="w-full py-2.5 rounded-xl bg-[#01204F] text-white font-bold cursor-pointer">Kirim Tiket</button>
			</form>
			<div class="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
				<h2 class="text-sm font-extrabold text-[#01204F]">Riwayat Tiket Saya</h2>
				{#each data.tickets as tk}
					<div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 space-y-1">
						<div class="flex items-center justify-between">
							<span class="font-bold text-slate-900">{tk.subject}</span>
							<span class="px-2 py-0.5 rounded bg-blue-100 text-[#01204F] font-bold uppercase text-[10px]">{tk.status}</span>
						</div>
						<p class="text-slate-600">{tk.message}</p>
						{#if tk.order_id}<div class="font-mono text-[11px] text-slate-400">Order: {tk.order_id}</div>{/if}
					</div>
				{:else}
					<div class="py-8 text-center text-slate-400">Belum ada tiket bantuan.</div>
				{/each}
			</div>
		</section>
	{/if}

	<!-- TAB 5: KEAMANAN -->
	{#if activeTab === 'security'}
		<section class="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
			<div class="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
				<h2 class="text-sm font-extrabold text-[#01204F]">Ubah Password</h2>
				<form method="POST" action="?/changePassword" class="space-y-3">
					<div class="relative">
						<input name="password" type={showPassword ? 'text' : 'password'} required minlength="8" placeholder="Password baru (min 8 karakter)" class="w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-slate-200" />
						<button type="button" onclick={() => (showPassword = !showPassword)} class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer">
							{showPassword ? 'Tutup' : 'Lihat'}
						</button>
					</div>
					<button type="submit" class="px-4 py-2 rounded-xl bg-[#01204F] text-white font-bold cursor-pointer">Perbarui Password</button>
				</form>
				<div class="pt-4 border-t border-slate-100 space-y-2">
					<div class="font-bold text-slate-700">Sesi Aktif</div>
					<form method="POST" action="?/signOutAll">
						<button type="submit" class="px-4 py-2 rounded-xl bg-red-50 border border-red-200 text-red-700 font-bold hover:bg-red-100 cursor-pointer">
							Keluar dari Semua Perangkat
						</button>
					</form>
				</div>
			</div>

			<div class="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
				<h2 class="text-sm font-extrabold text-[#01204F]">Riwayat Login Terakhir</h2>
				{#each data.loginEvents as ev}
					<div class="p-3 rounded-xl bg-slate-50 flex items-center justify-between gap-2">
						<div>
							<div class="font-bold uppercase text-[#01204F]">{ev.provider}</div>
							<div class="text-[11px] text-slate-500 truncate max-w-xs">{ev.user_agent ?? 'Browser'}</div>
						</div>
						<span class="text-[11px] text-slate-400 shrink-0">{new Date(ev.created_at).toLocaleString('id-ID')}</span>
					</div>
				{:else}
					<div class="py-8 text-center text-slate-400">Belum ada riwayat login tercatat.</div>
				{/each}
			</div>
		</section>
	{/if}
</main>
