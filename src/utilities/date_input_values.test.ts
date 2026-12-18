import { describe, expect, it } from 'vitest';
import {
	DEFAULT_PUBLISH_HOUR,
	DEFAULT_PUBLISH_TIME_ZONE,
	from_date_and_time_input_values,
	to_date_input_value,
	to_time_input_value,
	zoned_wall_time_to_date
} from './date_input_values';

describe('zoned_wall_time_to_date', () => {
	it('lands on 7:00 AM Eastern during daylight saving time (UTC-4)', () => {
		const result = zoned_wall_time_to_date(
			'2026-07-21',
			DEFAULT_PUBLISH_HOUR,
			0,
			DEFAULT_PUBLISH_TIME_ZONE
		);
		expect(result?.toISOString()).toBe('2026-07-21T11:00:00.000Z');
	});

	it('lands on 7:00 AM Eastern outside daylight saving time (UTC-5)', () => {
		const result = zoned_wall_time_to_date(
			'2026-12-21',
			DEFAULT_PUBLISH_HOUR,
			0,
			DEFAULT_PUBLISH_TIME_ZONE
		);
		expect(result?.toISOString()).toBe('2026-12-21T12:00:00.000Z');
	});

	it('handles the days daylight saving time starts and ends', () => {
		expect(
			zoned_wall_time_to_date('2026-03-08', 7, 0, DEFAULT_PUBLISH_TIME_ZONE)?.toISOString()
		).toBe('2026-03-08T11:00:00.000Z');
		expect(
			zoned_wall_time_to_date('2026-11-01', 7, 0, DEFAULT_PUBLISH_TIME_ZONE)?.toISOString()
		).toBe('2026-11-01T12:00:00.000Z');
	});

	it('rejects a malformed date', () => {
		expect(zoned_wall_time_to_date('2026-7-21', 7, 0, DEFAULT_PUBLISH_TIME_ZONE)).toBeNull();
		expect(zoned_wall_time_to_date('', 7, 0, DEFAULT_PUBLISH_TIME_ZONE)).toBeNull();
	});
});

describe('date and time input values', () => {
	it('round-trips a local date and time', () => {
		const value = new Date(2026, 6, 21, 9, 30);
		expect(to_date_input_value(value)).toBe('2026-07-21');
		expect(to_time_input_value(value)).toBe('09:30');
		expect(from_date_and_time_input_values('2026-07-21', '09:30')?.getTime()).toBe(value.getTime());
	});

	it('needs both parts', () => {
		expect(from_date_and_time_input_values('2026-07-21', '')).toBeNull();
		expect(from_date_and_time_input_values('', '09:30')).toBeNull();
	});
});
