// Publish times are entered in Eastern time, where episodes usually go live at 7:00 AM.
export const PUBLISH_TIME_ZONE = 'America/New_York';
export const PUBLISH_TIME_ZONE_LABEL = 'ET';
export const DEFAULT_PUBLISH_TIME = '07:00';

const DATE_INPUT_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME_INPUT_PATTERN = /^(\d{2}):(\d{2})$/;

interface WallClock {
	year: number;
	month: number;
	day: number;
	hour: number;
	minute: number;
	second: number;
}

function pad_2(number_value: number): string {
	return String(number_value).padStart(2, '0');
}

function wall_clock_in_zone(instant: Date, time_zone: string): WallClock {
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
	return {
		year: part('year'),
		month: part('month'),
		day: part('day'),
		hour: part('hour'),
		minute: part('minute'),
		second: part('second')
	};
}

/** Milliseconds the zone is ahead of UTC at the given instant (negative west of UTC). */
function time_zone_offset_ms(instant: Date, time_zone: string): number {
	const wall = wall_clock_in_zone(instant, time_zone);
	const wall_clock_as_utc = Date.UTC(
		wall.year,
		wall.month - 1,
		wall.day,
		wall.hour,
		wall.minute,
		wall.second
	);
	return wall_clock_as_utc - Math.floor(instant.getTime() / 1000) * 1000;
}

/** `YYYY-MM-DD` as the date reads in `time_zone`, for `<input type="date">`. */
export function to_zoned_date_input_value(instant: Date, time_zone: string): string {
	const wall = wall_clock_in_zone(instant, time_zone);
	return `${wall.year}-${pad_2(wall.month)}-${pad_2(wall.day)}`;
}

/** `HH:MM` as the clock reads in `time_zone`, for `<input type="time">`. */
export function to_zoned_time_input_value(instant: Date, time_zone: string): string {
	const wall = wall_clock_in_zone(instant, time_zone);
	return `${pad_2(wall.hour)}:${pad_2(wall.minute)}`;
}

/** The instant a date (`YYYY-MM-DD`) and time (`HH:MM`) occur in `time_zone`, daylight saving included. */
export function zoned_input_values_to_date(
	date_text: string,
	time_text: string,
	time_zone: string
): Date | null {
	const date_matches = date_text.match(DATE_INPUT_PATTERN);
	const time_matches = time_text.match(TIME_INPUT_PATTERN);
	if (!date_matches || !time_matches) {
		return null;
	}

	const wall_clock_as_utc = Date.UTC(
		Number(date_matches[1]),
		Number(date_matches[2]) - 1,
		Number(date_matches[3]),
		Number(time_matches[1]),
		Number(time_matches[2])
	);
	const first_guess =
		wall_clock_as_utc - time_zone_offset_ms(new Date(wall_clock_as_utc), time_zone);
	// Re-read the offset at the guess so a date on the far side of a DST switch still lands right.
	const instant = wall_clock_as_utc - time_zone_offset_ms(new Date(first_guess), time_zone);
	return Number.isNaN(instant) ? null : new Date(instant);
}
