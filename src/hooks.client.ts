// * Client side Middleware
// https://kit.svelte.dev/docs/hooks

import { dev } from '$app/env';
import { PUBLIC_SENTRY_SPOTLIGHT } from '$app/env/public';
import { handleErrorWithSentry } from '@sentry/sveltekit';
import * as Sentry from '@sentry/sveltekit';
import { SPOTLIGHT_URL } from '$const';

const SENTRY_DSN =
	'https://ea134756b8f244ff99638864ce038567@o4505358925561856.ingest.sentry.io/4505358945419264';
// Development sends everything to a local Spotlight receiver (see hooks.server.ts)
const local_spotlight = dev ? PUBLIC_SENTRY_SPOTLIGHT || SPOTLIGHT_URL : undefined;

Sentry.init({
	dsn: local_spotlight ? undefined : SENTRY_DSN,
	...(local_spotlight ? { spotlight: local_spotlight } : { tunnel: '/api/errors' }),
	// Envelopes with replay data are sent as binary, which fetch sends without a Content-Type, and
	// SvelteKit reads a request without one as having no body.
	transportOptions: { headers: { 'Content-Type': 'application/x-sentry-envelope' } },
	tracesSampleRate: 1.0,

	// This sets the sample rate to be 10%. You may want this to be 100% while
	// in development and sample at a lower rate in production
	replaysSessionSampleRate: 0.1,

	// If the entire session is not sampled, use the below sample rate to sample
	// sessions when an error occurs.
	replaysOnErrorSampleRate: 1.0,

	// If you don't want to use Session Replay, just remove the line below:
	integrations: [
		...(dev ? [Sentry.consoleLoggingIntegration()] : []),
		Sentry.browserProfilingIntegration(),
		Sentry.replayIntegration({
			maskAllText: false,
			blockAllMedia: false
		})
	],
	// Sentry 11: profile every session, while a traced span is running (was profilesSampleRate: 1)
	profileSessionSampleRate: 1.0,
	profileLifecycle: 'trace',
	environment: dev ? 'development' : 'production'
});

// If you have a custom error handler, pass it to `handleErrorWithSentry`
// SvelteKit requires this exact export name.
// eslint-disable-next-line @typescript-eslint/naming-convention
export const handleError = handleErrorWithSentry();
