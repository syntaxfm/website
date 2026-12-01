/** The `?page=` of a list, 1 when it's missing or isn't a page number. */
export function read_page_number(params: Pick<URLSearchParams, 'get'>): number {
	const page = params.get('page') ?? '';
	return /^[1-9][0-9]{0,5}$/.test(page) ? Number(page) : 1;
}
