<script lang="ts">
	import type { ActionData, PageData } from './$types';

	let { data, form }: { data: PageData; form: ActionData } = $props();
	let mode = $state<'login' | 'signup'>('login');
	let showPassword = $state(false);
</script>

<svelte:head>
	<title>{mode === 'login' ? 'Masuk' : 'Daftar'} — GamerSociety.id</title>
</svelte:head>

<main class="min-h-screen bg-gradient-to-br from-[#01204F] via-[#063273] to-[#01204F] flex items-center justify-center px-4 py-10">
	<div class="w-full max-w-md bg-white rounded-2xl p-8 shadow-2xl space-y-6">
		<div class="flex flex-col items-center text-center space-y-3">
			<a href="/" class="inline-flex items-center gap-2.5 group">
				<span class="w-11 h-11 rounded-xl bg-slate-50 border border-slate-200 p-1.5 flex items-center justify-center">
					<img src="/assets/logo-mark.webp" alt="Gamer Society" class="w-full h-full object-contain" />
				</span>
				<span class="flex flex-col text-left leading-[1.02] font-extrabold" style="font-family: var(--font-heading);">
					<span class="text-[19px] tracking-[0.08em] text-[#01204F]">Gamer</span>
					<span class="text-[19px] tracking-[0.04em] text-[#0284C7]">Society</span>
				</span>
			</a>
			<div>
				<h1 class="text-xl font-extrabold text-[#01204F]">
					{mode === 'login' ? 'Masuk ke Akun Anda' : 'Daftar Akun Baru'}
				</h1>
				<p class="text-xs text-slate-500 mt-1">Top up instan, pantau pesanan, dan kelola komisi kreator.</p>
			</div>
		</div>

		{#if !data.supabaseConfigured}
			<div class="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-800">
				Supabase Auth belum dikonfigurasi (`PUBLIC_SUPABASE_URL` & `PUBLIC_SUPABASE_ANON_KEY`).
			</div>
		{/if}

		{#if form?.error}
			<div class="rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-700 font-medium">{form.error}</div>
		{/if}
		{#if form?.success}
			<div class="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-700 font-medium">{form.success}</div>
		{/if}

		<form method="POST" action="?/google">
			<button
				type="submit"
				class="w-full py-2.5 px-4 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-800 text-sm font-bold flex items-center justify-center gap-2.5 transition cursor-pointer"
			>
				<svg class="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
					<path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
					<path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
					<path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
					<path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
				</svg>
				<span>Lanjutkan dengan Google</span>
			</button>
		</form>

		<div class="relative flex items-center">
			<div class="flex-grow border-t border-slate-200"></div>
			<span class="px-3 text-[11px] font-semibold text-slate-400">ATAU DENGAN EMAIL</span>
			<div class="flex-grow border-t border-slate-200"></div>
		</div>

		<form method="POST" action="?/{mode}" class="space-y-3.5">
			<div>
				<label for="email" class="block text-xs font-bold text-slate-700 mb-1">Email</label>
				<div class="relative">
					<svg class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
						<rect width="20" height="16" x="2" y="4" rx="2" />
						<path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
					</svg>
					<input id="email" name="email" type="email" required placeholder="nama@email.com" class="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#01204F]" />
				</div>
			</div>
			<div>
				<label for="password" class="block text-xs font-bold text-slate-700 mb-1">Password</label>
				<div class="relative">
					<svg class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
						<rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
						<path d="M7 11V7a5 5 0 0 1 10 0v4" />
					</svg>
					<input id="password" name="password" type={showPassword ? 'text' : 'password'} required minlength="8" placeholder="Minimal 8 karakter" class="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#01204F]" />
					<button
						type="button"
						onclick={() => (showPassword = !showPassword)}
						aria-label={showPassword ? 'Sembunyikan password' : 'Lihat password'}
						class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
					>
						{#if showPassword}
							<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
								<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
								<path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
								<line x1="1" y1="1" x2="23" y2="23" />
							</svg>
						{:else}
							<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
								<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
								<circle cx="12" cy="12" r="3" />
							</svg>
						{/if}
					</button>
				</div>
			</div>
			<button type="submit" class="w-full py-2.5 rounded-xl bg-[#01204F] hover:bg-[#022d6e] text-white text-sm font-bold transition cursor-pointer">
				{mode === 'login' ? 'Masuk' : 'Daftar Sekarang'}
			</button>
		</form>

		<div class="flex items-center justify-between pt-2 border-t border-slate-100 text-xs text-slate-500">
			<a href="/" class="hover:text-[#01204F] font-semibold">← Beranda</a>
			<div>
				{#if mode === 'login'}
					Belum punya akun?
					<button type="button" onclick={() => (mode = 'signup')} class="font-bold text-[#01204F] hover:underline cursor-pointer">Daftar</button>
				{:else}
					Sudah punya akun?
					<button type="button" onclick={() => (mode = 'login')} class="font-bold text-[#01204F] hover:underline cursor-pointer">Masuk</button>
				{/if}
			</div>
		</div>
	</div>
</main>
