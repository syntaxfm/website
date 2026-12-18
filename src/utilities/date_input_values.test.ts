import { describe, expect, it } from 'vitest';
import {
	DEFAULT_PUBLISH_TIME,
	PUBLISH_TIME_ZONE,
	to_zoned_date_input_value,
	to_zoned_time_input_value,
	zoned_input_values_to_date
} from './date_input_values';

describe('zoned_input_values_to_date', () => {
	it('lands on 7:00 AM Eastern during daylight saving time (UTC-4)', () => {
		const result = zoned_input_values_to_date(
			'2026-07-21',
			DEFAULT_PUBLISH_TIME,
			PUBLISH_TIME_ZONE
		);
		expect(result?.toISOString()).toBe('2026-07-21T11:00:00.000Z');
	});

	it('lands on 7:00 AM Eastern outside daylight saving time (UTC-5)', () => {
		const result = zoned_input_values_to_date(
			'2026-12-21',
			DEFAULT_PUBLISH_TIME,
			PUBLISH_TIME_ZONE
		);
		expect(result?.toISOString()).toBe('2026-12-21T12:00:00.000Z');
	});

	it('handles the days daylight saving time starts and ends', () => {
		expect(
			zoned_input_values_to_date('2026-03-08', '07:00', PUBLISH_TIME_ZONE)?.toISOString()
		).toBe('2026-03-08T11:00:00.000Z');
		expect(
			zoned_input_values_to_date('2026-11-01', '07:00', PUBLISH_TIME_ZONE)?.toISOString()
		).toBe('2026-11-01T12:00:00.000Z');
	});

	it('needs a well-formed date and time', () => {
		expect(zoned_input_values_to_date('2026-7-21', '07:00', PUBLISH_TIME_ZONE)).toBeNull();
		expect(zoned_input_values_to_date('2026-07-21', '', PUBLISH_TIME_ZONE)).toBeNull();
		expect(zoned_input_values_to_date('', '07:00', PUBLISH_TIME_ZONE)).toBeNull();
	});
});

describe('zoned input values', () => {
	it('reads an instant as Eastern date and time', () => {
		const instant = new Date('2026-07-22T02:30:00.000Z');
		expect(to_zoned_date_input_value(instant, PUBLISH_TIME_ZONE)).toBe('2026-07-21');
		expect(to_zoned_time_input_value(instant, PUBLISH_TIME_ZONE)).toBe('22:30');
	});

	it('round-trips through Eastern inputs', () => {
		const instant = new Date('2026-12-21T17:45:00.000Z');
		const date_text = to_zoned_date_input_value(instant, PUBLISH_TIME_ZONE);
		const time_text = to_zoned_time_input_value(instant, PUBLISH_TIME_ZONE);
		expect(zoned_input_values_to_date(date_text, time_text, PUBLISH_TIME_ZONE)?.getTime()).toBe(
			instant.getTime()
		);
	});
});
