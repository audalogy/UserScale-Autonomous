import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { config } from './config';
import { initErrorMonitor } from './error-monitor';
import { StreamBus } from './stream-bus';
import { EventSimulator } from './event-simulator';
import { PersonaStore } from './persona-store';
import { InsightService } from './insight-service';
import { Scheduler } from './scheduler';
import { IntercomActionAgent } from './action-agent';
import fs from 'fs';

initErrorMonitor();

const app = express();
app.use(cors());

const bus = new StreamBus();
const personas = new PersonaStore();
const insights = new InsightService();
const actionAgent = new IntercomActionAgent();

// Seed personas
const seed = JSON.parse(fs.readFileSync('data/personas.json', 'utf-8'));
personas.load(seed);

// Start simulator and scheduler
const simulator = new EventSimulator(bus, personas.all());
simulator.start();
const scheduler = new Scheduler(bus, personas, insights);
scheduler.start();

// Subscribe to insights and process with action agent
insights.subscribe(report => {
	actionAgent.processInsightReport(report);
});

app.get('/health', (_req, res) => {
	res.json({ ok: true, interval_ms: config.cycleIntervalMs });
});

app.get('/personas', (_req, res) => {
	res.json(personas.all());
});

app.get('/events/live', (req, res) => {
	res.setHeader('Content-Type', 'text/event-stream');
	res.setHeader('Cache-Control', 'no-cache');
	res.setHeader('Connection', 'keep-alive');
	res.flushHeaders();
	const sub = bus.subscribe(e => {
		res.write(`event: event\n`);
		res.write(`data: ${JSON.stringify(e)}\n\n`);
	});
	req.on('close', () => { sub.unsubscribe(); res.end(); });
});

app.get('/insights/live', (req, res) => {
	res.setHeader('Content-Type', 'text/event-stream');
	res.setHeader('Cache-Control', 'no-cache');
	res.setHeader('Connection', 'keep-alive');
	res.flushHeaders();
	const sub = insights.subscribe(r => {
		res.write(`event: insight\n`);
		res.write(`data: ${JSON.stringify(r)}\n\n`);
	});
	const current = insights.get();
	if (current) {
		res.write(`event: insight\n`);
		res.write(`data: ${JSON.stringify(current)}\n\n`);
	}
	req.on('close', () => { sub.unsubscribe(); res.end(); });
});

app.get('/actions/live', (req, res) => {
	res.setHeader('Content-Type', 'text/event-stream');
	res.setHeader('Cache-Control', 'no-cache');
	res.setHeader('Connection', 'keep-alive');
	res.flushHeaders();
	const sub = actionAgent.subscribeToUIActions(action => {
		res.write(`event: action\n`);
		res.write(`data: ${JSON.stringify(action)}\n\n`);
	});
	req.on('close', () => { sub.unsubscribe(); res.end(); });
});

app.listen(config.port, () => {
	console.log(`Backend listening on http://localhost:${config.port}`);
});