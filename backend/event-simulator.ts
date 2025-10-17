import { StreamBus } from './stream-bus';
import type { AppEvent, Persona } from './schemas';

const screens = ['Home','Product','Cart','Checkout','FAQ'];
const events = ['view','click','hover','input','error','exit'] as const;

type EventType = typeof events[number];

function randomBetween(min: number, max: number) { return Math.random() * (max - min) + min; }
function pick<T>(arr: readonly T[]): T { return arr[Math.floor(Math.random() * arr.length)]; }

export class EventSimulator {
	private timer?: NodeJS.Timeout;
	constructor(private bus: StreamBus, private personas: Persona[]) {}
	start() {
		if (this.timer) return;
		const loop = () => {
			const persona = pick(this.personas).name;
			const screen = pick(screens);
			const event: EventType = pick(events);
			const duration = Number(randomBetween(0.2, 5).toFixed(2));
			const e: AppEvent = {
				timestamp: new Date().toISOString(),
				persona,
				screen,
				event,
				duration,
				metadata: { ui_element: event === 'hover' ? 'submit_button' : undefined }
			};
			this.bus.publish(e);
			const nextIn = randomBetween(500, 3000);
			this.timer = setTimeout(loop, nextIn);
		};
		loop();
	}
	stop() { if (this.timer) clearTimeout(this.timer); this.timer = undefined; }
}