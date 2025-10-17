import fetch from 'node-fetch';
import { config } from './config';
import { InsightReport } from './schemas';
import { Subject } from 'rxjs';

export interface IntercomMessage {
	type: 'note' | 'message';
	body: string;
	user_id?: string;
	admin_id?: string;
}

export class IntercomActionAgent {
	private messageSubject = new Subject<{ type: string; message: string; priority: string }>();
	private lastMessageTime = 0;
	private messageCooldown = 10 * 60 * 1000; // 10 minutes

	constructor() {
		if (!config.useIntercom || !config.intercom.token) {
			console.log('Intercom integration disabled - no token provided');
		}
	}

	async processInsightReport(report: InsightReport) {
		if (!config.useIntercom || !config.intercom.token) {
			return;
		}

		// Rate limiting - don't spam Intercom
		const now = Date.now();
		if (now - this.lastMessageTime < this.messageCooldown) {
			return;
		}

		try {
			// Create summary message
			const summary = this.createSummaryMessage(report);
			
			// Post to Intercom
			await this.postToIntercom({
				type: 'note',
				body: summary,
				user_id: 'autonomous-agent'
			});

			// Emit UI action for frontend
			if (report.ui_actions && report.ui_actions.length > 0) {
				for (const action of report.ui_actions) {
					this.messageSubject.next({
						type: action.type,
						message: action.message,
						priority: action.priority
					});
				}
			}

			this.lastMessageTime = now;
			console.log('Posted insight to Intercom:', summary.substring(0, 100) + '...');

		} catch (error) {
			console.error('Failed to post to Intercom:', error);
		}
	}

	private createSummaryMessage(report: InsightReport): string {
		const timestamp = new Date(report.cycle_started_at).toLocaleString();
		
		let message = `🤖 **UserScale Autonomous Report** - ${timestamp}\n\n`;
		
		// Top friction points
		if (report.top_friction_points && report.top_friction_points.length > 0) {
			message += `**🔍 Top Friction Points:**\n`;
			report.top_friction_points.forEach((friction, i) => {
				message += `${i + 1}. ${friction.issue || 'Unknown issue'}`;
				if (friction.evidence) message += ` (${friction.evidence})`;
				if (friction.confidence) message += ` [${Math.round(friction.confidence * 100)}% confidence]`;
				message += `\n`;
			});
			message += `\n`;
		}

		// Drop-off rates
		if (report.dropoff_by_persona && report.dropoff_by_persona.length > 0) {
			message += `**📉 Drop-off Rates:**\n`;
			report.dropoff_by_persona.forEach(dropoff => {
				message += `• ${dropoff.persona}: ${Math.round(dropoff.dropoff_pct * 100)}%\n`;
			});
			message += `\n`;
		}

		// Recommended actions
		if (report.recommended_actions && report.recommended_actions.length > 0) {
			message += `**💡 Recommended Actions:**\n`;
			report.recommended_actions.forEach((action, i) => {
				message += `${i + 1}. ${action.action}`;
				if (action.expected_impact) message += ` → ${action.expected_impact}`;
				message += ` [${action.priority} priority]\n`;
			});
			message += `\n`;
		}

		// Last action taken
		if (report.last_action_taken) {
			message += `**⚡ Last Action:** ${report.last_action_taken}\n\n`;
		}

		// UI actions
		if (report.ui_actions && report.ui_actions.length > 0) {
			message += `**🎯 UI Actions Triggered:**\n`;
			report.ui_actions.forEach(action => {
				message += `• ${action.type.toUpperCase()}: ${action.message} (${action.target})\n`;
			});
		}

		return message;
	}

	private async postToIntercom(message: IntercomMessage): Promise<void> {
		if (!config.intercom.token) {
			throw new Error('No Intercom token configured');
		}

		const response = await fetch('https://api.intercom.io/conversations', {
			method: 'POST',
			headers: {
				'Authorization': `Bearer ${config.intercom.token}`,
				'Content-Type': 'application/json',
				'Accept': 'application/json'
			},
			body: JSON.stringify({
				type: 'conversation',
				conversation_parts: [{
					part_type: message.type,
					body: message.body,
					author: {
						type: 'admin',
						id: 'autonomous-agent'
					}
				}],
				user: {
					id: message.user_id || 'autonomous-agent'
				}
			})
		});

		if (!response.ok) {
			const errorText = await response.text();
			throw new Error(`Intercom API error: ${response.status} ${errorText}`);
		}
	}

	// Subscribe to UI actions for frontend
	subscribeToUIActions(next: (action: { type: string; message: string; priority: string }) => void) {
		return this.messageSubject.subscribe(next);
	}
}
