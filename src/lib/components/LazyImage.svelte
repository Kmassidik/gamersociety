<script lang="ts">
	let {
		src,
		alt,
		class: className = '',
		eager = false
	}: {
		src: string;
		alt: string;
		class?: string;
		eager?: boolean;
	} = $props();

	let loaded = $state(false);
	let failed = $state(false);
	let imgEl: HTMLImageElement | undefined = $state();

	$effect(() => {
		if (imgEl && imgEl.complete && imgEl.naturalWidth > 0) {
			loaded = true;
		}
	});
</script>

<div class="relative overflow-hidden bg-slate-100 {className}">
	{#if !loaded && !failed}
		<div
			aria-hidden="true"
			class="absolute inset-0 animate-pulse bg-gradient-to-r from-slate-200 via-slate-100 to-slate-200"
		></div>
	{/if}

	{#if failed}
		<div class="absolute inset-0 flex items-center justify-center bg-slate-100 text-[11px] font-semibold text-slate-400">
			No Image
		</div>
	{:else}
		<img
			bind:this={imgEl}
			{src}
			{alt}
			loading={eager ? 'eager' : 'lazy'}
			decoding="async"
			onload={() => (loaded = true)}
			onerror={() => {
				failed = true;
				loaded = true;
			}}
			class="w-full h-full object-cover transition-opacity duration-300 {loaded ? 'opacity-100' : 'opacity-0'}"
		/>
	{/if}
</div>
