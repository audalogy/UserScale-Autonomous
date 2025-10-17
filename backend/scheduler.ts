import { StreamBus } from './stream-bus';
import { InsightService } from './insight-service';
import { PersonaStore } from './persona-store';
import { reasonCycle } from './reasoning-engine';
import { config } from './config';
import { captureError } from './error-monitor';

export class Scheduler {
	private timer?: NodeJS.Timeout;
	private interval = config.cycleIntervalMs;
	private recentErrors: number[] = [];
	private lastDeltas: any[] = [];
	constructor(private bus: StreamBus, private personas: PersonaStore, private insights: InsightService) {}

	start() {
		if (this.timer) return;
		const tick = async () => {
			const window = this.bus.getWindow(config.windowSeconds);
			const aggregates = this.aggregate(window);
			const sample = window.slice(-300);
			const t0 = Date.now();
			try {
				const report = await reasonCycle({ personas: this.personas.all(), aggregates, sampleEvents: sample, lastDeltas: this.lastDeltas });
				this.insights.set(report);
				const deltas = report.learning_update?.persona_weight_deltas || [];
				this.personas.updateWeights(deltas);
				this.lastDeltas = deltas;
			} catch (e) {
				this.recentErrors.push(Date.now());
				captureError(e);
			}
			this.adjustCadence();
			const elapsed = Date.now() - t0;
			this.timer = setTimeout(tick, Math.max(1000, this.interval - elapsed));
		};
		tick();
	}

	private aggregate(window: any[]) {
		const byPersona: Record<string, number> = {};
		const exitsByPersona: Record<string, number> = {};
		for (const e of window) {
			byPersona[e.persona] = (byPersona[e.persona] || 0) + 1;
			if (e.event === 'exit') exitsByPersona[e.persona] = (exitsByPersona[e.persona] || 0) + 1;
		}
		const dropoff = Object.entries(byPersona).map(([persona, count]) => ({ persona, dropoff_pct: (exitsByPersona[persona] || 0) / count }));
		return { count: window.length, byPersona, dropoff };
	}

	private adjustCadence() {
		const cutoff = Date.now() - 5 * 60 * 1000;
		this.recentErrors = this.recentErrors.filter(t => t >= cutoff);
		if (this.recentErrors.length > 2) {
			this.interval = Math.min(config.cadenceMaxMs, this.interval + 30000);
		} else if (this.interval > config.cycleIntervalMs) {
			this.interval = Math.max(config.cadenceMinMs, this.interval - 10000);
		}
	}
}