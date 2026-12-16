<script lang="ts">
	const faqs = [
		{
			q: 'Berapa lama proses top up game di GamerSociety.id?',
			a: 'Proses top up berjalan otomatis 24/7 dan rata-rata masuk dalam 5–30 detik setelah pembayaran terkonfirmasi oleh Mayar.'
		},
		{
			q: 'Bagaimana jika pesanan gagal atau belum masuk lebih dari 15 menit?',
			a: 'Sistem menyediakan garansi auto-refund otomatis jika pesanan gagal diproses oleh supplier, atau kamu bisa langsung buat Tiket Bantuan di menu Akun Saya.'
		},
		{
			q: 'Apakah saya harus login untuk melakukan top up?',
			a: 'Tidak wajib. Kamu bisa langsung checkout sebagai Guest, atau masuk 1-klik dengan Google untuk menyimpan riwayat pesanan dan mendapatkan promo member.'
		},
		{
			q: 'Bagaimana cara mendaftar menjadi Affiliate / Merchant?',
			a: 'Masuk ke akunmu lalu buka halaman Affiliate untuk mengajukan KYC (NIK 16 digit / NPWP & rekening payout). Setelah disetujui Admin, Dashboard Kreator langsung aktif.'
		}
	];
</script>

<svelte:head>
	<title>FAQ &amp; Pusat Bantuan — GamerSociety.id</title>
	<meta name="description" content="Pertanyaan umum seputar top up game instan, pembayaran Mayar, garansi auto-refund, dan program Affiliate GamerSociety.id." />
</svelte:head>

<main class="max-w-3xl mx-auto px-6 py-12 space-y-6">
	<div>
		<h1 class="text-2xl font-extrabold text-[#01204F]">Pusat Bantuan &amp; FAQ</h1>
		<p class="text-xs text-slate-500 mt-1">Jawaban cepat untuk transaksi top up, refund, dan program kreator.</p>
	</div>
	<div class="space-y-3">
		{#each faqs as item}
			<details class="bg-white border border-slate-200 rounded-2xl p-5 group">
				<summary class="font-bold text-sm text-[#01204F] cursor-pointer list-none flex items-center justify-between gap-4">
					<span>{item.q}</span>
					<span class="text-slate-400 group-open:rotate-180 transition-transform">▾</span>
				</summary>
				<p class="text-xs text-slate-600 mt-3 leading-relaxed">{item.a}</p>
			</details>
		{/each}
	</div>
</main>
