<script lang="ts">
	import type { ActionData, PageData } from './$types';
	let { data, form }: { data: PageData; form: ActionData } = $props();
</script>

<main class="max-w-5xl mx-auto px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
	<section class="lg:col-span-6 space-y-5">
		<div class="flex items-center gap-3">
			<img src="/assets/icons/aff-megaphone.webp" alt="Affiliate" loading="lazy" decoding="async" class="w-12 h-12 object-contain" />
			<span class="px-3 py-1 rounded-full bg-[#ECF8FF] text-[#0194F3] text-xs font-bold">Program Affiliate Kreator</span>
		</div>
		<h1 class="text-3xl font-bold text-slate-900 tracking-tight">Ubah Konten Game Jadi Komisi s/d 10%</h1>
		<p class="text-sm text-slate-600">Bagikan link referral unikmu. Setiap top up yang settled otomatis masuk ke append-only commission ledger dan bisa dicairkan via Xendit Payouts.</p>
		<div class="grid grid-cols-2 gap-3 text-xs">
			<div class="p-4 rounded-xl bg-slate-50 border border-slate-200">
				<div class="font-bold text-[#0194F3]">Starter Tier</div>
				<div class="text-xl font-extrabold mt-1">5%</div>
				<div class="text-slate-500 mt-0.5">Otomatis saat daftar</div>
			</div>
			<div class="p-4 rounded-xl bg-[#ECF8FF] border border-[#0194F3]/30">
				<div class="font-bold text-[#0194F3]">Pro Partner</div>
				<div class="text-xl font-extrabold mt-1">10%</div>
				<div class="text-slate-500 mt-0.5">Diatur admin per akun</div>
			</div>
		</div>
		<a href="/creator/commissions" class="inline-block text-xs font-bold text-[#0194F3] hover:underline">Buka Dashboard Komisi Demo (DINDA10) →</a>
	</section>

	<section class="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
		<h2 class="text-base font-bold">Daftar Affiliate Baru</h2>
		{#if form?.error}
			<div class="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">{form.error}</div>
		{/if}
		{#if form?.joined}
			<div class="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 space-y-1">
				<div class="font-bold">Pendaftaran Berhasil!</div>
				<div>Kode Referral: <strong class="font-mono">{form.code}</strong></div>
				<div>Link: <a href="/r/{form.code}" class="underline font-mono">/r/{form.code}</a></div>
			</div>
		{/if}
		<form method="POST" action="?/join" class="space-y-3 text-xs">
			<input name="name" required placeholder="Nama Kreator" class="w-full rounded-xl bg-slate-50 border border-slate-200 p-2.5" />
			<input name="handle" required placeholder="Handle (mis. rangygaming)" class="w-full rounded-xl bg-slate-50 border border-slate-200 p-2.5 font-mono" />
			<input name="channel" required placeholder="Kanal Konten (TikTok / YouTube / Twitch)" class="w-full rounded-xl bg-slate-50 border border-slate-200 p-2.5" />
			<input name="pin" required maxlength="6" placeholder="PIN Keamanan 6-digit (untuk tarik dana)" class="w-full rounded-xl bg-slate-50 border border-slate-200 p-2.5 font-mono" />
			<button type="submit" class="w-full py-3 rounded-xl bg-[#0194F3] hover:bg-[#007CE8] text-white font-bold cursor-pointer">
				Buat Kode Referral
			</button>
		</form>
		<div class="pt-3 border-t border-slate-100 text-[11px] text-slate-500">
			Affiliate aktif: {data.affiliates.map((a) => a.code).join(', ')}
		</div>
	</section>
</main>
