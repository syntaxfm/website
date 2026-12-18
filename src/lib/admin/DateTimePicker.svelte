<script lang="ts">
	import {
		DEFAULT_PUBLISH_HOUR,
		DEFAULT_PUBLISH_TIME_ZONE,
		from_date_and_time_input_values,
		to_date_input_value,
		to_time_input_value,
		zoned_wall_time_to_date
	} from '$utilities/date_input_values';

	interface Props {
		value?: Date | null;
		label?: string;
		id?: string;
		name?: string;
		show_clear?: boolean;
		onchange?: (next_value: Date | null) => void;
	}

	const uid = $props.id();

	let {
		value = $bindable<Date | null>(null),
		label = 'Publish at',
		id,
		name,
		show_clear = true,
		onchange
	}: Props = $props();
	let control_id = $derived(id ?? `${uid}-publish-at`);
	let field_name = $derived(name ?? id ?? 'publish_at');

	// Each part follows `value`, but holds what the admin typed until both parts exist.
	let date_text = $derived(value instanceof Date ? to_date_input_value(value) : '');
	let time_text = $derived(value instanceof Date ? to_time_input_value(value) : '');

	function commit(next_value: Date | null): void {
		value = next_value;
		onchange?.(value);
	}

	// A date without a time gets the usual go-live time: 7:00 AM Eastern on that date.
	function date_at_default_time(next_date_text: string): Date | null {
		return zoned_wall_time_to_date(
			next_date_text,
			DEFAULT_PUBLISH_HOUR,
			0,
			DEFAULT_PUBLISH_TIME_ZONE
		);
	}

	function set_date_text(next_date_text: string): void {
		date_text = next_date_text;
		if (!next_date_text) {
			commit(null);
			return;
		}
		commit(
			time_text
				? from_date_and_time_input_values(next_date_text, time_text)
				: date_at_default_time(next_date_text)
		);
	}

	function set_time_text(next_time_text: string): void {
		time_text = next_time_text;
		if (!date_text) {
			return;
		}
		commit(
			next_time_text
				? from_date_and_time_input_values(date_text, next_time_text)
				: date_at_default_time(date_text)
		);
	}
</script>

<div class="admin-field">
	<label for={control_id}>{label}</label>
	<div class="admin-control-row">
		<input
			id={control_id}
			name={field_name}
			type="date"
			bind:value={() => date_text, set_date_text}
		/>
		<input
			name="{field_name}_time"
			type="time"
			aria-label="{label} time"
			bind:value={() => time_text, set_time_text}
		/>
		{#if show_clear}
			<button type="button" data-intent="quiet" onclick={() => commit(null)}>Clear</button>
		{/if}
	</div>
</div>

<style>
	.admin-control-row > [type='time'] {
		flex-basis: 7rem;
	}
</style>
