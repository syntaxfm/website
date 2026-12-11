<script lang="ts">
	import { page } from '$app/state';
	import BarChart, { type BarChartItem } from '#lib/charts/BarChart.svelte';
	import BubbleMatrix from '#lib/charts/BubbleMatrix.svelte';
	import HeatmapGrid, { type HeatmapCell } from '#lib/charts/HeatmapGrid.svelte';
	import HorizontalBars, { type HorizontalBarItem } from '#lib/charts/HorizontalBars.svelte';
	import LineChart, { type LineSeries } from '#lib/charts/LineChart.svelte';
	import QuadrantGrid, { type QuadrantCell } from '#lib/charts/QuadrantGrid.svelte';
	import RangeBars, { type RangeBarItem } from '#lib/charts/RangeBars.svelte';
	import StackedBar, { type StackedBarSegment } from '#lib/charts/StackedBar.svelte';
	import WaffleGrid from '#lib/charts/WaffleGrid.svelte';
	import { clamp_percent } from '#lib/charts/chart_utils.ts';
	import { breadcrumb_schema, to_json_ld } from '#lib/seo/structured_data.ts';
	import ThreeRDiagram from './ThreeRDiagram.svelte';
	import {
		AI_HEALTH_DATA,
		COMPANION_VIDEO_ID,
		EARLY_CAREER_PERIODS,
		EARLY_CAREER_SERIES,
		EARLY_CAREER_SOURCE,
		EVIDENCE_CARDS,
		LIKERT_QUESTION_KEYS,
		QUESTION_CHART_SPECS,
		SURVEY_FORM_URL,
		SURVEY_QUESTIONS,
		SURVEY_QUESTION_KEYS,
		ai_health_schema,
		format_count,
		format_percent,
		get_strongest_associations,
		highlight_share,
		type SurveyQuestionKey,
		type SurveyScaleValue
	} from './ai_health_data';

	const SCALE_LEVELS: readonly SurveyScaleValue[] = [1, 2, 3, 4, 5];
	const AGENT_CATEGORIES = ['1', '2', '3', '4', '5+'] as const;
	const AGENT_TICKS = [0, 0.25, 0.5, 0.75, 1] as const;
	const EARLY_CAREER_TICKS = [-25, -15, -5, 0, 5, 15] as const;

	const headline_insights = AI_HEALTH_DATA.insights.slice(0, 4);
	const contrast_insights = AI_HEALTH_DATA.insights.slice(4);

	const peak_enjoyment = Math.max(
		...AI_HEALTH_DATA.driveQuadrants.quadrants.map(
			(item) => item.meanEnjoyment ?? Number.NEGATIVE_INFINITY
		)
	);

	const quadrant_cells: QuadrantCell[] = (
		[
			[false, true],
			[true, true],
			[false, false],
			[true, false]
		] as const
	).flatMap(([is_pull_high, is_pressure_high]) => {
		const found = AI_HEALTH_DATA.driveQuadrants.quadrants.find(
			(item) => item.isPullHigh === is_pull_high && item.isPressureHigh === is_pressure_high
		);
		if (!found) return [];
		const mean = found.meanEnjoyment;
		return [
			{
				id: found.id,
				label: found.label,
				meta: `n = ${format_count(found.count)}`,
				score_text: mean?.toFixed(2) ?? '-',
				score_label: 'mean enjoyment (1–5)',
				meter_percent: mean === null ? 0 : clamp_percent(mean, 1, 5),
				meter_tone: (mean ?? 0) > 3 ? 'tertiary' : 'secondary',
				is_highlighted: mean === peak_enjoyment,
				metrics: [
					{ label: 'More enjoyment', value: format_percent(found.increasedEnjoymentRate) },
					{ label: 'Sleep change', value: format_percent(found.sleepChangeRate) },
					{ label: 'Skills diminishing', value: format_percent(found.skillDiminishingRate) }
				]
			}
		];
	});

	const likert_rows = LIKERT_QUESTION_KEYS.map((key) => {
		const meta = SURVEY_QUESTIONS[key];
		const buckets = AI_HEALTH_DATA.distributions[key];
		const segments: StackedBarSegment[] = SCALE_LEVELS.map((level) => {
			const bucket = buckets.find((item) => item.value === level);
			const proportion = bucket?.proportion ?? 0;
			return {
				id: `${key}-${level}`,
				label: `${level}: ${meta.scale[level]}`,
				proportion,
				formatted_percent: format_percent(proportion),
				detail: format_count(bucket?.count ?? 0),
				level
			};
		});
		return { key, meta, segments };
	});

	const question_cards = QUESTION_CHART_SPECS.map((spec) => {
		const buckets = AI_HEALTH_DATA.distributions[spec.key];
		const highlighted = highlight_share(buckets, spec.highlight_levels);
		const items: BarChartItem[] = buckets.map((bucket, index) => ({
			id: String(bucket.value),
			label: spec.anchors[index],
			sublabel: format_count(bucket.count),
			value: bucket.proportion,
			formatted_value: format_percent(bucket.proportion),
			is_highlighted: spec.highlight_levels.includes(bucket.value),
			tooltip_detail: format_count(bucket.count)
		}));
		return { spec, highlighted_percent: format_percent(highlighted.proportion), items };
	});

	const overran_share = AI_HEALTH_DATA.stoppingSleep.overranShare;
	const overran_filled = Math.round(overran_share.proportion * 100);
	const sleep_comparison_bars: HorizontalBarItem[] = [
		{
			id: 'overran',
			label: 'Overran often or daily',
			meta: `n = ${format_count(AI_HEALTH_DATA.stoppingSleep.overran.count)}`,
			value: AI_HEALTH_DATA.stoppingSleep.overran.sleepChangeRate,
			max: 1,
			formatted_value: format_percent(AI_HEALTH_DATA.stoppingSleep.overran.sleepChangeRate),
			tone: 'secondary'
		},
		{
			id: 'rarely',
			label: 'Rarely or never overran',
			meta: `n = ${format_count(AI_HEALTH_DATA.stoppingSleep.rarely.count)}`,
			value: AI_HEALTH_DATA.stoppingSleep.rarely.sleepChangeRate,
			max: 1,
			formatted_value: format_percent(AI_HEALTH_DATA.stoppingSleep.rarely.sleepChangeRate),
			tone: 'tertiary'
		}
	];

	const agent_series: LineSeries[] = [
		{
			id: 'enjoyment',
			label: 'Enjoyment increased',
			tone: 'primary',
			values: AI_HEALTH_DATA.agentOutcomes.map((item) => item.increasedEnjoymentRate)
		},
		{
			id: 'sleep',
			label: 'Moderate or greater sleep change',
			tone: 'secondary',
			values: AI_HEALTH_DATA.agentOutcomes.map((item) => item.sleepChangeRate)
		},
		{
			id: 'skills',
			label: 'Skills diminishing',
			tone: 'muted',
			dashed: true,
			values: AI_HEALTH_DATA.agentOutcomes.map((item) => item.skillDiminishingRate)
		}
	];

	const agent_group_counts = AI_HEALTH_DATA.agentOutcomes
		.map((item) => format_count(item.count))
		.join(', ');

	const associations = get_strongest_associations(AI_HEALTH_DATA.correlations, 4);

	const average_range_items: RangeBarItem[] = SURVEY_QUESTION_KEYS.map((key) => {
		const meta = SURVEY_QUESTIONS[key];
		const avg = AI_HEALTH_DATA.averages[key];
		return {
			id: key,
			label: meta.label,
			value: avg,
			min: 1,
			max: 5,
			min_label: meta.scale[1],
			max_label: meta.scale[5],
			formatted_value: avg.toFixed(2)
		};
	});

	const heatmap_labels = SURVEY_QUESTION_KEYS.map((key) => SURVEY_QUESTIONS[key].short_label);
	const heatmap_matrix: HeatmapCell[][] = SURVEY_QUESTION_KEYS.map((row) =>
		SURVEY_QUESTION_KEYS.map((col) => {
			const cell = AI_HEALTH_DATA.correlations[row][col];
			const is_diag = row === col;
			return {
				value: cell.coefficient,
				is_diagonal: is_diag,
				formatted_value: is_diag
					? '1.00'
					: cell.coefficient !== null
						? cell.coefficient.toFixed(2)
						: '-'
			};
		})
	);

	let selected_x = $state<SurveyQuestionKey>('q1');
	let selected_y = $state<SurveyQuestionKey>('q5');

	let selected_pair_indices = $derived<[number, number]>([
		SURVEY_QUESTION_KEYS.indexOf(selected_x),
		SURVEY_QUESTION_KEYS.indexOf(selected_y)
	]);
	let active_matrix = $derived(AI_HEALTH_DATA.pairCounts[`${selected_x}:${selected_y}`] ?? []);
	let active_rho = $derived(AI_HEALTH_DATA.correlations[selected_x][selected_y].coefficient);
	let bubble_y_labels = $derived(
		SCALE_LEVELS.map((level) => `${level} ${SURVEY_QUESTIONS[selected_y].scale[level]}`)
	);

	function select_pair(x: SurveyQuestionKey, y: SurveyQuestionKey) {
		if (x === y) return;
		selected_x = x;
		selected_y = y;
	}

	const schema_json = $derived(
		to_json_ld(
			ai_health_schema(page.url.origin),
			breadcrumb_schema(
				[{ name: 'AI Coding & Mental Health Survey', path: '/ai-health' }],
				page.url.origin
			)
		)
	);
