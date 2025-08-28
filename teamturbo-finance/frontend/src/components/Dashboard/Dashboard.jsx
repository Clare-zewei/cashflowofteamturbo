import React from 'react';
import './Dashboard.css';

function Dashboard({ totalBudget, setTotalBudget, configuration, onCalculate, onBack }) {
  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  const calculateChannelBudget = (percentage) => {
    return (totalBudget * percentage / 100);
  };

  return (
    <div className="dashboard">
      <h2>Budget Allocation Dashboard</h2>
      
      <div className="budget-input-section">
        <label htmlFor="total-budget">Total Marketing Budget</label>
        <div className="budget-input-wrapper">
          <span className="currency-symbol">$</span>
          <input
            id="total-budget"
            type="number"
            min="1000"
            step="1000"
            value={totalBudget}
            onChange={(e) => setTotalBudget(parseFloat(e.target.value) || 0)}
          />
        </div>
        <div className="budget-presets">
          <button onClick={() => setTotalBudget(25000)}>$25,000</button>
          <button onClick={() => setTotalBudget(50000)}>$50,000</button>
          <button onClick={() => setTotalBudget(100000)}>$100,000</button>
          <button onClick={() => setTotalBudget(200000)}>$200,000</button>
        </div>
      </div>

      <div className="allocation-preview">
        <h3>Budget Allocation Preview</h3>
        <div className="allocation-table">
          <div className="table-header">
            <span>Channel</span>
            <span>Percentage</span>
            <span>Budget</span>
          </div>
          {Object.entries(configuration).map(([channel, config]) => (
            config.percentage > 0 && (
              <div key={channel} className="table-row">
                <span className="channel-name">{channel}</span>
                <span className="percentage">{config.percentage.toFixed(1)}%</span>
                <span className="budget">{formatCurrency(calculateChannelBudget(config.percentage))}</span>
              </div>
            )
          ))}
          <div className="table-footer">
            <span>Total</span>
            <span>{Object.values(configuration).reduce((sum, c) => sum + (c.percentage || 0), 0).toFixed(1)}%</span>
            <span>{formatCurrency(totalBudget)}</span>
          </div>
        </div>
      </div>

      <div className="quick-insights">
        <h3>Quick Insights</h3>
        <div className="insights-grid">
          <div className="insight-card">
            <h4>Paid Channels</h4>
            <p className="insight-value">
              {formatCurrency(
                calculateChannelBudget(configuration['Google Ads']?.percentage || 0) +
                calculateChannelBudget(configuration['LinkedIn']?.percentage || 0)
              )}
            </p>
            <p className="insight-label">Direct Response Budget</p>
          </div>
          
          <div className="insight-card">
            <h4>Relationship Channels</h4>
            <p className="insight-value">
              {formatCurrency(
                calculateChannelBudget(configuration['Customer Referral']?.percentage || 0) +
                calculateChannelBudget(configuration['Event/Trade Show']?.percentage || 0)
              )}
            </p>
            <p className="insight-label">Relationship Building Budget</p>
          </div>
          
          <div className="insight-card">
            <h4>Content & SEO</h4>
            <p className="insight-value">
              {formatCurrency(
                calculateChannelBudget(configuration['Content Marketing + SEO']?.percentage || 0)
              )}
            </p>
            <p className="insight-label">Long-term Investment</p>
          </div>
        </div>
      </div>

      <div className="action-buttons">
        <button className="back-button" onClick={onBack}>
          Back to Configuration
        </button>
        <button className="calculate-button" onClick={onCalculate}>
          Calculate Detailed CAC Analysis
        </button>
      </div>
    </div>
  );
}

export default Dashboard;