<script lang="ts">
	import { Plus, Trash2 } from '@lucide/svelte';
	import { Button } from '$lib/components/ui/button';
	import ShippingServiceForm from '$lib/components/admin/ShippingServiceForm.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	let showNew = $state(false);
</script>

<svelte:head>
	<title>Livraison — Administration</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<div class="flex flex-wrap items-start justify-between gap-3">
	<div>
		<h1 class="font-display text-3xl">Livraison</h1>
		<p class="mt-1 max-w-xl text-sm text-muted-foreground">
			Les modes de livraison proposés et leurs tarifs par tranche de poids. Pour changer de
			transporteur (Colissimo, Mondial Relay, Chronopost…), ajoutez un service et ses tarifs :
			le bordereau reste édité chez le transporteur, le numéro de suivi se saisit dans la
			commande.
		</p>
	</div>
	<Button class="h-10 shrink-0 rounded-full px-5" onclick={() => (showNew = !showNew)}>
		<Plus class="size-4" />
		Nouveau service
	</Button>
</div>

{#if form?.errors?.length}
	<div class="mt-5 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
		{#each form.errors as error}
			<p>{error}</p>
		{/each}
	</div>
{/if}
{#if form?.saved}
	<div class="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
		Service enregistré.
	</div>
{/if}

{#if showNew}
	<section class="mt-6 rounded-2xl border border-primary/30 bg-card p-5 shadow-soft sm:p-6">
		<h2 class="font-display text-xl">Nouveau service de livraison</h2>
		<div class="mt-4">
			<ShippingServiceForm carriers={data.carriers} submitLabel="Créer le service" />
		</div>
	</section>
{/if}

<div class="mt-6 space-y-4">
	{#each data.services as service (service.id)}
		<section class="rounded-2xl border border-border/80 bg-card p-5 shadow-soft sm:p-6">
			<div class="flex flex-wrap items-start justify-between gap-3">
				<div>
					<div class="flex flex-wrap items-center gap-2">
						<h2 class="font-display text-xl">{service.label}</h2>
						{#if service.active}
							<span class="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-800 ring-1 ring-emerald-200/70">
								Actif
							</span>
						{:else}
							<span class="rounded-full bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-stone-500 ring-1 ring-stone-200">
								Masqué
							</span>
						{/if}
					</div>
					<p class="mt-0.5 font-mono text-xs text-muted-foreground">
						{service.carrierId} · {service.serviceId}
					</p>
					{#if service.description}
						<p class="mt-1 text-sm text-muted-foreground">{service.description}</p>
					{/if}
				</div>
				<form
					method="POST"
					action="?/delete"
					onsubmit={(e) => {
						if (!confirm(`Supprimer le service « ${service.label} » ?`)) e.preventDefault();
					}}
				>
					<input type="hidden" name="id" value={service.id} />
					<button
						type="submit"
						class="inline-flex size-9 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive"
						aria-label="Supprimer le service"
					>
						<Trash2 class="size-4" />
					</button>
				</form>
			</div>

			<details class="mt-4">
				<summary class="cursor-pointer text-sm font-medium text-primary">
					Modifier ce service
				</summary>
				<div class="mt-4">
					<ShippingServiceForm {service} carriers={data.carriers} />
				</div>
			</details>
		</section>
	{/each}
</div>
