import React, { useState, useEffect } from 'react';
import './ChannelConfig.css';

const channelData = {
  'direct_response': {
    name: 'Direct Response Channels',
    description: 'Immediate results after budget investment',
    channels: [
      {
        name: 'Google Ads',
        cacRanges: [
          { tier: 'High-efficiency', budget: '$3,000-6,000', cac: '$400-500', capacity: '12-15 users/month' },
          { tier: 'Medium-efficiency', budget: '$6,000-10,000', cac: '$500-700', capacity: '10-12 users/month' },
          { tier: 'Low-efficiency', budget: '$10,000+', cac: '$700+', capacity: 'Diminishing returns' }
        ],
        acquisitionTime: '1-7 days'
      },
      {
        name: 'LinkedIn',
        cacRanges: [
          { tier: 'High-efficiency', budget: '$2,000-4,000', cac: '$800-1,200', capacity: '4-6 users/month' },
          { tier: 'Medium-efficiency', budget: '$4,000-8,000', cac: '$1,200-1,800', capacity: '3-4 users/month' }
        ],
        acquisitionTime: '3-14 days'
      }
    ]
  },
  'relationship': {
    name: 'Relationship-Based Channels',
    description: 'Require relationship building and mechanisms',
    channels: [
      {
        name: 'Customer Referral',
        cacStructure: {
          setupCost: '$2,000 (one-time)',
          operatingCAC: '$150/customer',
          monthlyCapacity: '5-8 users'
        },
        acquisitionTime: '2-month setup, then continuous'
      },
      {
        name: 'Event/Trade Show',
        cacStructure: {
          eventCost: '$8,000-15,000',
          acquisitionVolume: '3-6 enterprise customers',
          cac: '$1,500-3,000',
          customerLTV: '2-3x regular customers'
        },
        acquisitionTime: 'Per event basis'
      }
    ]
  },
  'brand_investment': {
    name: 'Brand Investment Channels',
    description: 'High upfront investment, delayed but high long-term ROI',
    channels: [
      {
        name: 'Content Marketing + SEO',
        phases: [
          { phase: 'Building (1-6 months)', cac: '$1,500', users: '3 users/month' },
          { phase: 'Growth (7-12 months)', cac: '$375', users: '8 users/month' },
          { phase: 'Mature (13+ months)', cac: '$250', users: '12 users/month' }
        ],
        specialValue: 'Content asset accumulation, SEO weight continuous growth'
      }
    ]
  }
};

