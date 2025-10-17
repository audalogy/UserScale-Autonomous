import React from 'react';
import * as d3 from 'd3';

interface InsightReportProps {
  report: any;
}

const InsightReport: React.FC<InsightReportProps> = ({ report }) => {
  const chartRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!report || !report.dropoff_by_persona || !chartRef.current) return;

    // Clear previous chart
    d3.select(chartRef.current).selectAll('*').remove();

    const width = 200;
    const height = 150;
    const radius = Math.min(width, height) / 2;

    const svg = d3.select(chartRef.current)
      .append('svg')
      .attr('width', width)
      .attr('height', height);

    const g = svg.append('g')
      .attr('transform', `translate(${width/2},${height/2})`);

    const color = d3.scaleOrdinal(['#4CAF50', '#2196F3', '#FF9800']);

    const pie = d3.pie<any>()
      .value(d => d.dropoff_pct);

    const arc = d3.arc<any>()
      .innerRadius(0)
      .outerRadius(radius);

    const arcs = g.selectAll('.arc')
      .data(pie(report.dropoff_by_persona))
      .enter().append('g')
      .attr('class', 'arc');

    arcs.append('path')
      .attr('d', arc)
      .attr('fill', (d, i) => color(i.toString()));

    // Add labels
    arcs.append('text')
      .attr('transform', d => `translate(${arc.centroid(d)})`)
      .attr('text-anchor', 'middle')
      .style('font-size', '10px')
      .style('fill', 'white')
      .text(d => `${Math.round(d.data.dropoff_pct * 100)}%`);

  }, [report]);

  if (!report) {
    return (
      <div className="card">
        <h2>🧠 Insight Report</h2>
        <p style={{ color: '#666', fontStyle: 'italic' }}>Waiting for analysis...</p>
      </div>
    );
  }

  return (
    <div className="card">
      <h2>🧠 Insight Report</h2>
      
      <div style={{ marginBottom: '15px', fontSize: '0.8em', color: '#888' }}>
        Last updated: {new Date(report.cycle_started_at).toLocaleTimeString()}
      </div>

      {report.top_friction_points && report.top_friction_points.length > 0 && (
        <div style={{ marginBottom: '15px' }}>
          <h3 style={{ fontSize: '1em', marginBottom: '8px', color: '#ff9800' }}>🔍 Top Friction Points</h3>
          {report.top_friction_points.map((friction: any, index: number) => (
            <div key={index} className="friction-item">
              <div style={{ fontWeight: 'bold' }}>{friction.issue || 'Unknown issue'}</div>
              {friction.evidence && <div style={{ fontSize: '0.8em', color: '#ccc' }}>{friction.evidence}</div>}
              {friction.confidence && (
                <div style={{ fontSize: '0.7em', color: '#888' }}>
                  Confidence: {Math.round(friction.confidence * 100)}%
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {report.dropoff_by_persona && report.dropoff_by_persona.length > 0 && (
        <div style={{ marginBottom: '15px' }}>
          <h3 style={{ fontSize: '1em', marginBottom: '8px', color: '#f44336' }}>📉 Drop-off Rates</h3>
          <div className="chart-container" ref={chartRef}></div>
        </div>
      )}

      {report.recommended_actions && report.recommended_actions.length > 0 && (
        <div style={{ marginBottom: '15px' }}>
          <h3 style={{ fontSize: '1em', marginBottom: '8px', color: '#4CAF50' }}>💡 Recommended Actions</h3>
          {report.recommended_actions.map((action: any, index: number) => (
            <div key={index} style={{ 
              background: '#2a2a2a', 
              padding: '8px', 
              borderRadius: '4px', 
              marginBottom: '8px',
              fontSize: '0.9em'
            }}>
              <div style={{ fontWeight: 'bold' }}>{action.action}</div>
              <div style={{ fontSize: '0.8em', color: '#ccc' }}>{action.expected_impact}</div>
              <div style={{ fontSize: '0.7em', color: '#888' }}>[{action.priority} priority]</div>
            </div>
          ))}
        </div>
      )}

      {report.last_action_taken && (
        <div style={{ 
          background: '#1a1a1a', 
          padding: '8px', 
          borderRadius: '4px',
          fontSize: '0.8em',
          color: '#4CAF50'
        }}>
          <strong>⚡ Last Action:</strong> {report.last_action_taken}
        </div>
      )}
    </div>
  );
};

export default InsightReport;
