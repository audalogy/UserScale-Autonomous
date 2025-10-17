import React, { useState, useEffect } from 'react';
import LiveEventFeed from './components/LiveEventFeed';
import InsightReport from './components/InsightReport';
import PersonaModels from './components/PersonaModels';
import ActionStream from './components/ActionStream';

interface AppEvent {
  timestamp: string;
  persona: string;
  screen: string;
  event: string;
  duration?: number;
  metadata?: any;
}

interface InsightReportData {
  cycle_started_at: string;
  cycle_duration_ms: number;
  top_friction_points: Array<{
    issue?: string;
    screens?: string[];
    evidence?: string;
    confidence?: number;
  }>;
  dropoff_by_persona: Array<{
    persona: string;
    dropoff_pct: number;
  }>;
  abandonment_reasons: Array<{
    reason: string;
    personas: string[];
    confidence?: number;
  }>;
  persona_patterns: Array<{
    persona: string;
    pattern: string;
  }>;
  qualitative_snippets: string[];
  recommended_actions: Array<{
    action: string;
    expected_impact: string;
    priority: 'low' | 'medium' | 'high';
  }>;
  ui_actions?: Array<{
    type: 'notify' | 'highlight' | 'banner';
    target: string;
    message: string;
    priority: 'low' | 'medium' | 'high';
  }>;
  last_action_taken: string;
}

interface UIAction {
  type: string;
  message: string;
  priority: string;
}

function App() {
  const [events, setEvents] = useState<AppEvent[]>([]);
  const [insightReport, setInsightReport] = useState<InsightReportData | null>(null);
  const [personas, setPersonas] = useState<any[]>([]);
  const [uiActions, setUiActions] = useState<UIAction[]>([]);
  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'disconnected'>('connecting');

  useEffect(() => {
    // Fetch initial personas
    fetch('/api/personas')
      .then(res => res.json())
      .then(setPersonas)
      .catch(console.error);

    // Set up SSE connections
    const eventSource = new EventSource('/api/events/live');
    const insightSource = new EventSource('/api/insights/live');
    const actionSource = new EventSource('/api/actions/live');

    eventSource.onopen = () => setConnectionStatus('connected');
    eventSource.onerror = () => setConnectionStatus('disconnected');

    eventSource.addEventListener('event', (event) => {
      const data = JSON.parse(event.data);
      setEvents(prev => [data, ...prev.slice(0, 99)]); // Keep last 100 events
    });

    insightSource.addEventListener('insight', (event) => {
      const data = JSON.parse(event.data);
      setInsightReport(data);
    });

    actionSource.addEventListener('action', (event) => {
      const data = JSON.parse(event.data);
      setUiActions(prev => [data, ...prev.slice(0, 9)]); // Keep last 10 actions
    });

    return () => {
      eventSource.close();
      insightSource.close();
      actionSource.close();
    };
  }, []);

  return (
    <div className="container">
      <div className="status-bar">
        <div className="logo">🤖 UserScale Autonomous</div>
        <div className="status-indicator">
          <div className="status-dot"></div>
          <span>
            {connectionStatus === 'connected' ? 'Live' : 
             connectionStatus === 'connecting' ? 'Connecting...' : 'Disconnected'}
          </span>
        </div>
      </div>

      <div className="grid">
        <LiveEventFeed events={events} />
        <InsightReport report={insightReport} />
        <PersonaModels personas={personas} />
      </div>

      <ActionStream actions={uiActions} />
    </div>
  );
}

export default App;