function ChannelConfig({ onComplete, initialConfig }) {
  const [configuration, setConfiguration] = useState(initialConfig || {});
  const [contentSettings, setContentSettings] = useState({
    usePreset: true,
    customPhases: {}
  });
  const [errors, setErrors] = useState({});

  const handlePercentageChange = (channelName, value) => {
    const numValue = parseFloat(value) || 0;
    setConfiguration(prev => ({
      ...prev,
      [channelName]: {
        ...prev[channelName],
        percentage: numValue
      }
    }));
  };

  const handleContentPhaseCustomization = (phase, field, value) => {
    setContentSettings(prev => ({
      ...prev,
      customPhases: {
        ...prev.customPhases,
        [phase]: {
          ...prev.customPhases[phase],
          [field]: parseFloat(value) || 0
        }
      }
    }));
  };

  const validateConfiguration = () => {
    const newErrors = {};
    const totalPercentage = Object.values(configuration)
      .reduce((sum, config) => sum + (config.percentage || 0), 0);
    
    if (Math.abs(totalPercentage - 100) > 0.01) {
      newErrors.total = `Total percentage must equal 100% (current: ${totalPercentage.toFixed(1)}%)`;
    }

    Object.entries(configuration).forEach(([channel, config]) => {
      if (config.percentage < 0 || config.percentage > 100) {
        newErrors[channel] = 'Percentage must be between 0 and 100';
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (validateConfiguration()) {
      const finalConfig = {
        ...configuration
      };
      
      if (configuration['Content Marketing + SEO']) {
        finalConfig['Content Marketing + SEO'] = {
          ...configuration['Content Marketing + SEO'],
          usePreset: contentSettings.usePreset,
          customPhases: contentSettings.usePreset ? {} : contentSettings.customPhases
        };
      }
      
      onComplete(finalConfig);
    }
  };

  const applyTemplate = (template) => {
    const templates = {
      quickAcquisition: {
        'Google Ads': { percentage: 40 },
        'LinkedIn': { percentage: 30 },
        'Customer Referral': { percentage: 20 },
        'Event/Trade Show': { percentage: 10 },
        'Content Marketing + SEO': { percentage: 0 }
      },
      balanced: {
        'Google Ads': { percentage: 25 },
        'LinkedIn': { percentage: 20 },
        'Customer Referral': { percentage: 20 },
        'Event/Trade Show': { percentage: 10 },
        'Content Marketing + SEO': { percentage: 25 }
      },
      longTerm: {
        'Google Ads': { percentage: 15 },
        'LinkedIn': { percentage: 15 },
        'Customer Referral': { percentage: 25 },
        'Event/Trade Show': { percentage: 5 },
        'Content Marketing + SEO': { percentage: 40 }
      }
    };
    
    setConfiguration(templates[template]);
  };

  return (
    <div className="channel-config">
      <h2>Channel Configuration</h2>
      
      <div className="templates">
        <h3>Quick Templates</h3>
        <button onClick={() => applyTemplate('quickAcquisition')}>Quick Acquisition</button>
        <button onClick={() => applyTemplate('balanced')}>Balanced Growth</button>
        <button onClick={() => applyTemplate('longTerm')}>Long-term Value</button>
      </div>

      <div className="channel-categories">
        {Object.entries(channelData).map(([category, categoryData]) => (
          <div key={category} className="category-section">
            <h3>{categoryData.name}</h3>
            <p className="category-description">{categoryData.description}</p>
            
            {categoryData.channels.map(channel => (
              <div key={channel.name} className="channel-card">
                <div className="channel-header">
                  <h4>{channel.name}</h4>
                  <div className="percentage-input">
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="0.1"
                      value={configuration[channel.name]?.percentage || 0}
                      onChange={(e) => handlePercentageChange(channel.name, e.target.value)}
                    />
                    <span>%</span>
                  </div>
                </div>
                
                <div className="channel-details">
                  {channel.cacRanges && (
                    <div className="cac-ranges">
                      <h5>CAC Ranges:</h5>
                      {channel.cacRanges.map((range, idx) => (
                        <div key={idx} className="range-item">
                          <strong>{range.tier}:</strong> {range.budget} → CAC {range.cac} ({range.capacity})
                        </div>
                      ))}
                    </div>
                  )}
                  
                  {channel.cacStructure && (
                    <div className="cac-structure">
                      <h5>CAC Structure:</h5>
                      {Object.entries(channel.cacStructure).map(([key, value]) => (
                        <div key={key} className="structure-item">
                          <strong>{key.replace(/([A-Z])/g, ' $1').trim()}:</strong> {value}
                        </div>
                      ))}
                    </div>
                  )}
                  
                  {channel.phases && (
                    <div className="phases">
                      <h5>CAC Evolution:</h5>
                      <div className="phase-settings">
                        <label>
                          <input
                            type="radio"
                            checked={contentSettings.usePreset}
                            onChange={() => setContentSettings(prev => ({ ...prev, usePreset: true }))}
                          />
                          Use System Presets (Recommended)
                        </label>
                        <label>
                          <input
                            type="radio"
                            checked={!contentSettings.usePreset}
                            onChange={() => setContentSettings(prev => ({ ...prev, usePreset: false }))}
                          />
                          Custom Adjustment
                        </label>
                      </div>
                      
                      {channel.phases.map((phase, idx) => (
                        <div key={idx} className="phase-item">
                          <strong>{phase.phase}:</strong>
                          {contentSettings.usePreset ? (
                            <span>CAC {phase.cac}, {phase.users}</span>
                          ) : (
                            <div className="custom-inputs">
                              CAC: $<input
                                type="number"
                                value={contentSettings.customPhases[phase.phase]?.cac || phase.cac.replace('$', '')}
                                onChange={(e) => handleContentPhaseCustomization(phase.phase, 'cac', e.target.value)}
                              />
                              Users: <input
                                type="number"
                                value={contentSettings.customPhases[phase.phase]?.users || parseInt(phase.users)}
                                onChange={(e) => handleContentPhaseCustomization(phase.phase, 'users', e.target.value)}
                              />/month
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                  
                  <div className="acquisition-time">
                    <strong>Acquisition Time:</strong> {channel.acquisitionTime}
                  </div>
                  
                  {channel.specialValue && (
                    <div className="special-value">
                      <strong>Special Value:</strong> {channel.specialValue}
                    </div>
                  )}
                </div>
                
                {errors[channel.name] && (
                  <div className="error">{errors[channel.name]}</div>
                )}
              </div>
            ))}
          </div>
        ))}
      </div>

      {errors.total && (
        <div className="error total-error">{errors.total}</div>
      )}

      <div className="config-summary">
        <h3>Configuration Summary</h3>
        <div className="summary-list">
          {Object.entries(configuration).map(([channel, config]) => (
            config.percentage > 0 && (
              <div key={channel} className="summary-item">
                <span>{channel}</span>
                <span>{config.percentage.toFixed(1)}%</span>
              </div>
            )
          ))}
        </div>
        <div className="total">
          <span>Total:</span>
          <span className={Math.abs(Object.values(configuration).reduce((sum, c) => sum + (c.percentage || 0), 0) - 100) > 0.01 ? 'error' : 'success'}>
            {Object.values(configuration).reduce((sum, c) => sum + (c.percentage || 0), 0).toFixed(1)}%
          </span>
        </div>
      </div>

      <button 
        className="submit-button"
        onClick={handleSubmit}
        disabled={Object.keys(errors).length > 0}
      >
        Continue to Budget Setting
      </button>
    </div>
  );
}

export default ChannelConfig;