<script lang="ts">
	import type { ActionData, PageData } from './$types';

	let { data, form }: { data: PageData; form: ActionData } = $props();
	let mode = $state<'login' | 'signup'>('login');
</script>

<svelte:head>
	<title>{mode === 'login' ? 'Masuk' : 'Daftar'} — GamerSociety.id</title>
</svelte:head>

<main class="max-w-md mx-auto px-6 py-14">
	<div class="bg-white border border-slate-200 rounded-2xl p-7 shadow-sm space-y-5">
		<div class="text-center space-y-1">
			<h1 class="text-2xl font-extrabold text-[#01204F]">
				{mode === 'login' ? 'Masuk ke GamerSociety' : 'Daftar Akun Baru'}
			</h1>
			<p class="text-xs text-slate-500">Top up instan, pantau pesanan, dan kelola komisi kreator.</p>
		</div>

		{#if !data.supabaseConfigured}
			<div class="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-800">
				Supabase Auth belum dikonfigurasi (`PUBLIC_SUPABASE_URL` & `PUBLIC_SUPABASE_ANON_KEY`).
			</div>
		{/if}

		{#if form?.error}
			<div class="rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-700">{form.error}</div>
		{/if}
		{#if form?.success}
			<div class="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-700">{form.success}</div>
		{/if}

		<form method="POST" action="?/{mode}" class="space-y-3.5">
			<div>
				<label for="email" class="block text-xs font-bold text-slate-700 mb-1">Email</label>
				<input id="email" name="email" type="email" required placeholder="nama@email.com" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#01204F]" />
			</div>
			<div>
				<label for="password" class="block text-xs font-bold text-slate-700 mb-1">Password</label>
				<input id="password" name="password" type="password" required minlength="8" placeholder="Minimal 8 karakter" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#01204F]" />
			</div>
			<button type="submit" class="w-full py-2.5 rounded-xl bg-[#01204F] hover:bg-[#022d6e] text-white text-sm font-bold cursor-pointer">
				{mode === 'login' ? 'Masuk dengan Email' : 'Daftar Sekarang'}
			</button>
		</form>

		<div class="relative flex items-center py-1">
			<div class="flex-grow border-t border-slate-200"></div>
			<span class="px-3 text-[11px] font-semibold text-slate-400">ATAU</span>
			<div class="flex-grow border-t border-slate-200"></div>
		</div>

		<form method="POST" action="?/google">
			<button type="submit" class="w-full py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-800 text-sm font-bold cursor-pointer">
				Lanjutkan dengan Google
			</button>
		</form>

		<div class="text-center text-xs text-slate-500">
			{#if mode === 'login'}
				Belum punya akun?
				<button type="button" onclick={() => (mode = 'signup')} class="font-bold text-[#01204F] hover:underline cursor-pointer">Daftar</button>
			{:else}
				Sudah punya akun?
				<button type="button" onclick={() => (mode = 'login')} class="font-bold text-[#01204F] hover:underline cursor-pointer">Masuk</button>
			{/if}
		</div>
	</div>
</main>
