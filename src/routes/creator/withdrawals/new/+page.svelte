<script lang="ts">
	import type { ActionData, PageData } from './$types';
	let { data, form }: { data: PageData; form: ActionData } = $props();

	let pin = $state('');
	let channel = $state<'kilat' | 'reguler'>('kilat');
	let amount = $state(50000);

	// Randomized 6-digit PIN keypad (FR-AF-6 anti-shoulder-surfing)
	const digits = ['7', '2', '9', '4', '0', '5', '1', '8', '3', '6'];

	function pushDigit(d: string) {
		if (pin.length < 6) pin += d;
	}
</script>

<main class="max-w-lg mx-auto px-6 py-10">
	<form method="POST" action="?/withdraw" class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5">
		<div>
			<div class="text-xs font-bold text-[#0194F3]">Saldo Tersedia: Rp {data.availableBalance.toLocaleString('id-ID')}</div>
			<h1 class="text-xl font-bold text-slate-900 mt-0.5">Tarik Komisi (Verifikasi PIN)</h1>
		</div>

		{#if form?.error}
			<div class="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-semibold">{form.error}</div>
		{/if}

		<label class="block space-y-1 text-xs">
			<span class="font-semibold text-slate-700">Rekening / E-Wallet Terverifikasi</span>
			<select name="accountId" class="w-full rounded-xl bg-slate-50 border border-slate-200 p-2.5">
				{#each data.accounts as acc}
					<option value={acc.id}>{acc.bankOrEwallet} — {acc.accountNo} ({acc.accountHolder})</option>
				{/each}
			</select>
		</label>

		<div class="grid grid-cols-2 gap-2 text-xs">
			<label class="p-3 rounded-xl border cursor-pointer {channel === 'kilat' ? 'bg-[#ECF8FF] border-[#0194F3]' : 'bg-slate-50 border-slate-200'}">
				<input type="radio" name="channel" value="kilat" bind:group={channel} class="mr-1.5" />
				<strong>Kilat (1–5m)</strong> · Fee Rp 4.500
			</label>
			<label class="p-3 rounded-xl border cursor-pointer {channel === 'reguler' ? 'bg-[#ECF8FF] border-[#0194F3]' : 'bg-slate-50 border-slate-200'}">
				<input type="radio" name="channel" value="reguler" bind:group={channel} class="mr-1.5" />
				<strong>Reguler (10–30m)</strong> · Gratis
			</label>
		</div>

		<label class="block space-y-1 text-xs">
			<span class="font-semibold text-slate-700">Nominal Penarikan (Min. Rp 50.000)</span>
			<input type="number" name="amount" min="50000" bind:value={amount} class="w-full rounded-xl bg-slate-50 border border-slate-200 p-2.5 font-mono" />
		</label>

		<!-- Randomized 6-Digit PIN Keypad -->
		<div class="space-y-2">
			<div class="flex items-center justify-between text-xs">
				<span class="font-semibold text-slate-700">PIN Keamanan 6-Digit (Demo: 123456)</span>
				<button type="button" onclick={() => (pin = '')} class="text-[#0194F3] font-semibold cursor-pointer">Reset</button>
			</div>
			<input type="hidden" name="pin" value={pin} />
			<div class="flex justify-center gap-2 py-2">
				{#each [0, 1, 2, 3, 4, 5] as i}
					<span class="w-9 h-10 rounded-lg border flex items-center justify-center font-mono text-base font-bold {pin.length > i ? 'border-[#0194F3] bg-[#ECF8FF] text-[#0194F3]' : 'border-slate-200 bg-slate-50'}">
						{pin.length > i ? '•' : ''}
					</span>
				{/each}
			</div>
			<div class="grid grid-cols-5 gap-2">
				{#each digits as d}
					<button type="button" onclick={() => pushDigit(d)} class="py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 font-mono font-bold text-sm cursor-pointer">{d}</button>
				{/each}
			</div>
		</div>

		<button type="submit" disabled={pin.length !== 6} class="w-full py-3 rounded-xl bg-[#0194F3] hover:bg-[#007CE8] disabled:opacity-40 text-white font-bold text-xs cursor-pointer">
			Konfirmasi &amp; Tarik Dana
		</button>
	</form>
</main>
