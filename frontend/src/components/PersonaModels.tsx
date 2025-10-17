import React from 'react';

interface PersonaModelsProps {
  personas: any[];
}

const PersonaModels: React.FC<PersonaModelsProps> = ({ personas }) => {
  if (!personas || personas.length === 0) {
    return (
      <div className="card">
        <h2>👥 Persona Models</h2>
        <p style={{ color: '#666', fontStyle: 'italic' }}>Loading personas...</p>
      </div>
    );
  }

  return (
    <div className="card">
      <h2>👥 Persona Models</h2>
      {personas.map((persona, index) => (
        <div key={index} style={{ marginBottom: '20px', padding: '12px', background: '#2a2a2a', borderRadius: '6px' }}>
          <h3 style={{ color: '#4CAF50', fontSize: '1em', marginBottom: '10px' }}>
            {persona.name}
          </h3>
          
          <div style={{ marginBottom: '10px' }}>
            <h4 style={{ fontSize: '0.8em', color: '#888', marginBottom: '5px' }}>Traits</h4>
            {Object.entries(persona.traits).map(([trait, value]) => (
              <div key={trait} className="persona-trait">
                <div className="trait-label">
                  {trait.replace('_', ' ')}: {Math.round((value as number) * 100)}%
                </div>
                <div className="trait-bar">
                  <div 
                    className="trait-fill" 
                    style={{ width: `${(value as number) * 100}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>

          <div style={{ fontSize: '0.8em', color: '#ccc' }}>
            <div><strong>Age:</strong> {persona.demographics.age}</div>
            <div><strong>Education:</strong> {persona.demographics.education_level}</div>
            <div><strong>Income:</strong> {persona.demographics.income_range}</div>
            <div><strong>Region:</strong> {persona.demographics.region}</div>
            <div><strong>Device:</strong> {persona.demographics.device_type}</div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default PersonaModels;
