import type { Accent } from './accents';

/**
 * Générateurs déterministes des motifs « faits main » des étiquettes :
 * une tache d'aquarelle organique et des gribouillis à l'encre.
 * Tout est produit sur un carré de 200 × 200 (viewBox SVG).
 */

function mulberry32(seed: number): () => number {
	let a = seed >>> 0;
	return () => {
		a |= 0;
		a = (a + 0x6d2b79f5) | 0;
		let t = Math.imul(a ^ (a >>> 15), 1 | a);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

type Point = [number, number];

function closedSpline(points: Point[]): string {
	const n = points.length;
	let d = `M ${points[0][0].toFixed(1)} ${points[0][1].toFixed(1)}`;
	for (let i = 0; i < n; i++) {
		const p0 = points[(i - 1 + n) % n];
		const p1 = points[i];
		const p2 = points[(i + 1) % n];
		const p3 = points[(i + 2) % n];
		const c1: Point = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
		const c2: Point = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
		d += ` C ${c1[0].toFixed(1)} ${c1[1].toFixed(1)}, ${c2[0].toFixed(1)} ${c2[1].toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
	}
	return d + ' Z';
}

function openSpline(points: Point[]): string {
	let d = `M ${points[0][0].toFixed(1)} ${points[0][1].toFixed(1)}`;
	for (let i = 0; i < points.length - 1; i++) {
		const p0 = points[Math.max(0, i - 1)];
		const p1 = points[i];
		const p2 = points[i + 1];
		const p3 = points[Math.min(points.length - 1, i + 2)];
		const c1: Point = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
		const c2: Point = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
		d += ` C ${c1[0].toFixed(1)} ${c1[1].toFixed(1)}, ${c2[0].toFixed(1)} ${c2[1].toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
	}
	return d;
}

/** Tache d'aquarelle organique. */
export function blobPath(seed: number, radius = 68, points = 8, jitter = 0.14): string {
	const rnd = mulberry32(seed);
	const start = rnd() * Math.PI * 2;
	const pts: Point[] = [];
	for (let i = 0; i < points; i++) {
		const angle = start + (i / points) * Math.PI * 2 + (rnd() - 0.5) * 0.3;
		const r = radius * (1 - jitter + rnd() * jitter * 2);
		pts.push([100 + Math.cos(angle) * r, 100 + Math.sin(angle) * r]);
	}
	return closedSpline(pts);
}

export type Stroke = { d: string; width: number };

/** Gribouillis à l'encre, un style par miel. */
export function scribbleStrokes(kind: Accent['scribble'], seed: number): Stroke[] {
	const rnd = mulberry32(seed);
	const j = (amp: number) => (rnd() - 0.5) * 2 * amp;
	const strokes: Stroke[] = [];

	if (kind === 'spiral' || kind === 'honey') {
		// Spirale en boucle, tracée au pinceau
		const turns = kind === 'honey' ? 2.1 : 2.6;
		const steps = 46;
		const pts: Point[] = [];
		for (let i = 0; i <= steps; i++) {
			const t = i / steps;
			const angle = t * Math.PI * 2 * turns + 0.6;
			const r = 14 + t * 52;
			pts.push([100 + Math.cos(angle) * r + j(2), 104 + Math.sin(angle) * r * 0.92 + j(2)]);
		}
		strokes.push({ d: openSpline(pts), width: 5.5 });
		return strokes;
	}

	if (kind === 'zigzag') {
		// Petites pointes en zigzag
		const pts: Point[] = [];
		const count = 9;
		for (let i = 0; i < count; i++) {
			const x = 44 + i * (112 / (count - 1));
			const y = i % 2 === 0 ? 64 + j(4) : 128 + j(6);
			pts.push([x, y]);
		}
		strokes.push({ d: openSpline(pts), width: 6 });
		return strokes;
	}

	if (kind === 'hatch') {
		// Hachures verticales serrées
		for (let i = 0; i < 15; i++) {
			const x = 46 + i * 7.4 + j(1.5);
			const top = 46 + Math.abs(i - 7) * 2.6 + j(3);
			const bottom = 152 - Math.abs(i - 7) * 2.2 + j(3);
			strokes.push({
				d: openSpline([
					[x, top],
					[x + j(4), (top + bottom) / 2],
					[x + j(3), bottom]
				]),
				width: 2.6 + rnd() * 1.8
			});
		}
		return strokes;
	}

	if (kind === 'diag') {
		// Grandes obliques au pinceau
		for (let i = 0; i < 7; i++) {
			const x = 50 + i * 9.5 + j(3);
			strokes.push({
				d: openSpline([
					[x - 6, 44 + j(6)],
					[x + 6, 100 + j(6)],
					[x + 30, 158 + j(6)]
				]),
				width: 6.5 + rnd() * 2.5
			});
		}
		return strokes;
	}

	if (kind === 'dense') {
		// Obliques denses et nerveuses + une croisée
		for (let i = 0; i < 17; i++) {
			const x = 44 + i * 6.2 + j(2.5);
			strokes.push({
				d: openSpline([
					[x - 2, 48 + j(8)],
					[x + 10, 100 + j(8)],
					[x + 34, 152 + j(8)]
				]),
				width: 2.4 + rnd() * 1.6
			});
		}
		strokes.push({
			d: openSpline([
				[62, 128],
				[96, 108],
				[132, 96]
			]),
			width: 5.5
		});
		return strokes;
	}

	// 'cross' : quadrillage griffonné
	for (let i = 0; i < 5; i++) {
		const y = 62 + i * 18 + j(3);
		strokes.push({
			d: openSpline([
				[48 + j(5), y + j(4)],
				[100, y - 6 + j(4)],
				[152 + j(5), y - 14 + j(4)]
			]),
			width: 3.6 + rnd() * 1.6
		});
	}
	for (let i = 0; i < 5; i++) {
		const x = 66 + i * 17 + j(3);
		strokes.push({
			d: openSpline([
				[x - 10 + j(4), 56 + j(5)],
				[x + 2, 104 + j(5)],
				[x + 16, 148 + j(5)]
			]),
			width: 3.2 + rnd() * 1.6
		});
	}
	return strokes;
}

/** Trait de soulignement à main levée (sous les titres). */
export function underlinePath(seed = 3, width = 400): string {
	const rnd = mulberry32(seed);
	const pts: Point[] = [];
	for (let i = 0; i <= 6; i++) {
		pts.push([(i / 6) * width, 8 + (rnd() - 0.5) * 6]);
	}
	return openSpline(pts);
}
