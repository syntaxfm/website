// * A Svelte Action for placing a popover next to the button that opens it
// A popover sits in the top layer, fixed to the window, so it's placed each time it opens: on the
// side the position asks for (or the other, when that has much more room), no taller than the
// room it has (it scrolls past that), and moved in from the window's edge when it's wide.

import type { Action } from 'svelte/action';

type Position = ['TOP' | 'BOTTOM', 'LEFT' | 'RIGHT'];

// Between the button and its popover, and between the popover and the window's edges
const GAP = 10;
const EDGE = 16;
// Less room than this on the asked-for side opens the popover on the other side, if that has more
const ENOUGH_ROOM = 240;

export const anchor: Action<HTMLElement, { id: string; position: Position }> = (
	node: HTMLElement,
	{ id, position = ['BOTTOM', 'LEFT'] }: { id: string; position: Position }
) => {
	const [vertical, horizontal] = position;
	const target = document.getElementById(id);
	if (!target) return;
	const popover = target;

	// Before it shows (its size isn't known yet): the side, the height it may take, and a left edge
	// that leaves it all the width it could need, so it can be measured
	function place_vertically() {
		const button = node.getBoundingClientRect();
		const room_below = window.innerHeight - button.bottom - GAP - EDGE;
		const room_above = button.top - GAP - EDGE;
		const asked_room = vertical === 'BOTTOM' ? room_below : room_above;
		const other_room = vertical === 'BOTTOM' ? room_above : room_below;
		const is_asked_side = asked_room >= ENOUGH_ROOM || asked_room >= other_room;
		const is_below = is_asked_side === (vertical === 'BOTTOM');

		popover.style.inset = 'auto';
		popover.style.margin = '0';
		popover.style.left = `${EDGE}px`;
		if (is_below) {
			popover.style.top = `${button.bottom + GAP}px`;
		} else {
			popover.style.bottom = `${window.innerHeight - button.top + GAP}px`;
		}
		popover.style.maxHeight = `${Math.max(is_below ? room_below : room_above, 0)}px`;
	}

	// Once shown, at its width: lined up with the button, inside the window. Runs from a
	// ResizeObserver, after layout and before paint, so it never shows in the wrong place.
	function place_horizontally() {
		const width = popover.offsetWidth;
		if (width === 0) return;
		const button = node.getBoundingClientRect();
		const window_width = document.documentElement.clientWidth;
		const wanted_left = horizontal === 'LEFT' ? button.left : button.right - width;
		const left = Math.max(EDGE, Math.min(wanted_left, window_width - width - EDGE));
		popover.style.left = `${left}px`;
	}

	function place_on_open(event: Event) {
		if (event instanceof ToggleEvent && event.newState === 'open') place_vertically();
	}

	function place_again() {
		if (popover.offsetWidth === 0) return;
		place_vertically();
		place_horizontally();
	}

	popover.addEventListener('beforetoggle', place_on_open);
	// Fires as it opens (its size goes from nothing to something)
	const resize_observer = new ResizeObserver(place_horizontally);
	resize_observer.observe(popover);
	window.addEventListener('resize', place_again);
	return {
		destroy() {
			popover.removeEventListener('beforetoggle', place_on_open);
			resize_observer.disconnect();
			window.removeEventListener('resize', place_again);
		}
	};
};
