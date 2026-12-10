import type { PageLoad } from './$types';
import { AI_HEALTH_DATA, format_count } from './ai_health_data';

export const load: PageLoad = () => ({
	meta: {
		title: 'AI Coding & Mental Health Survey - Syntax',
		description: `Interactive analysis of ${format_count(AI_HEALTH_DATA.responseCount)} developer responses on how heavy AI coding affects prompting habits, enjoyment, output pressure, skills, sleep, and concurrent agents.`
	}
});
