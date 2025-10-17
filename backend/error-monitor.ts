import * as Sentry from '@sentry/node';
import { config } from './config';

export function initErrorMonitor() {
	if (config.sentryDsn) {
		Sentry.init({ dsn: config.sentryDsn });
	}
}

export function captureError(err: unknown) {
	try { Sentry.captureException(err); } catch {}
}