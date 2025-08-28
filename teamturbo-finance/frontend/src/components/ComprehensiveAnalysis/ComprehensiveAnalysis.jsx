import React from 'react';
import { LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import './ComprehensiveAnalysis.css';

function ComprehensiveAnalysis({ analysisData, onBack }) {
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

  if (!analysisData) {
    return <div className="comprehensive-analysis loading">Loading analysis...</div>;
  }

  const { 
    allocationResults, 
    revenueForecast, 
    financialAnalysis, 
    dashboard, 
    summary 
  } = analysisData;

  // Prepare chart data
  const financialChartData = financialAnalysis.monthlyAnalysis.map(month => ({
    month: `M${month.month}`,
    revenue: month.revenue,
    costs: month.totalCosts,
    profit: month.netProfit,
    cumulativeCash: month.cumulativeCash,
    mrr: month.mrr,
    customers: month.totalCustomers
  }));

  const channelContributionData = Object.entries(revenueForecast.summary.channelContributions).map(([channel, data]) => ({
    channel: channel.replace(' + SEO', ''),
    customers: data.customers,
    percentage: data.percentage,
    ltvMultiplier: data.ltvMultiplier
  }));

  const getRecommendationIcon = (type) => {
    const icons = {
      critical: '🚨',
      warning: '⚠️',
      optimization: '🔧',
      growth: '📈',
      positive: '✅',
      info: 'ℹ️'
    };
    return icons[type] || 'ℹ️';
  };

  const getPriorityColor = (priority) => {
    const colors = {
      high: '#e53e3e',
      medium: '#ed8936',
      low: '#48bb78',
      info: '#4299e1'
    };
    return colors[priority] || '#4a5568';
  };

  return (
    <div className="comprehensive-analysis">
      <div className="analysis-header">
        <div className="header-content">
          <h1>Comprehensive Financial Analysis</h1>
          <p className="analysis-subtitle">
            {summary.timeFrame}-month forecast • ${formatCurrency(summary.totalBudget)} marketing budget
          </p>
        </div>
        <button className="back-button" onClick={onBack}>
          ← Back to Dashboard
        </button>
      </div>

      {/* Executive Summary */}
      <div className="executive-summary">
        <h2>Executive Summary</h2>
        <div className="summary-grid">
          <div className="summary-card">
            <h3>Break-Even Point</h3>
            <p className="summary-value">
              {summary.breakEvenMonth ? `Month ${summary.breakEvenMonth}` : 'Beyond forecast'}
            </p>
          </div>
          <div className="summary-card">
            <h3>Ending MRR</h3>
            <p className="summary-value">{formatCurrency(Math.max(0, summary.endingMRR))}</p>
          </div>
          <div className="summary-card">
            <h3>Total Customers</h3>
            <p className="summary-value">{formatNumber(revenueForecast.summary.totalCustomers)}</p>
          </div>
          <div className="summary-card">
            <h3>Final Cash Position</h3>
            <p className={`summary-value ${summary.endingCash < 0 ? 'negative' : 'positive'}`}>
              {formatCurrency(summary.endingCash)}
            </p>
          </div>
        </div>
      </div>

      {/* Financial Projections Chart */}
      <div className="chart-section">
        <h2>Financial Projections</h2>
        <div className="chart-container large">
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={financialChartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis yAxisId="left" />
              <YAxis yAxisId="right" orientation="right" />
              <Tooltip formatter={(value, name) => [formatCurrency(value), name]} />
              <Legend />
              <Line 
                yAxisId="left"
                type="monotone" 
                dataKey="revenue" 
                stroke="#48bb78" 
                strokeWidth={3}
                name="Monthly Revenue"
              />
              <Line 
                yAxisId="left"
                type="monotone" 
                dataKey="costs" 
                stroke="#e53e3e" 
                strokeWidth={3}
                name="Monthly Costs"
              />
              <Line 
                yAxisId="left"
                type="monotone" 
                dataKey="profit" 
                stroke="#4299e1" 
                strokeWidth={3}
                name="Net Profit"
              />
              <Line 
                yAxisId="right"
                type="monotone" 
                dataKey="cumulativeCash" 
                stroke="#ed8936" 
                strokeWidth={2}
                strokeDasharray="5 5"
                name="Cash Position"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Revenue Growth & Customer Acquisition */}
      <div className="dual-chart-section">
        <div className="chart-section half">
          <h3>Revenue Growth Trajectory</h3>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={financialChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(value) => formatCurrency(value)} />
                <Area 
                  type="monotone" 
                  dataKey="mrr" 
                  stroke="#4299e1" 
                  fill="#4299e1" 
                  fillOpacity={0.3}
                  name="MRR"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="chart-section half">
          <h3>Customer Growth</h3>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={financialChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Area 
                  type="monotone" 
                  dataKey="customers" 
                  stroke="#48bb78" 
                  fill="#48bb78" 
                  fillOpacity={0.3}
                  name="Total Customers"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Channel Performance Analysis */}
      <div className="channel-analysis">
        <h2>Channel Performance Analysis</h2>
        <div className="channel-metrics-grid">
          <div className="channel-chart">
            <h3>Customer Acquisition by Channel</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={channelContributionData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="channel" angle={-45} textAnchor="end" height={80} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="customers" fill="#4299e1" name="Customers" />
              </BarChart>
            </ResponsiveContainer>
          </div>
          
          <div className="channel-quality">
            <h3>Channel Quality Analysis</h3>
            <div className="quality-list">
              {channelContributionData
                .sort((a, b) => b.ltvMultiplier - a.ltvMultiplier)
                .map((channel, index) => (
                  <div key={index} className="quality-item">
                    <div className="quality-header">
                      <span className="quality-channel">{channel.channel}</span>
                      <span className="quality-multiplier">{channel.ltvMultiplier}x LTV</span>
                    </div>
                    <div className="quality-stats">
                      <span className="quality-customers">{channel.customers} customers</span>
                      <span className="quality-share">{channel.percentage.toFixed(1)}% of total</span>
                    </div>
                    <div className="quality-bar">
                      <div 
                        className="quality-fill"
                        style={{ 
                          width: `${channel.ltvMultiplier * 40}%`,
                          backgroundColor: index === 0 ? '#48bb78' : index === 1 ? '#4299e1' : '#ed8936'
                        }}
                      />
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </div>

      {/* Key Milestones */}
      <div className="milestones-section">
        <h2>Key Financial Milestones</h2>
        <div className="timeline">
          {summary.breakEvenMonth && (
            <div className="milestone">
              <div className="milestone-marker break-even" />
              <div className="milestone-content">
                <h4>Break-Even Point</h4>
                <p>Month {summary.breakEvenMonth}</p>
                <span className="milestone-description">Revenue equals costs</span>
              </div>
            </div>
          )}
          
          {financialAnalysis.summary.cashFlowPositiveMonth && (
            <div className="milestone">
              <div className="milestone-marker cash-positive" />
              <div className="milestone-content">
                <h4>Cash Flow Positive</h4>
                <p>Month {financialAnalysis.summary.cashFlowPositiveMonth}</p>
                <span className="milestone-description">Positive monthly cash flow</span>
              </div>
            </div>
          )}
          
          <div className="milestone">
            <div className="milestone-marker end-state" />
            <div className="milestone-content">
              <h4>Forecast End State</h4>
              <p>Month {summary.timeFrame}</p>
              <span className="milestone-description">
                {formatCurrency(Math.max(0, summary.endingMRR))} MRR, {formatNumber(revenueForecast.summary.totalCustomers)} customers
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Recommendations */}
      <div className="recommendations-section">
        <h2>Strategic Recommendations</h2>
        <div className="recommendations-grid">
          {financialAnalysis.recommendations.map((rec, index) => (
            <div key={index} className={`recommendation ${rec.type}`}>
              <div className="rec-header">
                <span className="rec-icon">{getRecommendationIcon(rec.type)}</span>
                <div className="rec-title">
                  <h4>{rec.category.replace('_', ' ').toUpperCase()}</h4>
                  <span 
                    className="rec-priority"
                    style={{ color: getPriorityColor(rec.priority) }}
                  >
                    {rec.priority.toUpperCase()}
                  </span>
                </div>
              </div>
              <p className="rec-message">{rec.message}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Risk Assessment */}
      <div className="risk-section">
        <h2>Risk Assessment</h2>
        <div className="risk-grid">
          <div className="risk-card">
            <h3>Cash Flow Risk</h3>
            <div className={`risk-level ${summary.endingCash < 0 ? 'high' : summary.endingCash < 100000 ? 'medium' : 'low'}`}>
              {summary.endingCash < 0 ? 'High Risk' : summary.endingCash < 100000 ? 'Medium Risk' : 'Low Risk'}
            </div>
            <p>
              {summary.endingCash < 0 
                ? 'Cash shortfall projected. Consider raising funds or reducing costs.'
                : summary.endingCash < 100000
                ? 'Limited cash reserves at forecast end. Monitor closely.'
                : 'Strong cash position maintained throughout forecast period.'
              }
            </p>
          </div>

          <div className="risk-card">
            <h3>Growth Sustainability</h3>
            <div className={`risk-level ${!summary.breakEvenMonth ? 'high' : summary.breakEvenMonth > 24 ? 'medium' : 'low'}`}>
              {!summary.breakEvenMonth ? 'High Risk' : summary.breakEvenMonth > 24 ? 'Medium Risk' : 'Low Risk'}
            </div>
            <p>
              {!summary.breakEvenMonth 
                ? 'Break-even not achieved within forecast period.'
                : summary.breakEvenMonth > 24
                ? 'Long path to profitability may strain resources.'
                : 'Sustainable growth trajectory with reasonable break-even timeline.'
              }
            </p>
          </div>

          <div className="risk-card">
            <h3>Market Diversification</h3>
            <div className={`risk-level ${channelContributionData.length < 3 ? 'high' : channelContributionData.some(c => c.percentage > 60) ? 'medium' : 'low'}`}>
              {channelContributionData.length < 3 ? 'High Risk' : channelContributionData.some(c => c.percentage > 60) ? 'Medium Risk' : 'Low Risk'}
            </div>
            <p>
              {channelContributionData.length < 3
                ? 'Limited channel diversity increases dependency risk.'
                : channelContributionData.some(c => c.percentage > 60)
                ? 'Heavy reliance on single channel creates vulnerability.'
                : 'Well-diversified acquisition strategy reduces market risk.'
              }
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ComprehensiveAnalysis;