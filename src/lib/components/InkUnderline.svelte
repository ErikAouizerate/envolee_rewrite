<script lang="ts">
	import { underlinePath } from '$lib/design/scribble';
	import { cn } from '$lib/utils';

	let {
		class: className = '',
		color = 'currentColor',
		seed = 3
	}: { class?: string; color?: string; seed?: number } = $props();

	const d = $derived(underlinePath(seed, 400));
</script>

<svg
	viewBox="0 0 400 16"
	preserveAspectRatio="none"
	class={cn('h-3 w-full overflow-visible', className)}
	aria-hidden="true"
>
	<path
		{d}
		fill="none"
		{color}
		stroke-width="3.2"
		stroke-linecap="round"
		opacity="0.85"
	/>
</svg>
