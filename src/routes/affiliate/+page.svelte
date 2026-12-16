<script lang="ts">
	import type { ActionData, PageData } from './$types';
	let { data, form }: { data: PageData; form: ActionData } = $props();
</script>

<svelte:head>
	<title>Program Affiliate &amp; KYC Merchant — GamerSociety.id</title>
</svelte:head>

<main class="max-w-5xl mx-auto px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
	<section class="lg:col-span-6 space-y-5">
		<div class="flex items-center gap-3">
			<img src="/assets/icons/aff-megaphone.webp" alt="Affiliate" loading="lazy" decoding="async" class="w-12 h-12 object-contain" />
			<span class="px-3 py-1 rounded-full bg-[#ECF8FF] text-[#01204F] text-xs font-bold">Program Affiliate &amp; Merchant</span>
		</div>
		<h1 class="text-3xl font-extrabold text-[#01204F] tracking-tight">Ubah Konten Game Jadi Komisi s/d 10%</h1>
		<p class="text-sm text-slate-600">
			Daftarkan akun Kreator / Merchant dengan verifikasi KYC (NIK 16-digit / NPWP sesuai PMK 136/2023 &amp; PPh 21 PMK 168/2023). Data identitas dienkripsi dengan standar Post-Quantum (ML-KEM-768 + AES-256-GCM).
		</p>
		<div class="grid grid-cols-2 gap-3 text-xs">
			<div class="p-4 rounded-xl bg-slate-50 border border-slate-200">
				<div class="font-bold text-[#01204F]">Starter Tier</div>
				<div class="text-xl font-extrabold mt-1">5%</div>
				<div class="text-slate-500 mt-0.5">Otomatis setelah KYC disetujui</div>
			</div>
			<div class="p-4 rounded-xl bg-[#ECF8FF] border border-[#0184F3]/30">
				<div class="font-bold text-[#01204F]">Pro Partner</div>
				<div class="text-xl font-extrabold mt-1">10%</div>
				<div class="text-slate-500 mt-0.5">PPh 21 2.5% (dengan NIK/NPWP)</div>
			</div>
		</div>
	</section>

	<section class="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
		<h2 class="text-base font-extrabold text-[#01204F]">Registrasi &amp; KYC Merchant / Kreator</h2>

		{#if data.kycRequired}
			<div class="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 font-medium">
				Untuk membuka Dashboard Kreator, selesaikan pendaftaran KYC di bawah dan tunggu persetujuan Admin.
			</div>
		{/if}

		{#if data.merchant?.kyc_status === 'approved'}
			<div class="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 space-y-2">
				<div class="font-bold">KYC Disetujui ({data.merchant.store_name})</div>
				<a href="/creator/commissions" class="inline-block px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold">Buka Dashboard Kreator →</a>
			</div>
		{:else if data.merchant?.kyc_status === 'pending_kyc' || form?.submitted}
			<div class="p-4 rounded-xl bg-blue-50 border border-blue-200 text-xs text-[#01204F] space-y-1">
				<div class="font-bold">Pengajuan KYC Sedang Ditinjau Admin</div>
				<p class="text-slate-600">Data NIK &amp; rekeningmu sudah dienkripsi aman. Setelah disetujui di Admin Portal, Dashboard Kreator langsung terbuka.</p>
			</div>
		{:else}
			{#if form?.error}
				<div class="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">{form.error}</div>
			{/if}
			{#if !data.isLoggedIn}
				<div class="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-3">
					<p class="text-slate-600">Masuk dengan akun Google atau Email terlebih dahulu untuk mengajukan KYC Merchant/Kreator.</p>
					<a href="/login?next=/affiliate" class="inline-block px-4 py-2 rounded-xl bg-[#01204F] text-white font-bold">Masuk untuk Daftar →</a>
				</div>
			{:else}
				<form method="POST" action="?/submitKyc" class="space-y-3 text-xs">
					<input name="store_name" required placeholder="Nama Brand / Kanal Kreator" class="w-full rounded-xl bg-slate-50 border border-slate-200 p-2.5" />
					<input name="tax_id" required minlength="16" maxlength="16" inputmode="numeric" placeholder="NIK 16 Digit / NPWP Badan (PMK 136/2023)" class="w-full rounded-xl bg-slate-50 border border-slate-200 p-2.5 font-mono" />
					<div class="grid grid-cols-2 gap-2.5">
						<select name="bank_code" class="rounded-xl bg-slate-50 border border-slate-200 p-2.5">
							<option value="BCA">BCA</option>
							<option value="MANDIRI">Mandiri</option>
							<option value="BRI">BRI</option>
							<option value="BNI">BNI</option>
							<option value="DANA">DANA</option>
							<option value="GOPAY">GoPay</option>
						</select>
						<input name="account_no" required inputmode="numeric" placeholder="Nomor Rekening / E-Wallet" class="rounded-xl bg-slate-50 border border-slate-200 p-2.5 font-mono" />
					</div>
					<input name="account_holder" required placeholder="Nama Pemilik Rekening (sesuai KTP)" class="w-full rounded-xl bg-slate-50 border border-slate-200 p-2.5" />
					<div class="rounded-xl bg-slate-50 border border-slate-200 p-3 text-[11px] text-slate-600 leading-relaxed space-y-1">
						<div class="font-bold text-[#01204F]">Kenapa kami meminta NIK 16 Digit / NPWP?</div>
						<p>
							Sesuai aturan pajak Indonesia (<strong>PMK 136/2023</strong> &amp; <strong>PMK 168/2023</strong>), komisi kreator/affiliate dikenakan PPh 21 sebesar <strong>2,5%</strong> jika mencantumkan NIK/NPWP (atau 3% jika tidak), dan kami menerbitkan bukti potong (e-Bupot) untuk SPT Tahunanmu. Data NIK &amp; rekeningmu dienkripsi secara aman (Post-Quantum ML-KEM-768 + AES-256-GCM) dan tidak pernah disimpan dalam bentuk teks biasa.
						</p>
					</div>
					<button type="submit" class="w-full py-3 rounded-xl bg-[#01204F] hover:bg-[#022d6e] text-white font-bold cursor-pointer">
						Kirim Pengajuan KYC (Terenkripsi PQC)
					</button>
				</form>
			{/if}
		{/if}
	</section>
</main>
