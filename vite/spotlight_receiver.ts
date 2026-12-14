// Dev only: starts a Sentry Spotlight receiver beside `pnpm dev`, so local errors, traces, database
// queries and logs show at local.sentry.dev with no setup. Skipped when SENTRY_SPOTLIGHT points
// somewhere else, or when something already listens on the port (another app's receiver).
import { spawn, type ChildProcess } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { connect } from 'node:net';
import { join } from 'node:path';
import type { Plugin } from 'vite';
import { SPOTLIGHT_URL } from '../src/const.ts';

function is_port_in_use(host: string, port: number): Promise<boolean> {
	return new Promise((resolve) => {
		const socket = connect({ host, port });
		socket.once('connect', () => {
			socket.destroy();
			resolve(true);
		});
		socket.once('error', () => resolve(false));
	});
}

// The package's `exports` hide its package.json from require.resolve, so it's read from disk
function spotlight_bin(root: string): string {
	const package_dir = join(root, 'node_modules', '@spotlightjs', 'spotlight');
	const { bin } = JSON.parse(readFileSync(join(package_dir, 'package.json'), 'utf8')) as {
		bin: string | Record<string, string>;
	};
	const bin_path = typeof bin === 'string' ? bin : bin.spotlight;
	if (!bin_path) throw new Error('@spotlightjs/spotlight has no `spotlight` bin');
	return join(package_dir, bin_path);
}

export function spotlight_receiver({ is_enabled }: { is_enabled: boolean }): Plugin {
	let receiver: ChildProcess | undefined;
	const stop = () => receiver?.kill();

	return {
		name: 'syntax:spotlight-receiver',
		apply: 'serve',
		async configureServer(server) {
			if (!is_enabled || process.env.VITEST) return;
			const { hostname, port } = new URL(SPOTLIGHT_URL);
			if (await is_port_in_use(hostname, Number(port))) return;

			receiver = spawn(
				process.execPath,
				[
					spotlight_bin(server.config.root),
					'server',
					'--port',
					port,
					'--allowed-origin',
					'local.sentry.dev'
				],
				{ stdio: 'ignore' }
			);
			receiver.once('error', (error) => console.error('Spotlight receiver failed to start', error));
			server.httpServer?.once('close', stop);
			process.once('exit', stop);
			server.config.logger.info(
				`  Sentry Spotlight: https://local.sentry.dev (receiver ${SPOTLIGHT_URL})`
			);
		}
	};
}
