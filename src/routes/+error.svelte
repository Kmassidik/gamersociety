<script lang="ts">
	import { page } from '$app/state';
</script>

<svelte:head>
	<title>{page.status} — GamerSociety.id</title>
</svelte:head>

<main class="max-w-lg mx-auto px-6 py-16 text-center space-y-5">
	<img
		src="/assets/error-mascot.svg"
		alt="GamerSociety Mascot"
		class="w-48 h-40 mx-auto object-contain"
	/>
	<div class="inline-flex items-center px-3 py-1 rounded-full bg-[#01204F] text-[#03E2FB] font-mono font-extrabold text-xs tracking-wider">
		ERROR {page.status}
	</div>
	<h1 class="text-2xl font-extrabold text-[#01204F]">
		{page.status === 404 ? 'Halaman Tidak Ditemukan' : page.status === 403 ? 'Akses Ditolak' : 'Terjadi Kesalahan'}
	</h1>
	<p class="text-sm text-slate-600">{page.error?.message ?? 'Silakan kembali ke beranda dan coba lagi.'}</p>
	<div class="flex flex-wrap items-center justify-center gap-3 pt-1">
		{#if page.status === 403}
			<a href="/affiliate" class="inline-block px-5 py-2.5 rounded-xl bg-[#0184F3] hover:bg-[#0066E5] text-white text-sm font-bold">
				Ajukan KYC Merchant / Kreator →
			</a>
		{/if}
		<a href="/" class="inline-block px-5 py-2.5 rounded-xl bg-[#01204F] hover:bg-[#022d6e] text-white text-sm font-bold">
			Kembali ke Beranda
		</a>
	</div>
</main>
