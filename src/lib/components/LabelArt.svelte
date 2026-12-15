<script lang="ts">
	import { getAccent } from '$lib/design/accents';
	import { blobPath, scribbleStrokes } from '$lib/design/scribble';
	import { cn } from '$lib/utils';

	let {
		accent,
		class: className = '',
		draw = 'none',
		plain = false
	}: {
		accent?: string | null;
		class?: string;
		draw?: 'none' | 'hover' | 'load';
		/** Tache d'aquarelle seule, sans gribouillis (fonds, surlignages). */
		plain?: boolean;
	} = $props();

	const a = $derived(getAccent(accent));
	const wash = $derived(blobPath(a.seed, 72, 8));
	const washSoft = $derived(blobPath(a.seed + 101, 64, 7));
	const strokes = $derived(plain ? [] : scribbleStrokes(a.scribble, a.seed + 7));
	const filterId = $derived(`wash-${a.key}`);
</script>

<svg
	viewBox="0 0 200 200"
	preserveAspectRatio="none"
	class={cn('overflow-visible', className)}
	aria-hidden="true"
	data-draw={draw}
>
	<defs>
		<filter id={filterId} x="-25%" y="-25%" width="150%" height="150%">
			<feTurbulence type="fractalNoise" baseFrequency="0.012 0.02" numOctaves="2" seed={a.seed} result="noise" />
			<feDisplacementMap in="SourceGraphic" in2="noise" scale="12" xChannelSelector="R" yChannelSelector="G" />
			<feGaussianBlur stdDeviation="1.1" />
		</filter>
	</defs>

	<g filter={`url(#${filterId})`}>
		<path d={wash} fill={a.blob} opacity="0.9" />
		<path d={washSoft} fill={a.blob} opacity="0.32" />
	</g>

	<g fill="none" stroke="#171612" stroke-linecap="round" stroke-linejoin="round">
		{#each strokes as stroke, i (i)}
			<path
				class="scribble-path"
				d={stroke.d}
				stroke-width={stroke.width}
				style={`--i:${i}; --draw-length:640`}
			/>
		{/each}
	</g>
</svg>

<style>
	.scribble-path {
		stroke-dasharray: 640;
		stroke-dashoffset: 0;
	}

	:global([data-draw='load']) .scribble-path {
		animation: scribble-in 1.5s cubic-bezier(0.22, 1, 0.36, 1) both;
		animation-delay: calc(var(--i) * 70ms);
	}

	:global(.group:hover) :global([data-draw='hover']) .scribble-path {
		animation: scribble-in 1.3s cubic-bezier(0.22, 1, 0.36, 1) both;
		animation-delay: calc(var(--i) * 55ms);
	}
</style>
