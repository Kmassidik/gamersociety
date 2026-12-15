<script lang="ts">
	import Pagination from '$lib/components/Pagination.svelte';
	import { readStorage, writeStorage } from '$lib/utils/storage';
	import type { ActionData, PageData } from './$types';
	let { data, form }: { data: PageData; form: ActionData } = $props();
	let prodPage = $state(readStorage('gs_admin_prod_page', 1));
	const prodPageSize = 8;

	$effect(() => {
		writeStorage('gs_admin_prod_page', prodPage);
	});
</script>

<main class="max-w-6xl mx-auto px-6 py-10 space-y-8">
	<div class="flex items-center justify-between">
		<div>
			<div class="text-xs font-bold text-[#0194F3] uppercase">Admin &amp; Supplier Operations</div>
			<h1 class="text-2xl font-bold text-slate-900">Admin &amp; Pluggable Supplier Dashboard</h1>
		</div>
	</div>

	{#if form?.error}
		<div class="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-semibold">{form.error}</div>
	{/if}

	<div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
		<!-- Left: Pluggable Providers + Affiliate Rates -->
		<section class="lg:col-span-5 space-y-6">
			<form method="POST" action="?/addProvider" class="bg-white border border-slate-200 rounded-2xl p-5 space-y-3 text-xs shadow-xs">
				<h2 class="text-sm font-bold">Pluggable Provider / Supplier</h2>
				<p class="text-slate-500">API key dienkripsi AES-256-GCM dan hanya tampil masked.</p>
				<input name="name" required placeholder="Nama Supplier / Aggregator" class="w-full rounded-xl bg-slate-50 border border-slate-200 p-2.5" />
				<select name="kind" class="w-full rounded-xl bg-slate-50 border border-slate-200 p-2.5">
					<option value="manual">Manual Queue (Tim Ops / Supplier)</option>
					<option value="h2h_webhook">Generic H2H Webhook API</option>
				</select>
				<input name="endpointUrl" placeholder="Endpoint URL (opsional)" class="w-full rounded-xl bg-slate-50 border border-slate-200 p-2.5 font-mono" />
				<input name="apiKey" type="password" placeholder="API Key / Secret (dienkripsi)" class="w-full rounded-xl bg-slate-50 border border-slate-200 p-2.5" />
				<button type="submit" class="w-full py-2.5 rounded-xl bg-[#0194F3] text-white font-bold cursor-pointer">+ Simpan Provider</button>
			</form>

			<div class="bg-white border border-slate-200 rounded-2xl p-5 space-y-2.5 text-xs">
				<h3 class="font-bold text-slate-900">Provider Aktif ({data.providers.length})</h3>
				{#each data.providers as p}
					<div class="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
						<div>
							<div class="font-bold text-slate-900">{p.name}</div>
							{#if p.maskedKey}<div class="font-mono text-slate-500">Key: {p.maskedKey}</div>{/if}
						</div>
						<span class="px-2 py-0.5 rounded bg-[#ECF8FF] text-[#0194F3] font-bold uppercase text-[10px]">{p.kind}</span>
					</div>
				{/each}
			</div>

			<div class="bg-white border border-slate-200 rounded-2xl p-5 space-y-3 text-xs">
				<h3 class="font-bold text-slate-900">Rate Komisi Affiliate (Admin Only)</h3>
				{#each data.affiliates as aff}
					<form method="POST" action="?/updateRate" class="flex items-center justify-between gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
						<input type="hidden" name="affiliateId" value={aff.id} />
						<span class="font-mono font-bold">{aff.code}</span>
						<input type="number" name="rateBps" value={aff.rateBps} class="w-20 rounded bg-white border border-slate-200 px-2 py-1 font-mono" />
						<button type="submit" class="px-3 py-1 rounded bg-slate-900 text-white font-bold cursor-pointer">Simpan bps</button>
					</form>
				{/each}
			</div>
		</section>

		<!-- Right: Fulfillment Queue + Meta Review + Hall Moderation -->
		<section class="lg:col-span-7 space-y-6">
			<div class="bg-white border border-slate-200 rounded-2xl p-5 space-y-3 text-xs shadow-xs">
				<h2 class="text-sm font-bold">Antrean Order &amp; Fulfillment ({data.orders.length})</h2>
				{#each data.orders as o (o.id)}
					<div class="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
						<div class="flex items-center justify-between">
							<a href="/orders/{o.id}" class="font-mono font-bold text-[#0194F3] hover:underline">{o.id}</a>
							<span class="px-2.5 py-0.5 rounded-full bg-white border border-slate-200 font-bold uppercase text-[10px]">{o.status}</span>
						</div>
						<div class="font-semibold text-slate-900">{o.productName} · Target: {o.targetId}</div>
						{#if o.status === 'paid'}
							<div class="flex flex-wrap gap-2 pt-2 border-t border-slate-200">
								<form method="POST" action="?/fulfill" class="flex gap-2 flex-1">
									<input type="hidden" name="orderId" value={o.id} />
									<input name="snReceipt" placeholder="Masukkan SN / Bukti..." class="flex-1 rounded-lg bg-white border border-slate-200 px-2.5 py-1.5 font-mono" />
									<button type="submit" class="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold cursor-pointer">Tandai Sukses</button>
								</form>
								<form method="POST" action="?/refund">
									<input type="hidden" name="orderId" value={o.id} />
									<button type="submit" class="px-3 py-1.5 rounded-lg bg-red-50 text-red-700 border border-red-200 font-bold cursor-pointer">Refund</button>
								</form>
							</div>
						{/if}
					</div>
				{/each}
			</div>

			{#if data.pendingMetas.length > 0}
				<div class="bg-white border border-slate-200 rounded-2xl p-5 space-y-3 text-xs">
					<h2 class="text-sm font-bold">Antrean Review Meta ({data.pendingMetas.length})</h2>
					{#each data.pendingMetas as m}
						<div class="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
							<div>
								<div class="font-bold text-slate-900">{m.title} ({m.game})</div>
								<div class="text-slate-500">oleh @{m.author}</div>
							</div>
							<div class="flex gap-1.5">
								<form method="POST" action="?/reviewMeta">
									<input type="hidden" name="metaId" value={m.id} />
									<input type="hidden" name="decision" value="published" />
									<button type="submit" class="px-3 py-1 rounded-lg bg-emerald-600 text-white font-bold cursor-pointer">Approve</button>
								</form>
								<form method="POST" action="?/reviewMeta">
									<input type="hidden" name="metaId" value={m.id} />
									<input type="hidden" name="decision" value="rejected" />
									<button type="submit" class="px-3 py-1 rounded-lg bg-red-50 text-red-700 border border-red-200 font-bold cursor-pointer">Reject</button>
								</form>
							</div>
						</div>
					{/each}
				</div>
			{/if}

			{#if data.reportedThreads.length > 0}
				<div class="bg-white border border-slate-200 rounded-2xl p-5 space-y-3 text-xs">
					<h2 class="text-sm font-bold">Moderasi Laporan Hall ({data.reportedThreads.length})</h2>
					{#each data.reportedThreads as t}
						<div class="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
							<div>
								<div class="font-bold text-slate-900">{t.title}</div>
								<div class="text-red-600">{t.reports.length} laporan</div>
							</div>
							<form method="POST" action="?/hideThread">
								<input type="hidden" name="threadId" value={t.id} />
								<button type="submit" class="px-3 py-1 rounded-lg bg-red-600 text-white font-bold cursor-pointer">Sembunyikan</button>
							</form>
						</div>
					{/each}
				</div>
			{/if}

			<div class="bg-white border border-slate-200 rounded-2xl p-5 space-y-3 text-xs">
				<h2 class="text-sm font-bold">Katalog Produk &amp; Markup ({data.products.length})</h2>
				<div class="space-y-2">
					{#each data.products.slice((prodPage - 1) * prodPageSize, prodPage * prodPageSize) as p}
						<div class="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
							<div>
								<div class="font-bold text-slate-900">{p.name} <span class="text-slate-400 font-normal">({p.category})</span></div>
								<div class="text-slate-500 font-mono">Base Rp {p.basePrice.toLocaleString('id-ID')} + Markup Rp {p.markup.toLocaleString('id-ID')}</div>
							</div>
							<form method="POST" action="?/toggleProduct">
								<input type="hidden" name="productId" value={p.id} />
								<button type="submit" class="px-3 py-1 rounded-lg font-bold cursor-pointer {p.active ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-200 text-slate-600'}">
									{p.active ? 'Aktif' : 'Nonaktif'}
								</button>
							</form>
						</div>
					{/each}
				</div>
				<Pagination totalItems={data.products.length} pageSize={prodPageSize} bind:currentPage={prodPage} />
				<form method="POST" action="?/addProduct" class="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-slate-100">
					<input name="name" required placeholder="Nama produk..." class="rounded-lg bg-slate-50 border border-slate-200 p-2" />
					<select name="kind" class="rounded-lg bg-slate-50 border border-slate-200 p-2">
						<option value="topup">Top Up</option>
						<option value="ppob">PPOB</option>
					</select>
					<input name="basePrice" type="number" value="25000" required placeholder="Base Price" class="rounded-lg bg-slate-50 border border-slate-200 p-2 font-mono" />
					<input name="markup" type="number" value="1500" required placeholder="Markup" class="rounded-lg bg-slate-50 border border-slate-200 p-2 font-mono" />
					<button type="submit" class="col-span-2 sm:col-span-4 py-2 rounded-lg bg-[#0194F3] text-white font-bold cursor-pointer">+ Tambah Produk</button>
				</form>
			</div>

			<div class="bg-white border border-slate-200 rounded-2xl p-5 space-y-3 text-xs">
				<h2 class="text-sm font-bold">Manajemen User</h2>
				<div class="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
					<div>
						<div class="font-bold text-slate-900">{data.profile.name} <span class="text-slate-500 font-normal">@{data.profile.handle}</span></div>
						<div class="text-slate-500 uppercase text-[10px]">{(data.profile as { banned?: boolean }).banned ? 'BANNED' : 'AKTIF'}</div>
					</div>
					<form method="POST" action="?/toggleBanUser">
						<button type="submit" class="px-3 py-1 rounded-lg font-bold cursor-pointer {(data.profile as { banned?: boolean }).banned ? 'bg-emerald-600 text-white' : 'bg-red-50 text-red-700 border border-red-200'}">
							{(data.profile as { banned?: boolean }).banned ? 'Unban' : 'Ban'}
						</button>
					</form>
				</div>
			</div>
		</section>
	</div>
</main>
