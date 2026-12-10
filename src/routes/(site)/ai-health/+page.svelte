<script lang="ts">
	import { page } from '$app/state';
	import { breadcrumb_schema, to_json_ld } from '#lib/seo/structured_data.ts';
	import CorrelationExplorer from './CorrelationExplorer.svelte';
	import DriveQuadrant from './DriveQuadrant.svelte';
	import LikertBars from './LikertBars.svelte';
	import MultiLineChart from './MultiLineChart.svelte';
	import QuestionDistributions from './QuestionDistributions.svelte';
	import StoppingSleepSplit from './StoppingSleepSplit.svelte';
	import ThreeRDiagram from './ThreeRDiagram.svelte';
	import {
		AI_HEALTH_DATA,
		COMPANION_VIDEO_ID,
		EARLY_CAREER_PERIODS,
		EARLY_CAREER_SERIES,
		EARLY_CAREER_SOURCE,
		EVIDENCE_CARDS,
		SURVEY_FORM_URL,
		ai_health_schema,
		format_count,
		format_percent,
		type LineSeries
	} from './ai_health_data';

	const headline_insights = AI_HEALTH_DATA.insights.slice(0, 4);
	const contrast_insights = AI_HEALTH_DATA.insights.slice(4);

	const AGENT_CATEGORIES = ['1', '2', '3', '4', '5+'] as const;
	const AGENT_TICKS = [0, 0.25, 0.5, 0.75, 1] as const;
	const EARLY_CAREER_TICKS = [-25, -15, -5, 0, 5, 15] as const;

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

