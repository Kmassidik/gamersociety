<script lang="ts">
	import type { PageData } from './$types';
	let { data }: { data: PageData } = $props();
</script>

<main class="max-w-lg mx-auto px-6 py-10">
	<div class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
		<div class="text-center pb-4 border-b border-dashed border-slate-200">
			<div class="text-xs font-bold text-emerald-600 uppercase">Pencairan Berhasil</div>
			<h1 class="text-xl font-extrabold font-mono text-slate-900 mt-1">{data.withdrawal.reference}</h1>
		</div>
		<div class="space-y-2 text-xs">
			<div class="flex justify-between"><span class="text-slate-500">Tujuan</span><span class="font-semibold">{data.withdrawal.bankOrEwallet} · {data.withdrawal.accountNo}</span></div>
			<div class="flex justify-between"><span class="text-slate-500">Atas Nama</span><span class="font-semibold">{data.withdrawal.accountHolder}</span></div>
			<div class="flex justify-between"><span class="text-slate-500">Kanal</span><span class="uppercase font-semibold">{data.withdrawal.channel}</span></div>
			<div class="flex justify-between"><span class="text-slate-500">Biaya Layanan</span><span class="font-mono">Rp {data.withdrawal.fee.toLocaleString('id-ID')}</span></div>
			<div class="flex justify-between font-bold text-sm pt-2 border-t border-slate-200"><span>Total Dicairkan</span><span class="font-mono text-[#0194F3]">Rp {data.withdrawal.amount.toLocaleString('id-ID')}</span></div>
		</div>
		<button type="button" onclick={() => window.print()} class="w-full py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold cursor-pointer">
			Cetak / Simpan Bukti PDF
		</button>
	</div>
</main>
