import React from 'react';

interface UIAction {
  type: string;
  message: string;
  priority: string;
}

interface ActionStreamProps {
  actions: UIAction[];
}

const ActionStream: React.FC<ActionStreamProps> = ({ actions }) => {
  const getActionClass = (type: string) => {
    switch (type) {
      case 'notify': return 'action-banner action-notify';
      case 'highlight': return 'action-banner action-highlight';
      case 'banner': return 'action-banner';
      default: return 'action-banner';
    }
  };

  const getActionIcon = (type: string) => {
    switch (type) {
      case 'notify': return '🔔';
      case 'highlight': return '✨';
      case 'banner': return '📢';
      default: return '⚡';
    }
  };

  return (
    <div className="card">
      <h2>🎯 Intercom Action Stream</h2>
      <p style={{ fontSize: '0.8em', color: '#888', marginBottom: '15px' }}>
        Autonomous UI actions triggered by the AI agent
      </p>
      
      {actions.length === 0 ? (
        <p style={{ color: '#666', fontStyle: 'italic' }}>No actions triggered yet...</p>
      ) : (
        <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
          {actions.map((action, index) => (
            <div key={index} className={getActionClass(action.type)}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '1.2em' }}>{getActionIcon(action.type)}</span>
                <div>
                  <div style={{ fontWeight: 'bold' }}>{action.message}</div>
                  <div style={{ fontSize: '0.8em', opacity: 0.8 }}>
                    {action.type.toUpperCase()} • {action.priority.toUpperCase()} priority
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ActionStream;
