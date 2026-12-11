import raw_dashboard_data from './dashboard_data.json';

export const SURVEY_QUESTION_KEYS = ['q1', 'q2', 'q3', 'q4', 'q5', 'agents'] as const;

export type SurveyQuestionKey = (typeof SURVEY_QUESTION_KEYS)[number];
export type SurveyScaleValue = 1 | 2 | 3 | 4 | 5;

export interface SurveyQuestionMeta {
	key: SurveyQuestionKey;
	short_label: string;
	label: string;
	prompt: string;
	scale: Readonly<Record<SurveyScaleValue, string>>;
}

export interface DistributionBucket {
	value: SurveyScaleValue;
	count: number;
	proportion: number;
}

export interface CorrelationCell {
	x: SurveyQuestionKey;
	y: SurveyQuestionKey;
	coefficient: number | null;
	sampleSize: number;
}

export interface SurveyInsight {
	id: string;
	metric: string;
	title: string;
	detail: string;
}

export interface DriveQuadrantCell {
	id: 'pull' | 'push' | 'both' | 'neither';
	label: string;
	isPullHigh: boolean;
	isPressureHigh: boolean;
	count: number;
	proportion: number;
	meanEnjoyment: number | null;
	meanAgents: number | null;
	increasedEnjoymentRate: number;
	sleepChangeRate: number;
	skillDiminishingRate: number;
}

export interface StoppingSleepData {
	overranShare: {
		count: number;
		total: number;
		proportion: number;
	};
	overran: {
		count: number;
		sleepChangeRate: number;
	};
	rarely: {
		count: number;
		sleepChangeRate: number;
	};
}

export interface AgentOutcome {
	agents: SurveyScaleValue;
	count: number;
	increasedEnjoymentRate: number;
	sleepChangeRate: number;
	overranRate: number;
	skillDiminishingRate: number;
}

export interface AiHealthDataset {
	metadata: {
		sourceFile: string;
		datasetLabel: string;
		responseWindowLabel: string;
		generatedAt: string;
	};
	responseCount: number;
	distributions: Record<SurveyQuestionKey, DistributionBucket[]>;
	correlations: Record<SurveyQuestionKey, Record<SurveyQuestionKey, CorrelationCell>>;
	pairCounts: Record<string, number[][]>;
	averages: Record<SurveyQuestionKey, number>;
	medianAgents: number;
	insights: SurveyInsight[];
	driveQuadrants: {
		quadrants: DriveQuadrantCell[];
		classifiedCount: number;
		totalCount: number;
	};
	stoppingSleep: StoppingSleepData;
	agentOutcomes: AgentOutcome[];
}

export interface QuestionChartSpec {
	id: string;
	key: SurveyQuestionKey;
	title: string;
	question: string;
	anchors: readonly [string, string, string, string, string];
	highlight_levels: readonly SurveyScaleValue[];
}

export interface AssociationFinding {
	first: SurveyQuestionKey;
	second: SurveyQuestionKey;
	coefficient: number;
	sample_size: number;
	text: string;
}

export interface LineSeries {
	id: string;
	label: string;
	values: readonly number[];
	tone: 'primary' | 'secondary' | 'tertiary' | 'muted';
	dashed?: boolean;
}

export interface EvidenceCard {
	source_label: string;
	metric: string;
	claim: string;
	citation: string;
}

const NEVER_TO_DAILY_SCALE: Readonly<Record<SurveyScaleValue, string>> = {
	1: 'Never',
	2: 'Rarely',
	3: 'Sometimes',
	4: 'Often',
	5: 'Daily'
};

