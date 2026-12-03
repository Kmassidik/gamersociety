<script lang="ts">
	import { page } from '$app/stores';
</script>

<main class="max-w-xl mx-auto px-6 py-20 text-center space-y-4">
	<div class="text-xs font-mono font-bold text-[#0194F3]">HTTP {$page.status}</div>
	<h1 class="text-2xl font-bold text-slate-900">{$page.error?.message ?? 'Halaman tidak ditemukan'}</h1>
	<a href="/" class="inline-block px-5 py-2.5 rounded-full bg-[#0194F3] text-white text-xs font-semibold hover:bg-[#007CE8]">
		Kembali ke Beranda
	</a>
</main>
