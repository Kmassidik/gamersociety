<script lang="ts">
	import type { PageData } from './$types';
	let { data }: { data: PageData } = $props();
</script>

<main class="max-w-5xl mx-auto px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
	<section class="lg:col-span-6 space-y-6">
		<form method="POST" action="?/updateProfile" class="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
			<h1 class="text-base font-bold">Profil &amp; Pengaturan Akun</h1>
			<label class="block space-y-1 text-xs">
				<span class="font-semibold text-slate-600">Nama Tampilan</span>
				<input name="name" value={data.profile.name} class="w-full rounded-xl bg-slate-50 border border-slate-200 p-2.5" />
			</label>
			<label class="block space-y-1 text-xs">
				<span class="font-semibold text-slate-600">Bio</span>
				<textarea name="bio" rows="3" class="w-full rounded-xl bg-slate-50 border border-slate-200 p-2.5">{data.profile.bio}</textarea>
			</label>
			<button type="submit" class="px-5 py-2 rounded-xl bg-[#0194F3] text-white text-xs font-bold cursor-pointer">Simpan Profil</button>
		</form>

		<form method="POST" action="?/changePin" class="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
			<h2 class="text-sm font-bold">Keamanan PIN 6-Digit (Pencairan Komisi)</h2>
			<input name="pin" maxlength="6" placeholder="PIN baru 6 digit (default: 123456)" class="w-full rounded-xl bg-slate-50 border border-slate-200 p-2.5 text-xs font-mono" />
			<button type="submit" class="px-5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold cursor-pointer">Perbarui PIN</button>
		</form>

		<div class="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
			<h2 class="text-sm font-bold">Sesi Aktif ({data.profile.sessions.length})</h2>
			{#each data.profile.sessions as s}
				<div class="flex items-center justify-between text-xs bg-slate-50 p-3 rounded-xl border border-slate-200">
					<span>{s.device}</span>
					<form method="POST" action="?/revokeSession">
						<input type="hidden" name="sessionId" value={s.id} />
						<button type="submit" class="text-red-600 font-semibold hover:underline cursor-pointer">Cabut</button>
					</form>
				</div>
			{/each}
		</div>
	</section>

	<section class="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 space-y-4 h-fit">
		<h2 class="text-base font-bold">Riwayat Pesanan Saya ({data.orders.length})</h2>
		<div class="space-y-2.5">
			{#each data.orders as o}
				<a href="/orders/{o.id}" class="block p-3.5 rounded-xl bg-slate-50 hover:bg-[#ECF8FF] border border-slate-200 text-xs">
					<div class="flex justify-between font-bold">
						<span class="font-mono text-[#0194F3]">{o.id}</span>
						<span class="uppercase">{o.status}</span>
					</div>
					<div class="text-slate-900 font-semibold mt-1">{o.productName}</div>
					<div class="text-slate-500 font-mono mt-0.5">Rp {o.totalPrice.toLocaleString('id-ID')}</div>
				</a>
			{/each}
		</div>
	</section>
</main>
