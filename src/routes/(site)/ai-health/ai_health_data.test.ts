import { describe, expect, it } from 'vitest';
import {
	AI_HEALTH_DATA,
	SURVEY_QUESTION_KEYS,
	format_count,
	format_percent,
	get_strongest_associations,
	highlight_share,
	line_point_coords,
	spread_label_ys
} from './ai_health_data';

describe('ai_health_data', () => {
	it('loads the 3,593-response survey dataset with all 6 question distributions', () => {
		expect(AI_HEALTH_DATA.responseCount).toBe(3593);
		expect(AI_HEALTH_DATA.medianAgents).toBe(2);
		for (const key of SURVEY_QUESTION_KEYS) {
			const total = AI_HEALTH_DATA.distributions[key].reduce(
				(sum, bucket) => sum + bucket.count,
				0
			);
			expect(total).toBe(AI_HEALTH_DATA.responseCount);
		}
	});

	it('sorts strongest associations by absolute Spearman coefficient', () => {
		const findings = get_strongest_associations(AI_HEALTH_DATA.correlations, 4);
		expect(findings).toHaveLength(4);
		for (let index = 1; index < findings.length; index += 1) {
			expect(Math.abs(findings[index - 1].coefficient)).toBeGreaterThanOrEqual(
				Math.abs(findings[index].coefficient)
			);
		}
	});

	it('computes highlighted cohort shares accurately', () => {
		const share = highlight_share(AI_HEALTH_DATA.distributions.q3, [4, 5]);
		expect(share.count).toBe(2535);
		expect(format_percent(share.proportion)).toBe('71%');
		expect(format_count(share.count)).toBe('2,535');
	});

	it('maps series values onto SVG coordinates within the chart box', () => {
		const points = line_point_coords(
			[0, 0.5, 1],
			{ min: 0, max: 1 },
			{ left: 10, top: 20, width: 100, height: 80 }
		);
		expect(points).toEqual([
			{ x: 10, y: 100, value: 0 },
			{ x: 60, y: 60, value: 0.5 },
			{ x: 110, y: 20, value: 1 }
		]);
	});

	it('separates colliding end-label y positions while preserving series order', () => {
		const ys = spread_label_ys([160, 96, 108], 20, 28, 238);
		expect(ys[0]).toBe(160);
		expect(ys[2] - ys[1]).toBeGreaterThanOrEqual(20);
		expect(ys[1]).toBeLessThan(ys[2]);
	});
});
