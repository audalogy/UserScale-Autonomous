import { Subject } from 'rxjs';
import type { AppEvent } from './schemas';

export class StreamBus {
	private eventSubject = new Subject<AppEvent>();
	private buffer: AppEvent[] = [];
	private maxBuffer = 5000;

	publish(event: AppEvent) {
		this.buffer.push(event);
		if (this.buffer.length > this.maxBuffer) this.buffer.shift();
		this.eventSubject.next(event);
	}

	subscribe(next: (e: AppEvent) => void) {
		return this.eventSubject.subscribe(next);
	}

	getWindow(seconds: number): AppEvent[] {
		const cutoff = Date.now() - seconds * 1000;
		return this.buffer.filter(e => new Date(e.timestamp).getTime() >= cutoff);
	}
}
