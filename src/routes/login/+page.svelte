<script lang="ts">
	import type { ActionData, PageData } from './$types';
	let { data, form }: { data: PageData; form: ActionData } = $props();
</script>

<main class="max-w-md mx-auto px-6 py-16">
	<div class="bg-white border border-slate-200 rounded-2xl p-8 space-y-6 shadow-sm text-center">
		<div class="w-14 h-14 mx-auto rounded-2xl bg-[#01204F] p-2 flex items-center justify-center shadow-sm">
			<img src="/assets/logo-mark.webp" alt="Gamer Society" class="w-full h-full object-contain" />
		</div>
		<div class="space-y-1">
			<h1 class="text-2xl font-extrabold text-slate-900">Masuk ke Gamer Society</h1>
			<p class="text-xs text-slate-500">Top up instan, simpan riwayat pesanan, dan kumpulkan komisi kreator.</p>
		</div>

		{#if form?.error}
			<div class="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700 font-medium">{form.error}</div>
		{/if}

		{#if !data.supabaseReady}
			<div class="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-800">
				Mode mockup aktif: isi <code class="font-mono font-bold">PUBLIC_SUPABASE_URL</code> &amp; <code class="font-mono font-bold">PUBLIC_SUPABASE_ANON_KEY</code> di <code class="font-mono">.env</code> untuk mengaktifkan Google OAuth live.
			</div>
		{/if}

		<form method="POST" action="?/google">
			<button
				type="submit"
				class="w-full py-3 px-4 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 font-bold text-xs flex items-center justify-center gap-2.5 cursor-pointer transition shadow-xs"
			>
				<svg class="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
					<path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
					<path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
					<path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
					<path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
				</svg>
				Lanjutkan dengan Google
			</button>
		</form>
	</div>
</main>
