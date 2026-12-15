<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { onMount } from 'svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	onMount(() => {
		const isLive = () =>
			data.order.status === 'pending' || data.order.status === 'paid' || data.order.status === 'processing';
		if (!isLive()) return;
		const timer = setInterval(() => {
			if (isLive()) void invalidateAll();
			else clearInterval(timer);
		}, 4000);
		return () => clearInterval(timer);
	});
</script>

<svelte:head>
	<title>Pesanan {data.order.id} — GamerSociety.id</title>
</svelte:head>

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
			<div class="rounded-xl bg-blue-50 border border-blue-200 p-4 text-xs text-slate-700 flex items-center justify-between gap-3">
				<div>
					<div class="font-bold text-[#01204F]">Menunggu Pembayaran ({data.order.paymentMethod})</div>
					<div class="text-slate-600 mt-0.5">Status diperbarui otomatis setiap 4 detik setelah pembayaran terkonfirmasi.</div>
				</div>
				<a href="/" class="px-4 py-2 rounded-xl bg-[#01204F] text-white font-bold shrink-0">Kembali</a>
			</div>
		{:else if data.order.status === 'paid' || data.order.status === 'processing'}
			<div class="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-xs text-emerald-800">
				Pembayaran diterima. Sistem sedang memproses pengiriman otomatis ke akun Anda...
			</div>
		{:else if data.order.status === 'failed' || data.order.status === 'refunded'}
			<a href="https://wa.me/6281234567890?text=Halo%20CS%20GamerSociety,%20bantu%20cek%20pesanan%20{data.order.id}" target="_blank" rel="noreferrer" class="inline-block px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold">
				Hubungi WhatsApp Support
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