<article class="ai-health">
	<header class="hero">
		<div class="hero-copy">
			<h1 class="h1 fv-700-i">The Vibe Health Check</h1>
			<p class="fs-4 intro">
				How prompting habits, creative flow, output pressure, perceived skills, and sleep move
				together for developers using AI heavily.
			</p>
			<div class="hero-actions">
				<a
					class="button button-graphic"
					href={SURVEY_FORM_URL}
					target="_blank"
					rel="noopener noreferrer"
				>
					Take the survey <span aria-hidden="true">&rarr;</span>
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
		<div>
			<dt class="fs-1">Responses</dt>
			<dd class="fs-7 fv-700-i">{format_count(AI_HEALTH_DATA.responseCount)}</dd>
		</div>
		<div>
			<dt class="fs-1">Median concurrent agents</dt>
			<dd class="fs-7 fv-700-i">{AI_HEALTH_DATA.medianAgents}</dd>
		</div>
		<div>
			<dt class="fs-1">Response window</dt>
			<dd class="fs-4 fv-700">{AI_HEALTH_DATA.metadata.responseWindowLabel}</dd>
		</div>
		<div>
			<dt class="fs-1">Dataset</dt>
			<dd class="fs-4 fv-700">{AI_HEALTH_DATA.metadata.datasetLabel}</dd>
		</div>
	</dl>

	<nav class="jump-nav fs-2" aria-label="Survey sections">
		<a href="#findings">Key findings</a>
		<a href="#pace">Pace &amp; flow</a>
		<a href="#questions">All 6 questions</a>
		<a href="#sleep-agents">Sleep &amp; agents</a>
		<a href="#correlations">Correlations</a>
		<a href="#research">Research context</a>
		<a href="#methodology">Methodology</a>
	</nav>

	<section id="findings" class="section">
		<h2 class="h2 fv-700-i">What stands out</h2>

		<div class="headline-grid">
			{#each headline_insights as insight (insight.id)}
				<article class="insight-card graphic-card">
					<strong class="fs-8 fv-700-i metric">{insight.metric}</strong>
					<h3 class="h4 fv-700">{insight.title}</h3>
					<p class="fs-2">{insight.detail}</p>
				</article>
			{/each}
		</div>

		<div class="contrast-grid">
			{#each contrast_insights as insight (insight.id)}
				<article class="contrast-card">
					<strong class="fs-5 fv-700-i contrast-metric">{insight.metric}</strong>
					<h3 class="h4 fv-700">{insight.title}</h3>
					<p class="fs-2">{insight.detail}</p>
				</article>
			{/each}
		</div>

		<p class="fs-2 note">
			Comparisons use clear low (1–2) and high (4–5) cohorts and are hidden when either cohort has
			fewer than 30 responses.
		</p>
	</section>

	<section id="pace" class="section">
		<h2 class="h2 fv-700-i">Who is setting the pace</h2>
		<DriveQuadrant
			quadrants={AI_HEALTH_DATA.driveQuadrants.quadrants}
			classified_count={AI_HEALTH_DATA.driveQuadrants.classifiedCount}
			total_count={AI_HEALTH_DATA.driveQuadrants.totalCount}
		/>
	</section>

	<section class="section">
		<h2 class="h2 fv-700-i">Where respondents landed</h2>
		<LikertBars distributions={AI_HEALTH_DATA.distributions} />
	</section>

	<section id="questions" class="section">
		<h2 class="h2 fv-700-i">Every answer, question by question</h2>
		<QuestionDistributions distributions={AI_HEALTH_DATA.distributions} />
	</section>

	<section id="sleep-agents" class="section">
		<h2 class="h2 fv-700-i">Stopping time, sleep, and agent count</h2>
		<StoppingSleepSplit split={AI_HEALTH_DATA.stoppingSleep} />

		<div class="chart-panel">
			<header class="panel-head">
				<h3 class="h3 fv-700">Outcomes across agent count</h3>
				<p class="fs-2 sub">
					Enjoyment and sleep change climb together. Skills diminishing does not follow.
				</p>
			</header>
			<MultiLineChart
				categories={AGENT_CATEGORIES}
				series={agent_series}
				domain={{ min: 0, max: 1 }}
				ticks={AGENT_TICKS}
				format_value={format_percent}
				axis_title="Agents run at once"
				aria_label="Enjoyment increase, moderate or greater sleep change, and diminishing skills across 1 to 5+ concurrent agents"
			/>
			<p class="fs-2 note">
				Percent within each agent-count group (n = {agent_group_counts}). The right tail is thinner
				at 4 agents ({format_count(AI_HEALTH_DATA.agentOutcomes[3].count)}) and 5+ agents ({format_count(
					AI_HEALTH_DATA.agentOutcomes[4].count
				)}). Skills diminishing is drawn dashed because it stays flat while the other two climb.
			</p>
		</div>
	</section>

	<section id="correlations" class="section">
		<h2 class="h2 fv-700-i">Relationships and correlations</h2>
		<CorrelationExplorer
			correlations={AI_HEALTH_DATA.correlations}
			pair_counts={AI_HEALTH_DATA.pairCounts}
			averages={AI_HEALTH_DATA.averages}
		/>
	</section>

	<section id="research" class="section">
		<h2 class="h2 fv-700-i">Broader research context</h2>

		<div class="chart-panel">
			<header class="panel-head">
				<h3 class="h3 fv-700">Early-career developer employment</h3>
				<p class="fs-2 sub">
					Software developer headcount, percent change from each age band's own 2022 peak (external
					data, not Syntax survey).
				</p>
			</header>
			<MultiLineChart
				categories={EARLY_CAREER_PERIODS}
				series={EARLY_CAREER_SERIES}
				domain={{ min: -25, max: 15 }}
				ticks={EARLY_CAREER_TICKS}
				format_value={(value) => `${value > 0 ? '+' : ''}${Math.round(value)}%`}
				zero_line={true}
				aria_label="Software developer employment change from 2022 peak for ages 22 to 25, 26 to 30, and 41 to 49"
			/>
			<p class="fs-2 note">
				Every older band grew over the same period; only 22–25 fell. Zero is each band's own 2022
				peak, showing trajectory rather than total headcount. Source: {EARLY_CAREER_SOURCE}.
			</p>
		</div>

		<div class="chart-panel">
			<header class="panel-head">
				<h3 class="h3 fv-700">The 3R principle</h3>
			</header>
			<ThreeRDiagram />
		</div>

		<div class="evidence-grid">
			{#each EVIDENCE_CARDS as card (card.source_label)}
				<article class="evidence-card graphic-card">
					<strong class="fs-7 fv-700-i">{card.metric}</strong>
					<p class="fs-3 claim">{card.claim}</p>
					<p class="fs-1 note">{card.source_label} · {card.citation}</p>
				</article>
			{/each}
		</div>
	</section>

	<section id="methodology" class="section methodology">
		<h2 class="h3 fv-700-i">Methodology</h2>
		<p class="fs-2">
			Results are descriptive and exploratory. Correlations use tied-rank Spearman ρ on ordinal
			responses. Cohort differences are percentage-point comparisons, not causal effects. Only
			aggregate results are published; individual responses, timestamps, and written comments are
			not included.
		</p>
	</section>
</article>

<style>
	.ai-health {
		display: grid;
		gap: 3.5rem;
		margin-block: 1.5rem 4rem;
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

	.hero-copy {
		display: grid;
		gap: 1.25rem;
	}

	.intro {
		margin: 0;
		color: var(--c-fg-8);
		line-height: 1.6;
	}

	.hero-actions {
		display: flex;
		flex-wrap: wrap;
		gap: 1rem;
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
		margin: 0;
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 1rem;
		border-block: var(--b-light);
		padding-block: 1.25rem;

		@media (--below-med) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}

		div {
			display: flex;
			flex-direction: column-reverse;
			gap: 0.25rem;
		}

		dt {
			color: var(--c-fg-6);
		}

		dd {
			margin: 0;
			font-variant-numeric: tabular-nums;
		}
	}

	.jump-nav {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem 1.25rem;

		a {
			text-decoration: underline;
			text-decoration-color: var(--c-primary);
			text-decoration-thickness: 2px;
			text-underline-offset: 4px;
			font-variation-settings: var(--fv-600);
		}
	}

	.section {
		display: grid;
		gap: 1.5rem;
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

	.insight-card {
		--graphic-card-border: var(--b-light);
		--graphic-card-shadow: var(--s-graphic);

		padding: var(--pad-medium);
		display: grid;
		gap: 0.5rem;
		align-content: start;

		p {
			margin: 0;
			color: var(--c-fg-7);
			line-height: 1.5;
		}
	}

	.metric {
		color: var(--c-chart-1);
		font-variant-numeric: tabular-nums;
	}

	.contrast-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(280px, 100%), 1fr));
		gap: 1rem;
	}

	.contrast-card {
		background: var(--c-bg);
		border: solid 1px var(--c-fg-2);
		border-radius: var(--br-medium);
		padding: var(--pad-medium);
		display: grid;
		gap: 0.4rem;
		align-content: start;

		p {
			margin: 0;
			color: var(--c-fg-7);
			line-height: 1.5;
		}
	}

	.contrast-metric {
		background: var(--c-primary);
		color: var(--c-black);
		padding: 0.1rem 0.5rem;
		border-radius: var(--br-small);
		justify-self: start;
		font-variant-numeric: tabular-nums;
	}

	.chart-panel {
		background: var(--c-bg);
		border: var(--b-light);
		border-radius: var(--br-medium);
		padding: var(--pad-large);
		display: grid;
		gap: 1.25rem;

		@media (--below-med) {
			padding: var(--pad-medium);
		}
	}

	.panel-head {
		display: grid;
		gap: 0.35rem;
	}

	.sub,
	.note {
		margin: 0;
		color: var(--c-fg-6);
		line-height: 1.55;
	}

	.evidence-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 1.5rem;

		@media (--below-med) {
			grid-template-columns: 1fr;
		}
	}

	.evidence-card {
		--graphic-card-border: var(--b-light);
		--graphic-card-shadow: var(--s-graphic);

		padding: var(--pad-medium);
		display: grid;
		gap: 0.5rem;
		align-content: start;

		strong {
			color: var(--c-chart-2);
		}

		.claim {
			margin: 0;
		}
	}

	.methodology {
		border-top: var(--b-light);
		padding-top: 1.5rem;

		p {
			margin: 0;
			max-width: 75ch;
			color: var(--c-fg-7);
		}
	}
</style>
