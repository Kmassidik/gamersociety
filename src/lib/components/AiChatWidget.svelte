<script lang="ts">
	import Tooltip from '$lib/components/Tooltip.svelte';

	let open = $state(false);
</script>

<div class="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2.5">
	{#if open}
		<div class="w-80 rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden text-xs">
			<div class="bg-gradient-to-r from-[#01204F] to-[#063273] px-4 py-3 text-white flex items-center justify-between">
				<div class="flex items-center gap-2">
					<span class="w-8 h-8 rounded-full bg-white p-1 flex items-center justify-center shrink-0">
						<img src="/assets/logo-mark.webp" alt="GamerSociety AI" class="w-full h-full object-contain" />
					</span>
					<div>
						<div class="font-bold text-sm leading-tight">GamerSociety AI</div>
						<div class="text-[10px] text-[#03E2FB]">Asisten Top Up &amp; Meta</div>
					</div>
				</div>
				<button
					type="button"
					aria-label="Tutup AI Chat"
					onclick={() => (open = false)}
					class="w-7 h-7 rounded-full hover:bg-white/15 flex items-center justify-center text-base cursor-pointer"
				>
					×
				</button>
			</div>
			<div class="p-4 space-y-3 bg-slate-50">
				<span class="inline-block px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-extrabold uppercase tracking-wide">
					Coming Soon
				</span>
				<p class="text-slate-600 leading-relaxed">
					Asisten AI sedang kami siapkan untuk bantu cek status pesanan, rekomendasi hero/meta build, dan cari promo top up termurah secara instan.
				</p>
			</div>
			<div class="p-3 bg-white border-t border-slate-100 flex items-center gap-2">
				<input
					disabled
					placeholder="Segera hadir..."
					class="flex-1 rounded-full bg-slate-100 px-3.5 py-2 text-xs text-slate-400 cursor-not-allowed"
				/>
				<button
					type="button"
					disabled
					class="px-3.5 py-2 rounded-full bg-slate-200 text-slate-400 font-bold text-xs cursor-not-allowed"
				>
					Kirim
				</button>
			</div>
		</div>
	{/if}

	<Tooltip text="Asisten AI untuk cek order & rekomendasi meta — segera hadir">
		<button
			type="button"
			aria-label="GamerSociety AI Chat (Coming Soon)"
			onclick={() => (open = !open)}
			class="animate-float relative flex items-center gap-2 pl-2.5 pr-4 py-2 rounded-full bg-gradient-to-r from-[#01204F] to-[#063273] hover:from-[#01183D] hover:to-[#042659] text-white shadow-xl cursor-pointer transition border border-[#03E2FB]/30"
		>
			<span class="w-7 h-7 rounded-full bg-white p-0.5 flex items-center justify-center">
				<img src="/assets/logo-mark.webp" alt="AI" class="w-full h-full object-contain" />
			</span>
			<span class="text-xs font-extrabold tracking-tight">AI Chat</span>
			<span class="px-1.5 py-0.5 rounded-full bg-[#03E2FB] text-[#01204F] text-[9px] font-extrabold leading-none">Soon</span>
		</button>
	</Tooltip>
</div>