</script>

<svelte:head>
	<svelte:element this={"script"} type="application/ld+json">{schema_json}</svelte:element>
</svelte:head>

<article class="ai-health stack">
	<div class="stack" style:--stack-gap="2rem">
		<header class="hero">
			<div class="stack" style:--stack-gap="1.25rem">
				<h1 class="fv-700-i">The Vibe Health Check</h1>
				<p class="readable">
					How prompting habits, creative flow, output pressure, perceived skills, and sleep move
					together for developers using AI heavily.
				</p>
				<div class="flex">
					<a
						class="button button-graphic"
						href={SURVEY_FORM_URL}
						target="_blank"
						rel="noopener noreferrer"
					>
						Take the survey
					</a>
				</div>
			</div>

			<div class="video-frame graphic-card">
				<iframe
					src="https://www.youtube-nocookie.com/embed/{COMPANION_VIDEO_ID}"
					title="Is AI Addictive? Syntax video"
					loading="lazy"
					allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
					referrerpolicy="strict-origin-when-cross-origin"
					allowfullscreen
				></iframe>
			</div>
		</header>

		<dl class="summary-strip" aria-label="Survey summary">
			<div class="stack-reverse" style:--stack-gap="0.25rem">
				<dt class="fs-caption">Responses</dt>
				<dd class="fs-7 fv-700-i">{format_count(AI_HEALTH_DATA.responseCount)}</dd>
			</div>
			<div class="stack-reverse" style:--stack-gap="0.25rem">
				<dt class="fs-caption">Median concurrent agents</dt>
				<dd class="fs-7 fv-700-i">{AI_HEALTH_DATA.medianAgents}</dd>
			</div>
			<div class="stack-reverse" style:--stack-gap="0.25rem">
				<dt class="fs-caption">Response window</dt>
				<dd class="fs-4 fv-700">{AI_HEALTH_DATA.metadata.responseWindowLabel}</dd>
			</div>
			<div class="stack-reverse" style:--stack-gap="0.25rem">
				<dt class="fs-caption">Dataset</dt>
				<dd class="fs-4 fv-700">{AI_HEALTH_DATA.metadata.datasetLabel}</dd>
			</div>
		</dl>

		<nav class="jump-nav flex" aria-label="Survey sections">
			<a class="a fv-600" href="#findings">Key findings</a>
			<a class="a fv-600" href="#pace">Pace &amp; flow</a>
			<a class="a fv-600" href="#questions">All 6 questions</a>
			<a class="a fv-600" href="#sleep-agents">Sleep &amp; agents</a>
			<a class="a fv-600" href="#correlations">Correlations</a>
			<a class="a fv-600" href="#research">Research context</a>
			<a class="a fv-600" href="#methodology">Methodology</a>
		</nav>
	</div>

	<section id="findings" class="section stack">
		<h2 class="fv-700-i">What stands out</h2>

		<div class="headline-grid">
			{#each headline_insights as insight (insight.id)}
				<article class="card graphic-card stack">
					<strong class="fs-8 fv-700-i metric">{insight.metric}</strong>
					<h3 class="h4 fv-700">{insight.title}</h3>
					<p>{insight.detail}</p>
				</article>
			{/each}
		</div>

		<div class="grid contrast-grid">
			{#each contrast_insights as insight (insight.id)}
				<article class="card flat graphic-card stack">
					<strong class="fs-5 fv-700-i badge br-small">{insight.metric}</strong>
					<h3 class="h4 fv-700">{insight.title}</h3>
					<p>{insight.detail}</p>
				</article>
			{/each}
		</div>

		<p class="readable">
			Comparisons use clear low (1–2) and high (4–5) cohorts and are hidden when either cohort has
			fewer than 30 responses.
		</p>
	</section>

	<section id="pace" class="section stack">
		<h2 class="fv-700-i">Who is setting the pace</h2>
		<QuadrantGrid
			cells={quadrant_cells}
			y_axis_label="High outside pressure ↑"
			x_axis_label="Own pull past stopping point →"
			caption="{format_count(AI_HEALTH_DATA.driveQuadrants.classifiedCount)} of {format_count(
				AI_HEALTH_DATA.driveQuadrants.totalCount
			)} respondents answered clearly high (4–5) or low (1–2) on both questions; mid-scale answers are excluded."
			aria_label="Enjoyment and cost by whether prompting is driven by the respondent or by outside pressure"
		/>
	</section>

	<section class="section stack">
		<h2 class="fv-700-i">Where respondents landed</h2>
		<div class="stack" style:--stack-gap="2.25rem">
			{#each likert_rows as row (row.key)}
				<StackedBar
					title={row.meta.label}
					description={row.meta.prompt}
					segments={row.segments}
					aria_label="{row.meta.label} response distribution"
				/>
			{/each}
		</div>
	</section>

	<section id="questions" class="section stack">
		<h2 class="fv-700-i">Every answer, question by question</h2>
		<div class="two-col">
			{#each question_cards as card (card.spec.id)}
				<article class="panel flat graphic-card stack">
					<header class="card-head">
						<div class="stack" style:--stack-gap="0.35rem">
							<h3 class="h4 fv-700">{card.spec.title}</h3>
							<p>{card.spec.question}</p>
						</div>
						<strong class="fs-6 fv-700-i pill br-small">{card.highlighted_percent}</strong>
					</header>

					<div class="card-chart">
						<BarChart
							items={card.items}
							aria_label="{card.spec.title} distribution by scale level"
						/>
					</div>
				</article>
			{/each}
		</div>
	</section>

	<section id="sleep-agents" class="section stack">
		<h2 class="fv-700-i">Stopping time, sleep, and agent count</h2>
		<div class="two-col">
			<article class="panel flat graphic-card stack">
				<header class="split stage-head">
					<h3 class="h4 fv-700">Overran intended stopping time often or daily</h3>
					<strong class="fs-7 fv-700-i metric">{format_percent(overran_share.proportion)}</strong>
				</header>

				<WaffleGrid
					filled={overran_filled}
					tone="secondary"
					legend={[
						{ label: `Often or daily: ${format_count(overran_share.count)}`, is_filled: true },
						{
							label: `Less often: ${format_count(overran_share.total - overran_share.count)}`,
							is_filled: false
						}
					]}
					aria_label="{overran_filled} out of 100 respondents overran their stopping time often or daily"
				/>
			</article>

			<article class="panel flat graphic-card stack">
				<h3 class="h4 fv-700">Moderate or greater sleep change by stopping habit</h3>
				<HorizontalBars items={sleep_comparison_bars} max={1} />
				<p class="readable bottom-note">
					Mid-scale stopping answers sit in neither group, so the two rates are not complements.
					Descriptive cohort difference, not a causal effect.
				</p>
			</article>
		</div>

		<div class="chart-panel flat graphic-card stack">
			<header class="stack" style:--stack-gap="0.5rem">
				<h3 class="fv-700">Outcomes across agent count</h3>
				<p class="readable">
					Enjoyment and sleep change climb together. Skills diminishing does not follow.
				</p>
			</header>
			<LineChart
				categories={AGENT_CATEGORIES}
				series={agent_series}
				domain={{ min: 0, max: 1 }}
				ticks={AGENT_TICKS}
				format_value={format_percent}
				axis_title="Agents run at once"
				aria_label="Enjoyment increase, moderate or greater sleep change, and diminishing skills across 1 to 5+ concurrent agents"
			/>
			<p class="readable">
				Percent within each agent-count group (n = {agent_group_counts}). The right tail is thinner
				at 4 agents ({format_count(AI_HEALTH_DATA.agentOutcomes[3].count)}) and 5+ agents ({format_count(
					AI_HEALTH_DATA.agentOutcomes[4].count
				)}). Skills diminishing is drawn dashed because it stays flat while the other two climb.
			</p>
		</div>
	</section>

	<section id="correlations" class="section stack">
		<h2 class="fv-700-i">Relationships and correlations</h2>
		<div class="stack" style:--stack-gap="1.25rem">
			<div class="two-col top-aligned">
				<article class="panel flat graphic-card stack">
					<h3 class="h4 fv-700">Strongest associations</h3>
					<div class="stack" style:--stack-gap="0.65rem">
						{#each associations as item (`${item.first}-${item.second}`)}
							{@const is_active =
								(selected_x === item.first && selected_y === item.second) ||
								(selected_x === item.second && selected_y === item.first)}
							<button
								type="button"
								class="assoc-btn bg-shade-or-tint-light br-small"
								class:active={is_active}
								onclick={() => select_pair(item.first, item.second)}
							>
								<span class="rho fs-caption fv-700 br-small">ρ {item.coefficient.toFixed(2)}</span>
								<span class="stack" style:--stack-gap="0.3rem">
									<strong class="fv-700">
										{SURVEY_QUESTIONS[item.first].label} &times; {SURVEY_QUESTIONS[item.second]
											.label}
									</strong>
									<span>{item.text}</span>
								</span>
							</button>
						{/each}
					</div>
					<p class="readable">Spearman rank correlation. Association does not establish cause.</p>
				</article>

				<article class="panel flat graphic-card stack">
					<h3 class="h4 fv-700">Average response profile (1–5)</h3>
					<RangeBars items={average_range_items} />
					<p class="readable">Descriptive means only; the underlying questions remain ordinal.</p>
				</article>
			</div>

			<div class="two-col top-aligned">
				<article class="panel flat graphic-card stack">
					<h3 class="h4 fv-700">Spearman correlation map</h3>
					<HeatmapGrid
						labels={heatmap_labels}
						matrix={heatmap_matrix}
						max_magnitude={0.55}
						selected={selected_pair_indices}
						on_select={(row, col) =>
							select_pair(SURVEY_QUESTION_KEYS[row], SURVEY_QUESTION_KEYS[col])}
						aria_label="Spearman correlation matrix for survey variables"
					/>
				</article>

				<article class="panel flat graphic-card stack">
					<header class="split">
						<h3 class="h4 fv-700">
							{SURVEY_QUESTIONS[selected_x].short_label} &times; {SURVEY_QUESTIONS[selected_y]
								.short_label}
						</h3>
						<strong class="fs-4 fv-700-i pill br-small">
							ρ {active_rho !== null ? active_rho.toFixed(2) : '-'}
						</strong>
					</header>

					<BubbleMatrix
						x_labels={['1', '2', '3', '4', '5']}
						y_labels={bubble_y_labels}
						matrix={active_matrix}
						x_title={SURVEY_QUESTIONS[selected_x].label}
						format_value={format_count}
						format_tooltip_title={(datum) => {
							const x_scale =
								SURVEY_QUESTIONS[selected_x].scale[(datum.x_index + 1) as SurveyScaleValue];
							return `${SURVEY_QUESTIONS[selected_x].short_label} ${datum.x_label} (${x_scale}) × ${SURVEY_QUESTIONS[selected_y].short_label} ${datum.y_label}`;
						}}
						aria_label="Response counts for {SURVEY_QUESTIONS[selected_x]
							.label} by {SURVEY_QUESTIONS[selected_y].label}"
					/>

					<p class="readable">Circle size shows response count per combination.</p>
				</article>
			</div>
		</div>
	</section>

	<section id="research" class="section stack">
		<h2 class="fv-700-i">Broader research context</h2>

		<div class="chart-panel flat graphic-card stack">
			<header class="stack" style:--stack-gap="0.5rem">
				<h3 class="fv-700">Early-career developer employment</h3>
				<p class="readable">
					Software developer headcount, percent change from each age band's own 2022 peak (external
					data, not Syntax survey).
				</p>
			</header>
			<LineChart
				categories={EARLY_CAREER_PERIODS}
				series={EARLY_CAREER_SERIES}
				domain={{ min: -25, max: 15 }}
				ticks={EARLY_CAREER_TICKS}
				format_value={(value) => `${value > 0 ? '+' : ''}${Math.round(value)}%`}
				zero_line={true}
				height={275}
				aria_label="Software developer employment change from 2022 peak for ages 22 to 25, 26 to 30, and 41 to 49"
			/>
			<p class="readable">
				Every older band grew over the same period; only 22–25 fell. Zero is each band's own 2022
				peak, showing trajectory rather than total headcount. Source: {EARLY_CAREER_SOURCE}.
			</p>
		</div>

		<div class="chart-panel flat graphic-card stack">
			<h3 class="fv-700">The 3R principle</h3>
			<ThreeRDiagram />
		</div>

		<div class="two-col">
			{#each EVIDENCE_CARDS as card (card.source_label)}
				<article class="card graphic-card stack">
					<strong class="fs-7 fv-700-i metric">{card.metric}</strong>
					<p>{card.claim}</p>
					<small class="fs-caption bottom-note">{card.source_label} · {card.citation}</small>
				</article>
			{/each}
		</div>
	</section>

	<section id="methodology" class="section methodology stack">
		<h2 class="h3 fv-700-i">Methodology</h2>
		<p class="readable">
			Results are descriptive and exploratory. Correlations use tied-rank Spearman ρ on ordinal
			responses. Cohort differences are percentage-point comparisons, not causal effects. Only
			aggregate results are published; individual responses, timestamps, and written comments are
			not included.
		</p>
	</section>
</article>

<style>
	.ai-health {
		--stack-gap: 4rem;

		padding-block-start: 1.5rem;
		margin-block-end: 4rem;
	}

	.hero {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr);
		gap: 2.5rem;
		align-items: center;

		@media (--below-large) {
			grid-template-columns: 1fr;
			gap: 1.75rem;
		}
	}

	.video-frame {
		overflow: hidden;
		aspect-ratio: 16 / 9;

		iframe {
			width: 100%;
			height: 100%;
			border: 0;
			display: block;
		}
	}

	.summary-strip {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 1.25rem;
		border-block: var(--b-light);
		padding-block: 1.25rem;

		@media (--below-med) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}

		dd {
			font-variant-numeric: tabular-nums;
		}
	}

	.jump-nav {
		--flex-gap: 0.5rem 1.25rem;

		flex-wrap: wrap;
	}

	.section {
		--stack-gap: 1.5rem;

		scroll-margin-top: 4rem;
	}

	.headline-grid {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 1.25rem;

		@media (--below-xlarge) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}

		@media (--below-med) {
			grid-template-columns: 1fr;
		}
	}

	.contrast-grid {
		gap: 1.25rem;
	}

	.two-col {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 1.25rem;

		@media (--below-large) {
			grid-template-columns: 1fr;
		}

		&.top-aligned {
			align-items: start;
		}
	}

	.card {
		--graphic-card-border: var(--b-light);
		--graphic-card-radius: var(--br-medium);
		--graphic-card-shadow: var(--s-graphic);
		--stack-gap: 0.75rem;

		padding: var(--pad-large);

		@media (--below-med) {
			padding: var(--pad-medium);
		}
	}

	.panel,
	.chart-panel {
		--stack-gap: 1.25rem;

		padding: var(--pad-large);

		@media (--below-med) {
			padding: var(--pad-medium);
		}
	}

	.flat {
		--graphic-card-border: var(--b-light);
		--graphic-card-radius: var(--br-medium);
		--graphic-card-shadow: none;
	}

	.card-head {
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		gap: 1rem;
	}

	.stage-head {
		align-items: flex-start;
	}

	.card-chart,
	.bottom-note {
		margin-block-start: auto;
	}

	.metric {
		font-variant-numeric: tabular-nums;
	}

	.badge,
	.pill,
	.rho {
		background: var(--c-primary);
		color: var(--c-black);
		font-variant-numeric: tabular-nums;
	}

	.badge {
		padding: 0.1rem 0.5rem;
		align-self: flex-start;
	}

	.pill {
		padding: 0.15rem 0.55rem;
		flex-shrink: 0;
	}

	.rho {
		padding: 0.15rem 0.45rem;
		white-space: nowrap;
	}

	.assoc-btn {
		width: 100%;
		display: grid;
		grid-template-columns: auto 1fr;
		gap: 0.75rem;
		align-items: start;
		text-align: left;
		color: var(--c-fg);
		border: solid 2px transparent;
		padding: 0.65rem 0.75rem;

		&:hover {
			background: var(--c-fg-1);
		}

		&.active {
			border-color: var(--c-primary);
			background: var(--c-bg);
		}
	}

	.methodology {
		--stack-gap: 0.75rem;

		border-top: var(--b-light);
		padding-top: 1.5rem;
	}
</style>
