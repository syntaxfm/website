<figure class="three-r">
	<svg
		viewBox="0 0 880 250"
		role="img"
		aria-label="AI output produces a result, which reaches a response by way of responsibility rather than directly."
	>
		<defs>
			<marker
				id="syntax-3r-arrow"
				markerWidth="9"
				markerHeight="9"
				refX="7"
				refY="4.5"
				orient="auto"
			>
				<path class="arrow-active" d="M0 0 L9 4.5 L0 9 z" />
			</marker>
			<marker
				id="syntax-3r-arrow-dim"
				markerWidth="9"
				markerHeight="9"
				refX="7"
				refY="4.5"
				orient="auto"
			>
				<path class="arrow-dim" d="M0 0 L9 4.5 L0 9 z" />
			</marker>
		</defs>

		<line
			class="edge-active"
			x1="158"
			y1="176"
			x2="254"
			y2="176"
			marker-end="url(#syntax-3r-arrow)"
		/>

		<line
			class="edge-dim"
			x1="390"
			y1="176"
			x2="682"
			y2="176"
			marker-end="url(#syntax-3r-arrow-dim)"
		/>

		<path class="edge-active" d="M366 150 L458 84" marker-end="url(#syntax-3r-arrow)" />
		<path class="edge-active" d="M618 84 L708 150" marker-end="url(#syntax-3r-arrow)" />

		<rect class="box" x="18" y="150" width="136" height="52" rx="8" />
		<text class="node-label" x="86" y="182">AI Output</text>

		<rect class="box" x="260" y="150" width="126" height="52" rx="8" />
		<text class="node-label" x="323" y="182">Result</text>

		<rect class="box active" x="444" y="42" width="192" height="56" rx="8" />
		<text class="node-label active" x="540" y="76">Responsibility</text>

		<rect class="box" x="690" y="150" width="144" height="52" rx="8" />
		<text class="node-label" x="762" y="182">Response</text>

		<text class="annot dim" x="540" y="206">passive</text>
		<text class="annot active" x="540" y="24">active, critical</text>
	</svg>
	<figcaption class="fs-2">
		A result becomes a response only after someone takes responsibility for it. Adapted from
		Manzotti, <em>npj Artificial Intelligence</em>, 2026.
	</figcaption>
</figure>

<style>
	.three-r {
		margin: 0;
		display: grid;
		gap: 0.75rem;
	}

	svg {
		width: 100%;
		height: auto;
		display: block;
	}

	.box {
		fill: var(--c-bg);
		stroke: var(--c-fg);
		stroke-width: 2;

		&.active {
			fill: var(--c-primary);
			stroke: var(--c-fg);
			stroke-width: 3;
		}
	}

	.node-label {
		fill: var(--c-fg);
		font-size: var(--fs-4);
		font-variation-settings: var(--fv-700);
		text-anchor: middle;

		&.active {
			fill: var(--c-black);
		}
	}

	.edge-active {
		fill: none;
		stroke: var(--c-chart-1);
		stroke-width: 3;
	}

	.edge-dim {
		fill: none;
		stroke: var(--c-fg-4);
		stroke-width: 2;
		stroke-dasharray: 6 6;
	}

	.arrow-active {
		fill: var(--c-chart-1);
	}

	.arrow-dim {
		fill: var(--c-fg-4);
	}

	.annot {
		font-size: var(--fs-2);
		text-anchor: middle;

		&.dim {
			fill: var(--c-fg-5);
		}

		&.active {
			fill: var(--c-chart-1);
			font-variation-settings: var(--fv-700);
		}
	}

	figcaption {
		color: var(--c-fg-6);
	}
</style>
