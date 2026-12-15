<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		text,
		position = 'top',
		children
	}: {
		text: string;
		position?: 'top' | 'bottom';
		children: Snippet;
	} = $props();

	let open = $state(false);
</script>

<span
	role="group"
	class="relative inline-flex items-center"
	onmouseenter={() => (open = true)}
	onmouseleave={() => (open = false)}
	onfocusin={() => (open = true)}
	onfocusout={() => (open = false)}
>
	{@render children()}
	{#if open}
		<span
			role="tooltip"
			class="pointer-events-none absolute left-1/2 -translate-x-1/2 z-50 w-max max-w-56 px-2.5 py-1.5 rounded-lg bg-slate-900 text-white text-[11px] font-medium leading-snug shadow-lg text-center {position === 'top'
				? 'bottom-full mb-1.5'
				: 'top-full mt-1.5'}"
		>
			{text}
		</span>
	{/if}
</span>