export const SURVEY_QUESTIONS: Readonly<Record<SurveyQuestionKey, SurveyQuestionMeta>> = {
	q1: {
		key: 'q1',
		short_label: 'Stopping',
		label: 'Prompting past stopping time',
		prompt:
			"How often do you find yourself continuing to prompt or 'just one more prompt'-ing past when you meant to stop?",
		scale: NEVER_TO_DAILY_SCALE
	},
	q2: {
		key: 'q2',
		short_label: 'Enjoyment',
		label: 'Coding enjoyment or flow',
		prompt:
			'How much genuine enjoyment or flow do you get from coding now compared to before you started using AI heavily?',
		scale: {
			1: 'Less',
			2: 'Somewhat less',
			3: 'About the same',
			4: 'Somewhat more',
			5: 'More'
		}
	},
	q3: {
		key: 'q3',
		short_label: 'Pressure',
		label: 'Pressure to produce more',
		prompt:
			"How often do you feel you should be producing more because AI makes it possible, even when you don't want to?",
		scale: NEVER_TO_DAILY_SCALE
	},
	q4: {
		key: 'q4',
		short_label: 'Skills',
		label: 'Perceived coding skill change',
		prompt: 'Do you feel your actual coding skills are sharpening, holding steady, or diminishing?',
		scale: {
			1: 'Sharpening',
			2: 'Somewhat sharpening',
			3: 'Holding steady',
			4: 'Somewhat diminishing',
			5: 'Diminishing'
		}
	},
	q5: {
		key: 'q5',
		short_label: 'Sleep',
		label: 'Sleep change',
		prompt:
			'Has your sleep changed since you started using AI heavily for coding? (later bedtimes, racing thoughts on waking)',
		scale: {
			1: 'No change',
			2: 'Slight change',
			3: 'Moderate change',
			4: 'Major change',
			5: 'Significant change'
		}
	},
	agents: {
		key: 'agents',
		short_label: 'Agents',
		label: 'Concurrent coding agents',
		prompt: 'How many coding agents are you typically running at once?',
		scale: {
			1: '1',
			2: '2',
			3: '3',
			4: '4',
			5: '5+'
		}
	}
};

export const LIKERT_QUESTION_KEYS: readonly SurveyQuestionKey[] = ['q1', 'q2', 'q3', 'q4', 'q5'];

export const QUESTION_CHART_SPECS: readonly QuestionChartSpec[] = [
	{
		id: 'stopping',
		key: 'q1',
		title: 'Prompting past when you meant to stop',
		question: SURVEY_QUESTIONS.q1.prompt,
		anchors: ['1 never', '2', '3', '4', '5 daily'],
		highlight_levels: [4, 5]
	},
	{
		id: 'enjoyment',
		key: 'q2',
		title: 'Enjoyment or flow compared to before AI',
		question: SURVEY_QUESTIONS.q2.prompt,
		anchors: ['1 less', '2', '3 same', '4', '5 more'],
		highlight_levels: [1, 2]
	},
	{
		id: 'pressure',
		key: 'q3',
		title: 'Pressure to produce more because AI makes it possible',
		question: SURVEY_QUESTIONS.q3.prompt,
		anchors: ['1 never', '2', '3', '4', '5 daily'],
		highlight_levels: [4, 5]
	},
	{
		id: 'skills',
		key: 'q4',
		title: 'Are your coding skills sharpening or diminishing?',
		question: SURVEY_QUESTIONS.q4.prompt,
		anchors: ['1 sharpening', '2', '3 steady', '4', '5 diminishing'],
		highlight_levels: [4, 5]
	},
	{
		id: 'sleep',
		key: 'q5',
		title: 'Sleep change since using AI heavily',
		question: SURVEY_QUESTIONS.q5.prompt,
		anchors: ['1 no change', '2', '3', '4', '5 major'],
		highlight_levels: [3, 4, 5]
	},
	{
		id: 'agents',
		key: 'agents',
		title: 'Coding agents typically run at once',
		question: SURVEY_QUESTIONS.agents.prompt,
		anchors: ['1', '2', '3', '4', '5+'],
		highlight_levels: [1, 2]
	}
];

export const SURVEY_FORM_URL =
	'https://docs.google.com/forms/d/e/1FAIpQLSdij87S57ibtMm2yPotcL0Ipd-c4ybQ45FgPqNTvVVW4pGU5w/viewform?usp=header';

export const COMPANION_VIDEO_ID = 'iPUn1Fnfn0k';

export const EARLY_CAREER_PERIODS = [
	"Jan '21",
	"Jul '21",
	"Jan '22",
	"Jul '22",
	"Jan '23",
	"Jul '23",
	"Jan '24",
	"Jul '24",
	"Jan '25",
	"Jul '25"
] as const;

export const EARLY_CAREER_SERIES: readonly LineSeries[] = [
	{
		id: 'age-22-25',
		label: 'Ages 22–25',
		tone: 'secondary',
		values: [-16, -9, -5, 0, -3, -9, -12, -15, -18, -20]
	},
	{
		id: 'age-26-30',
		label: 'Ages 26–30',
		tone: 'primary',
		values: [-14, -8, -3, 0, -1, -4, -5, -5, -6, -6]
	},
	{
		id: 'age-41-49',
		label: 'Ages 41–49',
		tone: 'tertiary',
		values: [-17, -10, -5, 0, 2, 4, 6, 8, 10, 12]
	}
];

