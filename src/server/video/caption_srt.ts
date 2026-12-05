// Pure SRT parsing, overlap removal, and serialization shared by the server caption pipeline
// (video_captions.ts / caption_cleaner.ts) and the CLI queue script (scripts/clean-youtube-captions.ts).

export type CaptionCue = { start: number; end: number; text: string };

// Overlap below 1 ms is just floating-point noise, not a visible subtitle overlap
const OVERLAP_EPSILON_SECONDS = 0.001;

function pad(value: number, width = 2): string {
	return String(Math.floor(value)).padStart(width, '0');
}

function srt_seconds(time: string): number {
	const match = time.trim().match(/^(\d+):(\d{2}):(\d{2})[,.](\d{3})$/);
	if (!match) throw new Error(`Not an SRT time: ${time}`);
	const [, hours, minutes, seconds, milliseconds] = match;
	return (
		Number(hours) * 3600 + Number(minutes) * 60 + Number(seconds) + Number(milliseconds) / 1000
	);
}

/** Parses an SRT document into caption cues with start/end times in seconds. */
export function parse_srt(srt: string): CaptionCue[] {
	return srt
		.replace(/\r/g, '')
		.split(/\n{2,}/)
		.flatMap((block) => {
			const lines = block.trim().split('\n');
			const timing_index = lines.findIndex((line) => line.includes('-->'));
			if (timing_index === -1) return [];
			const [start, end] = lines[timing_index].split('-->');
			const text = lines
				.slice(timing_index + 1)
				.join(' ')
				.replace(/\s+/g, ' ')
				.trim();
			return text ? [{ start: srt_seconds(start), end: srt_seconds(end), text }] : [];
		});
}

/** Counts consecutive cues whose end time bleeds past the next cue's start time. */
export function count_overlapping_cues(cues: readonly CaptionCue[]): number {
	let overlaps = 0;
	for (let index = 0; index < cues.length - 1; index++) {
		if (cues[index].end - cues[index + 1].start > OVERLAP_EPSILON_SECONDS) overlaps++;
	}
	return overlaps;
}

/**
 * Removes rolling-window timestamp overlaps from caption cues.
 *
 * YouTube's auto-generated (ASR) `tfmt=srt` exports 2-line rolling display durations where each
 * cue's end time equals the start time of two cues later (overlapping the next cue by 2–5s).
 * Standard uploaded SRT tracks don't roll — YouTube renders overlapping cues simultaneously on
 * screen. Sorting by start time and clamping each cue's end to the next cue's start preserves
 * genuine pauses while giving every cue a clean handoff.
 */
export function deoverlap_caption_cues(cues: readonly CaptionCue[]): CaptionCue[] {
	const sorted = [...cues].sort((a, b) => a.start - b.start);
	return sorted.map((cue, index) => {
		const next = sorted[index + 1];
		const max_end = next ? Math.min(cue.end, next.start) : cue.end;
		return {
			...cue,
			end: Math.max(cue.start, max_end)
		};
	});
}

/** Formats seconds as an SRT timestamp (`HH:MM:SS,mmm`). */
export function format_srt_time(seconds: number): string {
	const safe = Math.max(0, Math.round(seconds * 1000));
	const milliseconds = safe % 1000;
	const total_seconds = Math.floor(safe / 1000);
	const secs = total_seconds % 60;
	const total_minutes = Math.floor(total_seconds / 60);
	const mins = total_minutes % 60;
	const hours = Math.floor(total_minutes / 60);
	return `${pad(hours)}:${pad(mins)}:${pad(secs)},${pad(milliseconds, 3)}`;
}

/** Serializes caption cues into a non-overlapping standard SRT file. */
export function format_srt(cues: readonly CaptionCue[]): string {
	return deoverlap_caption_cues(cues)
		.map(
			(cue, index) =>
				`${index + 1}\n${format_srt_time(cue.start)} --> ${format_srt_time(cue.end)}\n${cue.text}`
		)
		.join('\n\n');
}
