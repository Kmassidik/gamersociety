<script lang="ts">
	import type { PageData } from './$types';
	let { data }: { data: PageData } = $props();
	let totalClicks = $derived(data.daily.reduce((s, d) => s + d.clicks, 0));
	let totalConv = $derived(data.daily.reduce((s, d) => s + d.conversions, 0));
</script>

<main class="max-w-5xl mx-auto px-6 py-10 space-y-6">
	<div class="flex flex-wrap items-center justify-between gap-4">
		<div>
			<div class="text-xs font-mono text-[#0194F3] font-bold">Kode Referral: {data.affiliate.code} ({data.affiliate.rateBps / 100}%)</div>
			<h1 class="text-2xl font-bold text-slate-900">Dashboard Komisi Kreator</h1>
		</div>
		<div class="flex gap-2 text-xs">
			<a href="/api/creator/commissions/export" class="px-4 py-2 rounded-xl border border-slate-200 font-semibold hover:bg-slate-50">Ekspor CSV</a>
			<a href="/creator/withdrawals/new" class="px-4 py-2 rounded-xl bg-[#0194F3] text-white font-bold hover:bg-[#007CE8]">Tarik Komisi →</a>
		</div>
	</div>

	<div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
		<div class="bg-white border border-slate-200 rounded-2xl p-5">
			<div class="text-xs text-slate-500">Saldo Tersedia (SUM Ledger)</div>
			<div class="text-2xl font-extrabold font-mono text-[#0194F3] mt-1">Rp {data.availableBalance.toLocaleString('id-ID')}</div>
		</div>
		<div class="bg-white border border-slate-200 rounded-2xl p-5">
			<div class="text-xs text-slate-500">Klik Link Referral (Harian)</div>
			<div class="text-2xl font-extrabold font-mono text-slate-900 mt-1">{totalClicks}</div>
		</div>
		<div class="bg-white border border-slate-200 rounded-2xl p-5">
			<div class="text-xs text-slate-500">Konversi Order Settled</div>
			<div class="text-2xl font-extrabold font-mono text-emerald-600 mt-1">{totalConv}</div>
		</div>
	</div>

	<form method="GET" class="flex flex-wrap items-center gap-2 text-xs">
		<input type="date" name="from" value={data.from} class="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2" />
		<span class="text-slate-400">s/d</span>
		<input type="date" name="to" value={data.to} class="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2" />
		<button type="submit" class="px-4 py-2 rounded-xl bg-slate-900 text-white font-semibold cursor-pointer">Filter Tanggal</button>
		<a href="/creator/withdrawals" class="ml-auto text-[#0194F3] font-bold hover:underline">Riwayat Pencairan →</a>
	</form>

	<div class="bg-white border border-slate-200 rounded-2xl overflow-hidden">
		<div class="px-5 py-3 border-b border-slate-100 text-xs font-bold uppercase text-slate-500">Append-Only Commission Ledger</div>
		<div class="divide-y divide-slate-100 text-xs">
			{#each data.ledger as row}
				<div class="px-5 py-3 flex items-center justify-between">
					<div>
						<span class="font-mono font-bold uppercase text-[#0194F3]">{row.kind}</span>
						<span class="text-slate-500 ml-2 font-mono">{row.ref}</span>
					</div>
					<span class="font-mono font-bold {row.amount >= 0 ? 'text-emerald-600' : 'text-red-600'}">
						{row.amount >= 0 ? '+' : ''}Rp {row.amount.toLocaleString('id-ID')}
					</span>
				</div>
			{/each}
		</div>
	</div>
</main>
