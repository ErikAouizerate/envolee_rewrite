<script lang="ts">
	import Logo from '$lib/components/Logo.svelte';
	import Swarm from '$lib/components/Swarm.svelte';

	let {
		brandName,
		tagline,
		location,
		footerNote,
		contactEmail
	}: {
		brandName: string;
		tagline: string;
		location: string;
		footerNote: string;
		contactEmail: string;
	} = $props();

	const year = new Date().getFullYear();
</script>

<footer class="grain relative mt-24 overflow-hidden bg-ink text-paper">
	<Swarm light class="absolute -top-10 right-[-60px] w-72 opacity-20 sm:w-96" />

	<div class="container-site relative py-14">
		<div class="grid gap-10 md:grid-cols-[1.5fr_1fr_1fr]">
			<div>
				<Logo light height={46} />
				<p class="mt-4 max-w-xs text-sm leading-relaxed text-paper/70">{tagline}</p>
				{#if location}
					<p class="mt-3 text-sm text-paper/60">{location}</p>
				{/if}
				<p class="script mt-5 text-2xl text-honey">récolté à la main, en Ariège</p>
			</div>

			<div>
				<h2 class="text-[11px] font-semibold tracking-[0.22em] text-paper/50 uppercase">Explorer</h2>
				<ul class="mt-4 space-y-2.5 text-sm">
					<li><a class="text-paper/85 transition-colors hover:text-honey" href="/miels">Les miels</a></li>
					<li><a class="text-paper/85 transition-colors hover:text-honey" href="/elevage">Élevage</a></li>
					<li><a class="text-paper/85 transition-colors hover:text-honey" href="/formations">Formations</a></li>
					<li><a class="text-paper/85 transition-colors hover:text-honey" href="/contact">Contact</a></li>
				</ul>
			</div>

			<div>
				<h2 class="text-[11px] font-semibold tracking-[0.22em] text-paper/50 uppercase">
					Informations
				</h2>
				<ul class="mt-4 space-y-2.5 text-sm">
					<li>
						<a class="text-paper/85 transition-colors hover:text-honey" href="/mentions-legales">Mentions légales</a>
					</li>
					<li>
						<a class="text-paper/85 transition-colors hover:text-honey" href="/cgv">Conditions générales de vente</a>
					</li>
					<li>
						<a class="text-paper/85 transition-colors hover:text-honey" href="/confidentialite">Confidentialité</a>
					</li>
					{#if contactEmail}
						<li>
							<a class="text-paper/85 transition-colors hover:text-honey" href={`mailto:${contactEmail}`}>
								{contactEmail}
							</a>
						</li>
					{/if}
				</ul>
			</div>
		</div>

		<div
			class="mt-12 flex flex-col gap-2 border-t border-paper/15 pt-6 text-xs text-paper/55 sm:flex-row sm:items-center sm:justify-between"
		>
			<p>© {year} {brandName} — {footerNote}</p>
			<p class="flex items-center gap-2">
				<span class="inline-block size-2 rounded-full bg-mint"></span>
				Site artisanal, fait à la main
			</p>
		</div>
	</div>
</footer>
