import OpenAI from 'openai';
import { config } from './config';
import { InsightReportSchema, type InsightReport, type Persona, type AppEvent } from './schemas';

const client = new OpenAI({ apiKey: config.openAiApiKey });

function buildPrompt(personas: Persona[], aggregates: any, sampleEvents: AppEvent[], lastDeltas: any[]) {
	return {
		system: `You are an autonomous UX analyst optimizing conversion. Output strict JSON only. Include top_friction_points (<=3), dropoff_by_persona, abandonment_reasons, persona_patterns, qualitative_snippets, recommended_actions, learning_update.persona_weight_deltas with deltas in [-0.1,0.1], ui_actions, last_action_taken. No extra text.`,
		user: JSON.stringify({ personas, aggregates, sampleEvents, lastDeltas })
	};
}

export async function reasonCycle(args: {
	personas: Persona[];
	aggregates: any;
	sampleEvents: AppEvent[];
	lastDeltas: any[];
}): Promise<InsightReport> {
	const { system, user } = buildPrompt(args.personas, args.aggregates, args.sampleEvents, args.lastDeltas);
	const start = Date.now();
	for (let attempt = 0; attempt <= config.maxRetries; attempt++) {
		try {
			const res = await client.chat.completions.create({
				model: 'gpt-4o-mini',
				temperature: 0.2,
				messages: [
					{ role: 'system', content: system },
					{ role: 'user', content: user }
				],
				response_format: { type: 'json_object' }
			});
			const text = res.choices[0]?.message?.content || '{}';
			const parsed = JSON.parse(text);
			const report = InsightReportSchema.parse({
				cycle_started_at: new Date(start).toISOString(),
				cycle_duration_ms: Date.now() - start,
				...parsed
			});
			return report;
		} catch (err) {
			if (attempt === config.maxRetries) throw err;
		}
	}
	throw new Error('Unreachable');
}