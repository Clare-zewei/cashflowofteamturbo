import React, { useState, useEffect } from 'react';
import { LineChart, Line, AreaChart, Area, PieChart, Pie, Cell, ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import './FinancialDashboard.css';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

function FinancialDashboard({ allocationResults, onGenerateComprehensiveAnalysis, onBack }) {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [timeFrame, setTimeFrame] = useState(36);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/financial/dashboard`);
      const data = await response.json();
      setDashboardData(data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setLoading(false);
    }
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  const formatNumber = (value) => {
    return new Intl.NumberFormat('en-US').format(value);
  };

  const getHealthStatus = (runway) => {
    if (runway >= 18) return { status: 'Healthy', color: '#48bb78' };
    if (runway >= 12) return { status: 'Stable', color: '#ed8936' };
    if (runway >= 6) return { status: 'Warning', color: '#f56565' };
    return { status: 'Critical', color: '#e53e3e' };
  };

  const handleGenerateFullAnalysis = () => {
    if (onGenerateComprehensiveAnalysis) {
      onGenerateComprehensiveAnalysis(timeFrame);
    }
  };

  if (loading) {
    return <div className="financial-dashboard loading">Loading dashboard...</div>;
  }

  if (!dashboardData) {
    return <div className="financial-dashboard error">Error loading dashboard data</div>;
  }

  const { companyProfile, financialHealth, marketingMetrics, teamMetrics, alerts } = dashboardData;
  const healthStatus = getHealthStatus(financialHealth.cashRunway);

  return (
    <div className="financial-dashboard">
      <div className="dashboard-header">
        <div className="company-info">
          <h1>{companyProfile.company_name}</h1>
          <p className="company-subtitle">{companyProfile.industry} • Founded {new Date(companyProfile.founded_date).getFullYear()}</p>
        </div>
        <div className="health-indicator">
          <div className={`health-status ${healthStatus.status.toLowerCase()}`}>
            <span className="health-dot" style={{ backgroundColor: healthStatus.color }}></span>
            {healthStatus.status}
          </div>
        </div>
      </div>

      {alerts.length > 0 && (
        <div className="alerts-section">
          {alerts.map((alert, index) => (
            <div key={index} className={`alert alert-${alert.priority}`}>
              <span className="alert-icon">⚠️</span>
              <span className="alert-message">{alert.message}</span>
            </div>
          ))}
        </div>
      )}

      <div className="metrics-grid">
        {/* Financial Health Section */}
        <div className="metrics-section">
          <h2>Financial Health</h2>
          <div className="metrics-row">
            <div className="metric-card primary">
              <h3>Current MRR</h3>
              <p className="metric-value">{formatCurrency(financialHealth.currentMRR)}</p>
              <span className="metric-subtitle">Monthly Recurring Revenue</span>
            </div>
            <div className="metric-card">
              <h3>Cash Runway</h3>
              <p className="metric-value">{financialHealth.cashRunway}</p>
              <span className="metric-subtitle">months remaining</span>
            </div>
            <div className="metric-card">
              <h3>Monthly Burn</h3>
              <p className="metric-value">{formatCurrency(financialHealth.burnRate)}</p>
              <span className="metric-subtitle">operational costs</span>
            </div>
            <div className="metric-card">
              <h3>Growth Rate</h3>
              <p className="metric-value">{financialHealth.growthRate.toFixed(1)}%</p>
              <span className="metric-subtitle">monthly growth</span>
            </div>
          </div>
        </div>

        {/* Marketing Metrics Section */}
        <div className="metrics-section">
          <h2>Marketing Performance</h2>
          <div className="metrics-row">
            <div className="metric-card">
              <h3>Average CAC</h3>
              <p className="metric-value">{formatCurrency(marketingMetrics.averageCAC)}</p>
              <span className="metric-subtitle">customer acquisition cost</span>
            </div>
            <div className="metric-card">
              <h3>LTV/CAC Ratio</h3>
              <p className="metric-value">{marketingMetrics.ltvCacRatio.toFixed(1)}x</p>
              <span className="metric-subtitle">lifetime value ratio</span>
            </div>
            <div className="metric-card">
              <h3>Marketing ROI</h3>
              <p className="metric-value">{(marketingMetrics.marketingROI * 100).toFixed(0)}%</p>
              <span className="metric-subtitle">return on investment</span>
            </div>
            <div className="metric-card">
              <h3>Target Acquisitions</h3>
              <p className="metric-value">{Math.round(marketingMetrics.monthlyAcquisitionTarget)}</p>
              <span className="metric-subtitle">customers per month</span>
            </div>
          </div>
        </div>

        {/* Team Metrics Section */}
        <div className="metrics-section">
          <h2>Team & Operations</h2>
          <div className="metrics-row">
            <div className="metric-card">
              <h3>Team Size</h3>
              <p className="metric-value">{teamMetrics.currentTeamSize}</p>
              <span className="metric-subtitle">current employees</span>
            </div>
            <div className="metric-card">
              <h3>Team Cost</h3>
              <p className="metric-value">{formatCurrency(teamMetrics.currentTeamCost)}</p>
              <span className="metric-subtitle">monthly including benefits</span>
            </div>
            <div className="metric-card">
              <h3>Current Cash</h3>
              <p className="metric-value">{formatCurrency(companyProfile.current_cash)}</p>
              <span className="metric-subtitle">available funds</span>
            </div>
            <div className="metric-card">
              <h3>Current Customers</h3>
              <p className="metric-value">{formatNumber(companyProfile.current_customers)}</p>
              <span className="metric-subtitle">active subscribers</span>
            </div>
          </div>
        </div>
      </div>

      {/* Team Expansion Recommendations */}
      {teamMetrics.nextExpansionMRR && (
        <div className="expansion-section">
          <h2>Team Expansion Planning</h2>
          <div className="expansion-card">
            <div className="expansion-header">
              <h3>Next Recommended Hire</h3>
              <span className="expansion-trigger">
                At ${formatCurrency(teamMetrics.nextExpansionMRR.mrrTarget)} MRR
              </span>
            </div>
            <div className="expansion-details">
              <div className="expansion-role">
                <strong>{teamMetrics.nextExpansionMRR.role}</strong>
                <span className="expansion-cost">{formatCurrency(teamMetrics.nextExpansionMRR.cost)}/month</span>
              </div>
              <div className="expansion-progress">
                <div className="progress-bar">
                  <div 
                    className="progress-fill"
                    style={{ 
                      width: `${Math.min(100, (financialHealth.currentMRR / teamMetrics.nextExpansionMRR.mrrTarget) * 100)}%` 
                    }}
                  />
                </div>
                <span className="progress-text">
                  {Math.round((financialHealth.currentMRR / teamMetrics.nextExpansionMRR.mrrTarget) * 100)}% to target
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Channel Performance Preview */}
      {allocationResults && (
        <div className="channel-preview-section">
          <h2>Marketing Channel Performance</h2>
          <div className="channel-preview-grid">
            <div className="channel-chart">
              <h3>Budget Allocation</h3>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={allocationResults.channels.map((channel, index) => ({
                      name: channel.channel,
                      value: channel.allocatedBudget,
                      color: COLORS[index % COLORS.length]
                    }))}
                    cx="50%"
                    cy="50%"
                    outerRadius={60}
                    fill="#8884d8"
                    dataKey="value"
                    label={(entry) => `${entry.name}: ${((entry.value / allocationResults.totalBudget) * 100).toFixed(0)}%`}
                  >
                    {allocationResults.channels.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatCurrency(value)} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            
            <div className="channel-metrics">
              <h3>Efficiency Metrics</h3>
              <div className="channel-list">
                {allocationResults.channels
                  .sort((a, b) => a.averageCAC - b.averageCAC)
                  .slice(0, 3)
                  .map((channel, index) => (
                    <div key={index} className="channel-item">
                      <span className="channel-name">{channel.channel}</span>
                      <span className="channel-cac">{formatCurrency(channel.averageCAC)} CAC</span>
                      <span className="channel-users">{channel.expectedUsers} users</span>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="dashboard-actions">
        <div className="timeframe-selector">
          <label htmlFor="timeframe">Forecast Period:</label>
          <select 
            id="timeframe" 
            value={timeFrame} 
            onChange={(e) => setTimeFrame(parseInt(e.target.value))}
          >
            <option value={12}>12 months</option>
            <option value={24}>24 months</option>
            <option value={36}>36 months</option>
          </select>
        </div>
        
        <div className="dashboard-buttons">
          {onBack && (
            <button className="back-btn" onClick={onBack}>
              ← Back to Results
            </button>
          )}
          <button 
            className="generate-analysis-btn"
            onClick={handleGenerateFullAnalysis}
          >
            Generate Full Financial Analysis
          </button>
        </div>
      </div>
    </div>
  );
}

export default FinancialDashboard;