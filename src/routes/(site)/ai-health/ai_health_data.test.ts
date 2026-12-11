import { describe, expect, it } from 'vitest';
import {
	AI_HEALTH_DATA,
	SURVEY_QUESTION_KEYS,
	format_count,
	format_percent,
	get_strongest_associations,
	highlight_share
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
});
