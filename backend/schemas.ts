import { z } from 'zod';

export const EventSchema = z.object({
	timestamp: z.string(),
	persona: z.string(),
	screen: z.string(),
	event: z.enum(['view','click','hover','input','error','exit']),
	duration: z.number().optional(),
	metadata: z.record(z.any()).optional()
});
export type AppEvent = z.infer<typeof EventSchema>;

export const PersonaSchema = z.object({
	name: z.string(),
	traits: z.object({
		goal_orientation: z.number().min(0).max(1),
		patience: z.number().min(0).max(1),
		tech_fluency: z.number().min(0).max(1),
		confidence: z.number().min(0).max(1),
		emotional_reactivity: z.number().min(0).max(1)
	}),
	demographics: z.object({
		age: z.number(),
		education_level: z.string(),
		income_range: z.string(),
		region: z.string(),
		device_type: z.string(),
		language_literacy_level: z.string()
	})
});
export type Persona = z.infer<typeof PersonaSchema>;

export const InsightReportSchema = z.object({
	cycle_started_at: z.string(),
	cycle_duration_ms: z.number(),
	top_friction_points: z.array(z.object({
		issue: z.string().optional(),
		screens: z.array(z.string()).optional(),
		evidence: z.string().optional(),
		confidence: z.number().optional()
	})).max(3),
	dropoff_by_persona: z.array(z.object({ persona: z.string(), dropoff_pct: z.number().min(0).max(1) })),
	abandonment_reasons: z.array(z.object({ reason: z.string(), personas: z.array(z.string()), confidence: z.number().optional() })),
	persona_patterns: z.array(z.object({ persona: z.string(), pattern: z.string() })),
	qualitative_snippets: z.array(z.string()),
	recommended_actions: z.array(z.object({ action: z.string(), expected_impact: z.string(), priority: z.enum(['low','medium','high']) })),
	learning_update: z.object({
		persona_weight_deltas: z.array(z.object({
			persona: z.string(),
			traits: z.record(z.number())
		}))
	}),
	ui_actions: z.array(z.object({
		type: z.enum(['notify','highlight','banner']),
		target: z.string(),
		message: z.string(),
		priority: z.enum(['low','medium','high'])
	})).optional(),
	last_action_taken: z.string()
});
export type InsightReport = z.infer<typeof InsightReportSchema>;