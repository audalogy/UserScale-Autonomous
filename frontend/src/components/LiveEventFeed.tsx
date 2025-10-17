import React from 'react';

interface AppEvent {
  timestamp: string;
  persona: string;
  screen: string;
  event: string;
  duration?: number;
  metadata?: any;
}

interface LiveEventFeedProps {
  events: AppEvent[];
}

const LiveEventFeed: React.FC<LiveEventFeedProps> = ({ events }) => {
  const getEventColor = (event: string) => {
    switch (event) {
      case 'view': return '#4CAF50';
      case 'click': return '#2196F3';
      case 'hover': return '#FF9800';
      case 'input': return '#9C27B0';
      case 'error': return '#F44336';
      case 'exit': return '#607D8B';
      default: return '#666';
    }
  };

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString();
  };

  return (
    <div className="card">
      <h2>📊 Live Event Feed</h2>
      <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
        {events.length === 0 ? (
          <p style={{ color: '#666', fontStyle: 'italic' }}>Waiting for events...</p>
        ) : (
          events.map((event, index) => (
            <div key={index} className="event-item">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ 
                  color: getEventColor(event.event), 
                  fontWeight: 'bold',
                  fontSize: '0.8em'
                }}>
                  {event.event.toUpperCase()}
                </span>
                <span style={{ color: '#888', fontSize: '0.7em' }}>
                  {formatTime(event.timestamp)}
                </span>
              </div>
              <div style={{ fontSize: '0.8em', color: '#ccc' }}>
                <strong>{event.persona}</strong> on <strong>{event.screen}</strong>
                {event.duration && <span> ({event.duration}s)</span>}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default LiveEventFeed;
