// Episodes usually go live at 7:00 AM Eastern, so a date picked without a time lands there.
export const DEFAULT_PUBLISH_TIME_ZONE = 'America/New_York';
export const DEFAULT_PUBLISH_HOUR = 7;

const DATE_INPUT_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME_INPUT_PATTERN = /^(\d{2}):(\d{2})$/;

function pad_2(number_value: number): string {
	return String(number_value).padStart(2, '0');
}

function parse_date_input_value(date_text: string): [number, number, number] | null {
	const matches = date_text.match(DATE_INPUT_PATTERN);
	if (!matches) {
		return null;
	}
	return [Number(matches[1]), Number(matches[2]), Number(matches[3])];
}

/** `YYYY-MM-DD` in the browser's time zone, for `<input type="date">`. */
export function to_date_input_value(date_value: Date): string {
	return [
		date_value.getFullYear(),
		pad_2(date_value.getMonth() + 1),
		pad_2(date_value.getDate())
	].join('-');
}

/** `HH:MM` in the browser's time zone, for `<input type="time">`. */
export function to_time_input_value(date_value: Date): string {
	return `${pad_2(date_value.getHours())}:${pad_2(date_value.getMinutes())}`;
}

/** Combines date and time input values, read in the browser's time zone. */
export function from_date_and_time_input_values(date_text: string, time_text: string): Date | null {
	const date_parts = parse_date_input_value(date_text);
	const time_matches = time_text.match(TIME_INPUT_PATTERN);
	if (!date_parts || !time_matches) {
		return null;
	}

	const [year_value, month_value, day_value] = date_parts;
	const next_value = new Date(
		year_value,
		month_value - 1,
		day_value,
		Number(time_matches[1]),
		Number(time_matches[2]),
		0,
		0
	);
	return Number.isNaN(next_value.getTime()) ? null : next_value;
}

/** Milliseconds the zone is ahead of UTC at the given instant (negative west of UTC). */
function time_zone_offset_ms(instant: Date, time_zone: string): number {
	const parts = new Intl.DateTimeFormat('en-US', {
		timeZone: time_zone,
		hourCycle: 'h23',
		year: 'numeric',
		month: '2-digit',
		day: '2-digit',
		hour: '2-digit',
		minute: '2-digit',
		second: '2-digit'
	}).formatToParts(instant);
	const part = (type: Intl.DateTimeFormatPartTypes): number =>
		Number(parts.find((entry) => entry.type === type)?.value);
	const wall_clock_as_utc = Date.UTC(
		part('year'),
		part('month') - 1,
		part('day'),
		part('hour'),
		part('minute'),
		part('second')
	);
	return wall_clock_as_utc - Math.floor(instant.getTime() / 1000) * 1000;
}

/** The instant a wall-clock time on `date_text` (`YYYY-MM-DD`) occurs in `time_zone`, daylight saving included. */
export function zoned_wall_time_to_date(
	date_text: string,
	hour_value: number,
	minute_value: number,
	time_zone: string
): Date | null {
	const date_parts = parse_date_input_value(date_text);
	if (!date_parts) {
		return null;
	}

	const [year_value, month_value, day_value] = date_parts;
	const wall_clock_as_utc = Date.UTC(
		year_value,
		month_value - 1,
		day_value,
		hour_value,
		minute_value
	);
	const first_guess =
		wall_clock_as_utc - time_zone_offset_ms(new Date(wall_clock_as_utc), time_zone);
	// Re-read the offset at the guess so a date on the far side of a DST switch still lands right.
	const instant = wall_clock_as_utc - time_zone_offset_ms(new Date(first_guess), time_zone);
	return Number.isNaN(instant) ? null : new Date(instant);
}
