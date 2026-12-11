import { describe, expect, it } from 'vitest';
import {
	chart_tone_color,
	clamp_percent,
	heat_strength,
	scale_bubble_radius,
	spread_label_ys
} from './chart_utils';

describe('chart_utils', () => {
	it('maps chart tones to Syntax CSS variables', () => {
		expect(chart_tone_color('primary')).toBe('var(--c-chart-1)');
		expect(chart_tone_color('secondary')).toBe('var(--c-chart-2)');
		expect(chart_tone_color('tertiary')).toBe('var(--c-chart-3)');
		expect(chart_tone_color('accent')).toBe('var(--c-primary)');
		expect(chart_tone_color('muted')).toBe('var(--c-fg-5)');
	});

	it('clamps normalized percentages into 0..100', () => {
		expect(clamp_percent(3, 1, 5)).toBe(50);
		expect(clamp_percent(0, 1, 5)).toBe(0);
		expect(clamp_percent(8, 1, 5)).toBe(100);
	});

	it('normalizes heatmap magnitude safely', () => {
		expect(heat_strength(null, 0.55)).toBe(0);
		expect(heat_strength(-0.275, 0.55)).toBeCloseTo(0.5);
		expect(heat_strength(0.9, 0.55)).toBe(1);
	});

	it('scales bubble radii proportionally by square root of area', () => {
		expect(scale_bubble_radius(0, 100)).toBe(0);
		expect(scale_bubble_radius(100, 100, 4, 22)).toBe(22);
		expect(scale_bubble_radius(25, 100, 4, 22)).toBe(13);
	});

	it('separates colliding label y positions while preserving series order', () => {
		const ys = spread_label_ys([160, 96, 108], 20, 28, 238);
		expect(ys[0]).toBe(160);
		expect(ys[2] - ys[1]).toBeGreaterThanOrEqual(20);
		expect(ys[1]).toBeLessThan(ys[2]);
	});
});
