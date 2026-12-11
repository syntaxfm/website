export type ChartTone = 'primary' | 'secondary' | 'tertiary' | 'accent' | 'muted';

export const CHART_TONE_COLOR: Readonly<Record<ChartTone, string>> = {
	primary: 'var(--c-chart-1)',
	secondary: 'var(--c-chart-2)',
	tertiary: 'var(--c-chart-3)',
	accent: 'var(--c-primary)',
	muted: 'var(--c-fg-5)'
};

export function chart_tone_color(tone: ChartTone): string {
	return CHART_TONE_COLOR[tone];
}

export function clamp_percent(value: number, min = 0, max = 100): number {
	if (max <= min) return 0;
	return Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));
}

export function heat_strength(value: number | null, max_magnitude = 1): number {
	if (value === null || max_magnitude <= 0) return 0;
	return Math.min(1, Math.abs(value) / max_magnitude);
}

export function scale_bubble_radius(
	value: number,
	max_value: number,
	min_radius = 4,
	max_radius = 22
): number {
	if (value <= 0 || max_value <= 0) return 0;
	const ratio = Math.min(1, value / max_value);
	return Number((min_radius + Math.sqrt(ratio) * (max_radius - min_radius)).toFixed(1));
}

export function spread_label_ys(
	targets: readonly number[],
	min_gap: number,
	min_y: number,
	max_y: number
): number[] {
	if (targets.length === 0) return [];
	const items = targets
		.map((y, index) => ({ index, y: Math.min(max_y, Math.max(min_y, y)) }))
		.sort((a, b) => a.y - b.y);

	for (let pass = 0; pass < 8; pass += 1) {
		let moved = false;
		for (let i = 1; i < items.length; i += 1) {
			const overlap = min_gap - (items[i].y - items[i - 1].y);
			if (overlap > 0.01) {
				items[i - 1].y -= overlap / 2;
				items[i].y += overlap / 2;
				moved = true;
			}
		}
		if (items[0].y < min_y) {
			const shift = min_y - items[0].y;
			for (const item of items) item.y += shift;
		}
		const last = items[items.length - 1];
		if (last.y > max_y) {
			const shift = last.y - max_y;
			for (const item of items) item.y -= shift;
		}
		if (!moved) break;
	}

	const result = new Array<number>(targets.length);
	for (const item of items) {
		result[item.index] = Number(Math.min(max_y, Math.max(min_y, item.y)).toFixed(1));
	}
	return result;
}
