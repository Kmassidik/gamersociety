<script lang="ts">
	import type { ActionData, PageData } from './$types';
	let { data, form }: { data: PageData; form: ActionData } = $props();
</script>

<main class="max-w-4xl mx-auto px-6 py-10 space-y-8">
	<div class="flex items-center justify-between">
		<div class="flex items-center gap-3">
			<img src="/assets/icons/payout-coins.webp" alt="Pencairan" loading="lazy" decoding="async" class="w-11 h-11 object-contain" />
			<h1 class="text-2xl font-bold text-slate-900">Pencairan &amp; Rekening Komisi</h1>
		</div>
		<a href="/creator/withdrawals/new" class="px-4 py-2 rounded-xl bg-[#0194F3] text-white text-xs font-bold">+ Tarik Komisi</a>
	</div>

	{#if form?.error}
		<div class="rounded-xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-xs text-rose-700 font-semibold">{form.error}</div>
	{/if}

	<section class="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
		<h2 class="text-sm font-bold text-slate-900">Rekening / E-Wallet Tersimpan ({data.accounts.length})</h2>
		<div class="space-y-2">
			{#each data.accounts as acc}
				<div class="flex items-center justify-between rounded-xl bg-slate-50 border border-slate-200 px-4 py-3 text-xs">
					<div>
						<span class="font-bold text-slate-900">{acc.bankOrEwallet}</span>
						<span class="font-mono text-slate-600 ml-2">{acc.accountNo}</span>
						<span class="text-slate-500 ml-2">a.n. {acc.accountHolder}</span>
					</div>
					<form method="POST" action="?/deleteAccount">
						<input type="hidden" name="id" value={acc.id} />
						<button type="submit" class="text-rose-600 hover:underline font-semibold cursor-pointer">Hapus</button>
					</form>
				</div>
			{/each}
		</div>

		<form method="POST" action="?/addAccount" class="grid sm:grid-cols-4 gap-2 pt-2 border-t border-slate-100 text-xs">
			<select name="method" class="rounded-xl bg-slate-50 border border-slate-200 p-2.5">
				<option value="bank">Bank</option>
				<option value="ewallet">E-Wallet</option>
			</select>
			<input name="bankOrEwallet" required placeholder="BCA / Mandiri / DANA" class="rounded-xl bg-slate-50 border border-slate-200 p-2.5" />
			<input name="accountNo" required placeholder="Nomor Rekening / HP" class="rounded-xl bg-slate-50 border border-slate-200 p-2.5" />
			<input name="accountHolder" required placeholder="Nama Pemilik (KYC)" class="rounded-xl bg-slate-50 border border-slate-200 p-2.5" />
			<button type="submit" class="sm:col-span-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold cursor-pointer">
				+ Tambah Rekening Pencairan
			</button>
		</form>
	</section>

	<section class="space-y-3">
		<h2 class="text-sm font-bold text-slate-900">Riwayat Pencairan</h2>
		{#if data.withdrawals.length === 0}
			<div class="bg-slate-50 border border-slate-200 rounded-2xl p-8 text-center text-xs text-slate-500">
				Belum ada pencairan. Klik <strong>Tarik Komisi</strong> untuk mencoba alur PIN 6-digit.
			</div>
		{:else}
			<div class="space-y-3">
				{#each data.withdrawals as w}
					<a href="/creator/withdrawals/{w.id}" class="bg-white border border-slate-200 hover:border-[#0194F3] rounded-2xl p-4 text-xs flex items-center justify-between">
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
	</section>
</main>