export const EARLY_CAREER_SOURCE =
	'Brynjolfsson et al., 2025 (2026 AI Index Report, Fig. 4.4.29; readings digitized from plot)';

export const EVIDENCE_CARDS: readonly EvidenceCard[] = [
	{
		source_label: 'GitHub Copilot study',
		metric: '26% more',
		claim: 'Developers using GitHub Copilot completed 26% more pull requests.',
		citation: 'Cui et al., 2025 (2026 AI Index Report)'
	},
	{
		source_label: 'METR study',
		metric: '19% slower',
		claim: 'Experienced developers were 19% slower using AI, while believing it helped.',
		citation: 'Becker et al. (METR), 2025 (2026 AI Index Report)'
	}
];

export const AI_HEALTH_DATA = raw_dashboard_data as AiHealthDataset;

export function format_count(value: number): string {
	return value.toLocaleString('en-US');
}

export function format_percent(proportion: number): string {
	return `${Math.round(proportion * 100)}%`;
}

export function highlight_share(
	buckets: readonly DistributionBucket[],
	highlight_levels: readonly SurveyScaleValue[]
): { count: number; proportion: number } {
	let count = 0;
	let total = 0;
	for (const bucket of buckets) {
		total += bucket.count;
		if (highlight_levels.includes(bucket.value)) {
			count += bucket.count;
		}
	}
	return { count, proportion: total === 0 ? 0 : count / total };
}

export function get_strongest_associations(
	correlations: AiHealthDataset['correlations'],
	limit = 4
): AssociationFinding[] {
	const candidates: AssociationFinding[] = [];
	for (let first_index = 0; first_index < SURVEY_QUESTION_KEYS.length; first_index += 1) {
		const first = SURVEY_QUESTION_KEYS[first_index];
		for (
			let second_index = first_index + 1;
			second_index < SURVEY_QUESTION_KEYS.length;
			second_index += 1
		) {
			const second = SURVEY_QUESTION_KEYS[second_index];
			const cell = correlations[first][second];
			if (cell.coefficient === null || cell.sampleSize < 30) continue;
			const direction = cell.coefficient >= 0 ? 'higher' : 'lower';
			candidates.push({
				first,
				second,
				coefficient: cell.coefficient,
				sample_size: cell.sampleSize,
				text: `Higher ${SURVEY_QUESTIONS[first].label.toLowerCase()} tended to accompany ${direction} ${SURVEY_QUESTIONS[second].label.toLowerCase()} (Spearman ρ ${cell.coefficient.toFixed(2)}).`
			});
		}
	}
	return candidates
		.sort((a, b) => Math.abs(b.coefficient) - Math.abs(a.coefficient))
		.slice(0, limit);
}

export function line_point_coords(
	values: readonly number[],
	domain: { min: number; max: number },
	box: { left: number; top: number; width: number; height: number }
): { x: number; y: number; value: number }[] {
	const span = domain.max - domain.min || 1;
	const steps = Math.max(values.length - 1, 1);
	return values.map((value, index) => {
		const x = box.left + (index / steps) * box.width;
		const normalized = (value - domain.min) / span;
		const y = box.top + (1 - normalized) * box.height;
		return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)), value };
	});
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

export function ai_health_schema(site_url: string): Record<string, unknown> {
	const page_url = `${site_url}/ai-health`;
	return {
		'@context': 'https://schema.org',
		'@type': 'Dataset',
		name: 'Syntax AI Coding & Mental Health Survey',
		description: `Interactive analysis of ${format_count(AI_HEALTH_DATA.responseCount)} developer responses on how heavy AI coding use relates to prompting habits, enjoyment, output pressure, skills, sleep, and concurrent agents.`,
		url: page_url,
		datePublished: AI_HEALTH_DATA.metadata.generatedAt,
		dateModified: AI_HEALTH_DATA.metadata.generatedAt,
		creator: {
			'@type': 'Organization',
			'@id': `${site_url}/#organization`,
			name: 'Syntax',
			url: site_url
		},
		measurementTechnique:
			'Self-reported developer survey analyzed with tied-rank Spearman correlation',
		variableMeasured: SURVEY_QUESTION_KEYS.map((key) => SURVEY_QUESTIONS[key].label)
	};
}
