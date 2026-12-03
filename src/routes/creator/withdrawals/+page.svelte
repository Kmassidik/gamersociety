<script lang="ts">
	import type { PageData } from './$types';
	let { data }: { data: PageData } = $props();
</script>

<main class="max-w-4xl mx-auto px-6 py-10 space-y-6">
	<div class="flex items-center justify-between">
		<h1 class="text-2xl font-bold text-slate-900">Riwayat Pencairan Komisi</h1>
		<a href="/creator/withdrawals/new" class="px-4 py-2 rounded-xl bg-[#0194F3] text-white text-xs font-bold">+ Tarik Komisi</a>
	</div>

	{#if data.withdrawals.length === 0}
		<div class="bg-slate-50 border border-slate-200 rounded-2xl p-8 text-center text-xs text-slate-500">
			Belum ada pencairan. Klik <strong>Tarik Komisi</strong> untuk mencoba alur PIN 6-digit.
		</div>
	{:else}
		<div class="space-y-3">
			{#each data.withdrawals as w}
				<a href="/creator/withdrawals/{w.id}" class="block bg-white border border-slate-200 hover:border-[#0194F3] rounded-2xl p-4 text-xs flex items-center justify-between">
					<div>
						<div class="font-mono font-bold text-[#0194F3]">{w.reference}</div>
						<div class="text-slate-700 font-semibold mt-0.5">{w.bankOrEwallet} · {w.accountNo} ({w.accountHolder})</div>
					</div>
					<div class="text-right">
						<div class="font-mono font-bold text-slate-900">Rp {w.amount.toLocaleString('id-ID')}</div>
						<div class="text-[11px] text-emerald-600 uppercase font-bold">{w.status}</div>
					</div>
				</a>
			{/each}
		</div>
	{/if}
</main>
