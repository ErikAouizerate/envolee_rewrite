<script lang="ts">
	import { cn } from '$lib/utils';

	let {
		class: className = '',
		sub = false,
		light = false,
		height = 40
	}: {
		class?: string;
		sub?: boolean;
		light?: boolean;
		height?: number;
	} = $props();

	const src = $derived(
		light
			? sub
				? '/brand/logo-sub-light.png'
				: '/brand/logo-light.png'
			: sub
				? '/brand/logo-sub.png'
				: '/brand/logo.png'
	);
</script>

<img
	{src}
	alt="L’Envolée — miels, élevage et sélection"
	class={cn('w-auto select-none', className)}
	style={`height: ${height}px`}
/>
