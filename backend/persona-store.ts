import fs from 'fs';
import path from 'path';
import { Persona } from './schemas';

const DATA_DIR = path.join(process.cwd(), 'data');
const PERSONAS_PATH = path.join(DATA_DIR, 'personas.json');

export class PersonaStore {
	private personas: Persona[] = [];
	constructor() { if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true }); }
	load(initial?: Persona[]) {
		if (fs.existsSync(PERSONAS_PATH)) {
			this.personas = JSON.parse(fs.readFileSync(PERSONAS_PATH, 'utf-8'));
		} else if (initial) {
			this.personas = initial;
			this.save();
		}
	}
	all() { return this.personas; }
	updateWeights(deltas: { persona: string; traits: Record<string, number> }[]) {
		for (const d of deltas) {
			const p = this.personas.find(x => x.name === d.persona);
			if (!p) continue;
			for (const [k, v] of Object.entries(d.traits)) {
				const current = (p.traits as any)[k];
				if (typeof current === 'number') {
					const next = Math.min(1, Math.max(0, current + v));
					(p.traits as any)[k] = Number(next.toFixed(3));
				}
			}
		}
		this.save();
	}
	save() { fs.writeFileSync(PERSONAS_PATH, JSON.stringify(this.personas, null, 2)); }
}