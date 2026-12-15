<script lang="ts">
	import { cn } from '$lib/utils';

	let {
		class: className = '',
		variant = 'drift',
		light = false,
		delay = 0,
		label = ''
	}: {
		class?: string;
		variant?: 'drift' | 'fly';
		light?: boolean;
		delay?: number;
		label?: string;
	} = $props();
</script>

<!-- La nuée : essaim de points dessiné par la designeuse, animé avec parcimonie -->
<img
	src={light ? '/brand/nuee-light.png' : '/brand/nuee.png'}
	alt={label}
	aria-hidden={label ? undefined : 'true'}
	width="298"
	height="310"
	loading="lazy"
	class={cn(
		'pointer-events-none w-48 select-none sm:w-64',
		variant === 'fly' ? 'animate-swarm-fly' : 'animate-swarm-drift',
		className
	)}
	style={`animation-delay: ${delay}ms`}
/>
