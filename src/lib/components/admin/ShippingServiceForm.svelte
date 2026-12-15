<script lang="ts">
	import { Plus, Save, Trash2 } from '@lucide/svelte';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import { Textarea } from '$lib/components/ui/textarea';
	import { priceToInput } from '$lib/domain/money';
	import { untrack } from 'svelte';
	import type { ShippingService } from '$lib/domain/shipping';

	type RateField = { min: string; max: string; price: string };

	let {
		service = null,
		carriers,
		submitLabel = 'Enregistrer'
	}: {
		service?: ShippingService | null;
		carriers: Array<{ id: string; label: string }>;
		submitLabel?: string;
	} = $props();

	const initial = untrack(() => service);

	let label = $state(initial?.label ?? '');
	let serviceId = $state(initial?.serviceId ?? '');
	let carrierId = $state(initial?.carrierId ?? 'manual');
	let description = $state(initial?.description ?? '');
	let active = $state(initial?.active ?? true);
	let position = $state(initial?.position ?? 0);
	let rates = $state<RateField[]>(
		initial?.rates?.length
			? initial.rates.map((r) => ({
					min: String(r.minWeightG),
					max: String(r.maxWeightG),
					price: priceToInput(r.priceCents)
				}))
			: [{ min: '0', max: '500', price: '' }]
	);

	function addRate() {
		const last = rates[rates.length - 1];
		const nextMin = last ? Number(last.max || 0) + 1 : 0;
		rates.push({ min: String(nextMin), max: String(nextMin + 499), price: '' });
	}
</script>

<form method="POST" action="?/save" class="space-y-4">
	{#if service?.id}
		<input type="hidden" name="id" value={service.id} />
	{/if}
	<input type="hidden" name="rateCount" value={rates.length} />

	<div class="grid gap-4 sm:grid-cols-2">
		<div class="grid gap-2">
			<Label for={`label-${service?.id ?? 'new'}`}>Nom affiché au client</Label>
			<Input
				id={`label-${service?.id ?? 'new'}`}
				name="label"
				required
				bind:value={label}
				placeholder="Ex. Colissimo à domicile"
			/>
		</div>
		<div class="grid gap-2">
			<Label for={`serviceId-${service?.id ?? 'new'}`}>Identifiant interne</Label>
			<Input
				id={`serviceId-${service?.id ?? 'new'}`}
				name="serviceId"
				required
				bind:value={serviceId}
				placeholder="colissimo-home"
				class="font-mono text-xs"
			/>
		</div>
	</div>

	<div class="grid gap-2">
		<Label for={`description-${service?.id ?? 'new'}`}>Description (optionnelle)</Label>
		<Textarea
			id={`description-${service?.id ?? 'new'}`}
			name="description"
			rows={2}
			bind:value={description}
			placeholder="Livraison en 2 à 3 jours ouvrés"
		/>
	</div>

	<div class="grid gap-4 sm:grid-cols-3">
		<div class="grid gap-2">
			<Label for={`carrier-${service?.id ?? 'new'}`}>Transporteur</Label>
			<select
				id={`carrier-${service?.id ?? 'new'}`}
				name="carrierId"
				bind:value={carrierId}
				class="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
			>
				{#each carriers as carrier (carrier.id)}
					<option value={carrier.id}>{carrier.label}</option>
				{/each}
			</select>
		</div>
		<div class="grid gap-2">
			<Label for={`position-${service?.id ?? 'new'}`}>Ordre d’affichage</Label>
			<Input id={`position-${service?.id ?? 'new'}`} name="position" type="number" bind:value={position} />
		</div>
		<label class="mt-5 flex items-center gap-3 rounded-xl border border-border bg-background px-4 py-3 text-sm">
			<input type="checkbox" name="active" bind:checked={active} class="size-4 accent-[var(--primary)]" />
			<span>Proposé à la commande</span>
		</label>
	</div>

	<div>
		<div class="flex items-center justify-between gap-3">
			<div>
				<p class="text-sm font-medium">Tranches de poids</p>
				<p class="text-xs text-muted-foreground">
					Poids total du colis (pots + emballage), en grammes. Le prix est en euros.
				</p>
			</div>
			<Button type="button" variant="outline" size="sm" class="rounded-full" onclick={addRate}>
				<Plus class="size-4" />
				Ajouter une tranche
			</Button>
		</div>

		<div class="mt-3 space-y-2">
			{#each rates as rate, i (i)}
				<div class="grid grid-cols-[1fr_1fr_1fr_auto] items-end gap-2">
					<div class="grid gap-1">
						<Label for={`min-${service?.id ?? 'new'}-${i}`} class="text-xs text-muted-foreground">
							De (g)
						</Label>
						<Input
							id={`min-${service?.id ?? 'new'}-${i}`}
							name={`rates.${i}.min`}
							inputmode="numeric"
							bind:value={rate.min}
						/>
					</div>
					<div class="grid gap-1">
						<Label for={`max-${service?.id ?? 'new'}-${i}`} class="text-xs text-muted-foreground">
							Jusqu’à (g)
						</Label>
						<Input
							id={`max-${service?.id ?? 'new'}-${i}`}
							name={`rates.${i}.max`}
							inputmode="numeric"
							bind:value={rate.max}
						/>
					</div>
					<div class="grid gap-1">
						<Label for={`price-${service?.id ?? 'new'}-${i}`} class="text-xs text-muted-foreground">
							Prix (€)
						</Label>
						<Input
							id={`price-${service?.id ?? 'new'}-${i}`}
							name={`rates.${i}.price`}
							inputmode="decimal"
							bind:value={rate.price}
							placeholder="5.90"
						/>
					</div>
					<button
						type="button"
						class="mb-0.5 inline-flex size-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive disabled:opacity-40"
						onclick={() => rates.splice(i, 1)}
						disabled={rates.length <= 1}
						aria-label="Retirer cette tranche"
					>
						<Trash2 class="size-4" />
					</button>
				</div>
			{/each}
		</div>
	</div>

	<div class="flex justify-end">
		<Button type="submit" size="lg" class="h-11 rounded-full px-6">
			<Save class="size-4" />
			{submitLabel}
		</Button>
	</div>
</form>
