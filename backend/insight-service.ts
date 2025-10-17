import type { InsightReport } from './schemas';
import { Subject } from 'rxjs';

export class InsightService {
	private current?: InsightReport;
	private subject = new Subject<InsightReport>();
	set(report: InsightReport) { this.current = report; this.subject.next(report); }
	get() { return this.current; }
	subscribe(next: (r: InsightReport) => void) { return this.subject.subscribe(next); }
}