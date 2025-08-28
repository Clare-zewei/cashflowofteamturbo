import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import './CACAnalysis.css';

function CACAnalysis({ results, totalBudget }) {
  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  const timelineData = results.summary.timeline.map(month => ({
    month: `M${month.month}`,
    users: month.users,
    budget: month.budget,
    cumulativeUsers: results.summary.timeline
      .slice(0, month.month)
      .reduce((sum, m) => sum + m.users, 0),
    cac: month.budget / month.users || 0
  }));

  const cacEfficiencyData = results.channels
    .sort((a, b) => a.averageCAC - b.averageCAC)
    .map(channel => ({
      channel: channel.channel,
      cac: channel.averageCAC,
      efficiency: channel.expectedUsers / channel.allocatedBudget * 10000,
      users: channel.expectedUsers
    }));

  const getRecommendationIcon = (type) => {
    switch(type) {
      case 'warning': return '⚠️';
      case 'optimization': return '🔧';
      case 'suggestion': return '💡';
      case 'positive': return '✅';
      default: return 'ℹ️';
    }
  };

  const getPriorityColor = (priority) => {
    switch(priority) {
      case 'high': return '#ff4444';
      case 'medium': return '#ff8800';
      case 'low': return '#ffbb33';
      case 'info': return '#33b5e5';
      default: return '#999999';
    }
  };

  return (
    <div className="cac-analysis">
      <h2>CAC Analysis & Optimization</h2>

      <div className="cac-overview">
        <div className="metric-card">
          <h3>Overall CAC Performance</h3>
          <div className="metric-grid">
            <div className="metric">
              <span className="label">Weighted Average CAC</span>
              <span className="value">{formatCurrency(results.summary.weightedCAC)}</span>
            </div>
            <div className="metric">
              <span className="label">Best CAC Channel</span>
              <span className="value">
                {results.channels.reduce((best, channel) => 
                  channel.averageCAC < best.averageCAC ? channel : best
                ).channel}
              </span>
            </div>
            <div className="metric">
              <span className="label">Highest CAC Channel</span>
              <span className="value">
                {results.channels.reduce((highest, channel) => 
                  channel.averageCAC > highest.averageCAC ? channel : highest
                ).channel}
              </span>
            </div>
            <div className="metric">
              <span className="label">CAC Range</span>
              <span className="value">
                {formatCurrency(Math.min(...results.channels.map(c => c.averageCAC)))} - 
                {formatCurrency(Math.max(...results.channels.map(c => c.averageCAC)))}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="timeline-analysis">
        <h3>User Acquisition Timeline</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={timelineData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis yAxisId="left" />
            <YAxis yAxisId="right" orientation="right" />
            <Tooltip />
            <Legend />
            <Line 
              yAxisId="left"
              type="monotone" 
              dataKey="users" 
              stroke="#8884d8" 
              name="Monthly Users"
              strokeWidth={2}
            />
            <Line 
              yAxisId="right"
              type="monotone" 
              dataKey="cumulativeUsers" 
              stroke="#82ca9d" 
              name="Cumulative Users"
              strokeWidth={2}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="cac-efficiency">
        <h3>CAC Efficiency Ranking</h3>
        <div className="efficiency-table">
          <div className="table-header">
            <span>Rank</span>
            <span>Channel</span>
            <span>CAC</span>
            <span>Users</span>
            <span>Efficiency Score</span>
          </div>
          {cacEfficiencyData.map((channel, index) => (
            <div key={channel.channel} className={`table-row rank-${index + 1}`}>
              <span className="rank">#{index + 1}</span>
              <span className="channel">{channel.channel}</span>
              <span className="cac">{formatCurrency(channel.cac)}</span>
              <span className="users">{channel.users}</span>
              <span className="efficiency">
                <div className="efficiency-bar">
                  <div 
                    className="efficiency-fill"
                    style={{ width: `${Math.min(channel.efficiency, 100)}%` }}
                  />
                </div>
                {channel.efficiency.toFixed(1)}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="recommendations">
        <h3>Optimization Recommendations</h3>
        <div className="recommendations-list">
          {results.recommendations.map((rec, index) => (
            <div key={index} className={`recommendation ${rec.type}`}>
              <div className="rec-header">
                <span className="rec-icon">{getRecommendationIcon(rec.type)}</span>
                <span 
                  className="rec-priority"
                  style={{ color: getPriorityColor(rec.priority) }}
                >
                  {rec.priority.toUpperCase()}
                </span>
              </div>
              <p className="rec-message">{rec.message}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="risk-analysis">
        <h3>Risk Diversification Analysis</h3>
        <div className="risk-metrics">
          <div className="risk-card">
            <h4>Channel Concentration</h4>
            <p>
              {results.channels.filter(c => c.allocatedBudget / totalBudget > 0.3).length > 0
                ? '⚠️ High concentration in ' + 
                  results.channels
                    .filter(c => c.allocatedBudget / totalBudget > 0.3)
                    .map(c => c.channel)
                    .join(', ')
                : '✅ Well diversified across channels'
              }
            </p>
          </div>
          
          <div className="risk-card">
            <h4>Category Balance</h4>
            <p>
              {Object.entries(
                results.channels.reduce((acc, channel) => {
                  acc[channel.category] = (acc[channel.category] || 0) + channel.allocatedBudget;
                  return acc;
                }, {})
              ).map(([category, budget]) => (
                <span key={category} className="category-balance">
                  {category.replace('_', ' ')}: {(budget / totalBudget * 100).toFixed(0)}%
                </span>
              ))}
            </p>
          </div>
          
          <div className="risk-card">
            <h4>Timeline Risk</h4>
            <p>
              {results.channels.some(c => c.acquisitionTime?.includes('month'))
                ? '⚠️ Some channels have delayed effectiveness. Plan for cash flow impact.'
                : '✅ Most channels provide quick results'
              }
            </p>
          </div>
        </div>
      </div>

      <div className="optimization-actions">
        <h3>Recommended Actions</h3>
        <ul className="actions-list">
          {results.summary.weightedCAC > 800 && (
            <li>Consider increasing budget allocation to lower-CAC channels</li>
          )}
          {results.channels.some(c => c.channel === 'Content Marketing + SEO' && c.allocatedBudget < totalBudget * 0.2) && (
            <li>Increase Content Marketing investment for sustainable long-term growth</li>
          )}
          {results.channels.filter(c => c.category === 'direct_response').length === results.channels.length && (
            <li>Add relationship-based channels to diversify acquisition sources</li>
          )}
          <li>Monitor actual CAC vs. projected CAC monthly</li>
          <li>Set up attribution tracking for all channels</li>
          <li>Review and adjust allocation quarterly based on performance</li>
        </ul>
      </div>
    </div>
  );
}

export default CACAnalysis;