<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
	let busy = $state(false);

	async function triggerWebhook(status: 'PAID' | 'TIMEOUT_REFUND') {
		busy = true;
		try {
			await fetch('/api/webhooks/xendit', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ external_id: data.order.id, id: data.order.xenditInvoiceId, status })
			});
			await invalidateAll();
		} finally {
			busy = false;
		}
	}
</script>

<main class="max-w-2xl mx-auto px-6 py-10 space-y-6">
	<div class="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5">
		<div class="flex items-start justify-between">
			<div>
				<div class="text-xs font-mono text-slate-500">{data.order.id}</div>
				<h1 class="text-lg font-bold text-slate-900 mt-0.5">{data.order.productName}</h1>
			</div>
			<span class="px-3 py-1 rounded-full text-xs font-bold uppercase {data.order.status === 'success'
				? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
				: data.order.status === 'failed' || data.order.status === 'refunded'
					? 'bg-red-50 text-red-700 border border-red-200'
					: 'bg-blue-50 text-[#0194F3] border border-blue-200'}">
				{data.order.status}
			</span>
		</div>

		<div class="grid grid-cols-2 gap-3 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200">
			<div>
				<span class="text-slate-500">Target</span>
				<div class="font-mono font-semibold text-slate-900 mt-0.5">
					{data.order.targetId}{data.order.targetZone ? ` (${data.order.targetZone})` : ''}
				</div>
			</div>
			<div>
				<span class="text-slate-500">Total Bayar</span>
				<div class="font-mono font-bold text-[#FF5E1F] mt-0.5">
					Rp {data.order.totalPrice.toLocaleString('id-ID')} ({data.order.paymentMethod})
				</div>
			</div>
			{#if data.order.snReceipt}
				<div class="col-span-2 pt-2 border-t border-slate-200">
					<span class="text-slate-500">SN / Bukti Pengiriman</span>
					<div class="font-mono font-bold text-emerald-700 mt-0.5">{data.order.snReceipt}</div>
				</div>
			{/if}
		</div>

		{#if data.order.status === 'pending'}
			<button type="button" disabled={busy} onclick={() => triggerWebhook('PAID')} class="px-5 py-2.5 rounded-xl bg-[#0194F3] hover:bg-[#007CE8] text-white text-xs font-bold cursor-pointer">
				{busy ? 'Memproses...' : 'Simulasikan Webhook Xendit PAID (Sandbox)'}
			</button>
		{:else if data.order.status === 'paid'}
			<div class="flex flex-wrap items-center gap-3">
				<a href="/admin" class="px-4 py-2 rounded-xl bg-[#0194F3] text-white text-xs font-bold">Fulfill di /admin →</a>
				<button type="button" disabled={busy} onclick={() => triggerWebhook('TIMEOUT_REFUND')} class="px-4 py-2 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold cursor-pointer">
					Simulasikan Timeout &gt;15m (Auto-Refund)
				</button>
			</div>
		{:else if data.order.status === 'failed' || data.order.status === 'refunded'}
			<a href="https://wa.me/6281234567890" target="_blank" rel="noreferrer" class="inline-block px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold">
				Kirim Bukti ke WhatsApp Support
			</a>
		{/if}

		<div class="pt-4 border-t border-slate-100 space-y-2">
			<div class="text-xs font-bold text-slate-500 uppercase">Audit Trail (Append-Only)</div>
			{#each data.order.events as ev}
				<div class="text-xs flex items-center justify-between bg-slate-50 px-3 py-2 rounded-lg border border-slate-200/70">
					<span class="font-mono font-semibold text-[#0194F3]">{ev.type}</span>
					<span class="text-slate-600">{ev.detail}</span>
				</div>
			{/each}
		</div>
	</div>
</main>
