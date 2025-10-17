export const config = {
	openAiApiKey: process.env.OPENAI_API_KEY || '',
	intercom: {
		appId: process.env.INTERCOM_APP_ID || '',
		clientId: process.env.INTERCOM_CLIENT_ID || '',
		token: process.env.INTERCOM_ACCESS_TOKEN || ''
	},
	sentryDsn: process.env.SENTRY_DSN || '',
	cycleIntervalMs: Number(process.env.CYCLE_INTERVAL_MS || 60000),
	windowSeconds: Number(process.env.WINDOW_SECONDS || 60),
	cadenceMinMs: Number(process.env.CADENCE_MIN_MS || 30000),
	cadenceMaxMs: Number(process.env.CADENCE_MAX_MS || 180000),
	maxRetries: Number(process.env.MAX_RETRIES || 2),
	useIntercom: (process.env.USE_INTERCOM || 'false') === 'true',
	port: Number(process.env.PORT || 8080)
};

export function requireEnv(name: string, value: string) {
	if (!value) {
		throw new Error(`${name} is required`);
	}
}