<script lang="ts">
	let {
		totalItems,
		pageSize = 12,
		currentPage = $bindable(1)
	}: {
		totalItems: number;
		pageSize?: number;
		currentPage?: number;
	} = $props();

	const totalPages = $derived(Math.max(1, Math.ceil(totalItems / pageSize)));
	const startIdx = $derived(totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1);
	const endIdx = $derived(Math.min(totalItems, currentPage * pageSize));

	$effect(() => {
		if (currentPage > totalPages) currentPage = totalPages;
		if (currentPage < 1) currentPage = 1;
	});

	const pages = $derived.by(() => {
		const list: (number | '...')[] = [];
		if (totalPages <= 7) {
			for (let i = 1; i <= totalPages; i++) list.push(i);
			return list;
		}
		list.push(1);
		if (currentPage > 3) list.push('...');
		const from = Math.max(2, currentPage - 1);
		const to = Math.min(totalPages - 1, currentPage + 1);
		for (let i = from; i <= to; i++) list.push(i);
		if (currentPage < totalPages - 2) list.push('...');
		list.push(totalPages);
		return list;
	});

	function go(p: number) {
		if (p < 1 || p > totalPages || p === currentPage) return;
		currentPage = p;
	}
</script>

{#if totalItems > pageSize}
	<nav aria-label="Pagination" class="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100 text-xs">
		<span class="text-slate-500">
			Menampilkan <strong class="text-slate-800">{startIdx}–{endIdx}</strong> dari <strong class="text-slate-800">{totalItems}</strong> item
		</span>
		<div class="flex items-center gap-1">
			<button
				type="button"
				disabled={currentPage <= 1}
				onclick={() => go(currentPage - 1)}
				class="px-3 py-1.5 rounded-lg border border-slate-200 font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
			>
				← Prev
			</button>
			{#each pages as p}
				{#if p === '...'}
					<span class="px-2 text-slate-400">…</span>
				{:else}
					<button
						type="button"
						aria-current={p === currentPage ? 'page' : undefined}
						onclick={() => go(p)}
						class="min-w-8 px-2.5 py-1.5 rounded-lg font-bold transition cursor-pointer {p === currentPage
							? 'bg-[#0194F3] text-white shadow-xs'
							: 'border border-slate-200 text-slate-700 hover:bg-slate-50'}"
					>
						{p}
					</button>
				{/if}
			{/each}
			<button
				type="button"
				disabled={currentPage >= totalPages}
				onclick={() => go(currentPage + 1)}
				class="px-3 py-1.5 rounded-lg border border-slate-200 font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
			>
				Next →
			</button>
		</div>
	</nav>
{/if}
