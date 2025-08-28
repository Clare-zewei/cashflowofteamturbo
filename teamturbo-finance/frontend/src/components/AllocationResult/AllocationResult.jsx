import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import './AllocationResult.css';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

function AllocationResult({ results, onBack, onViewDashboard }) {
  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  const pieData = results.channels.map(channel => ({
    name: channel.channel,
    value: channel.allocatedBudget,
    users: channel.expectedUsers,
    cac: channel.averageCAC
  }));

  const barData = results.channels.map(channel => ({
    name: channel.channel.replace(' + SEO', ''),
    CAC: Math.round(channel.averageCAC),
    Users: channel.expectedUsers,
    Efficiency: Math.round(channel.expectedUsers / channel.allocatedBudget * 10000) / 10
  }));

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload[0]) {
      const data = payload[0].payload;
      return (
        <div className="custom-tooltip">
          <p className="label">{data.name}</p>
          <p>Budget: {formatCurrency(data.value)}</p>
          <p>Users: {data.users}</p>
          <p>CAC: {formatCurrency(data.cac)}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="allocation-result">
      <h2>Allocation Results</h2>
      
      <div className="summary-section">
        <div className="summary-card">
          <h3>Total Budget</h3>
          <p className="summary-value">{formatCurrency(results.totalBudget)}</p>
        </div>
        <div className="summary-card">
          <h3>Expected Users</h3>
          <p className="summary-value">{results.summary.totalUsers}</p>
        </div>
        <div className="summary-card">
          <h3>Weighted CAC</h3>
          <p className="summary-value">{formatCurrency(results.summary.weightedCAC)}</p>
        </div>
        <div className="summary-card">
          <h3>Time Frame</h3>
          <p className="summary-value">{results.timeFrame} months</p>
        </div>
      </div>

      <div className="charts-section">
        <div className="chart-container">
          <h3>Budget Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={(entry) => `${entry.name}: ${(entry.value / results.totalBudget * 100).toFixed(1)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-container">
          <h3>Channel Performance Comparison</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={barData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
              <YAxis yAxisId="left" orientation="left" stroke="#8884d8" />
              <YAxis yAxisId="right" orientation="right" stroke="#82ca9d" />
              <Tooltip />
              <Legend />
              <Bar yAxisId="left" dataKey="CAC" fill="#8884d8" name="CAC ($)" />
              <Bar yAxisId="right" dataKey="Users" fill="#82ca9d" name="Expected Users" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="detailed-results">
        <h3>Detailed Channel Analysis</h3>
        <div className="results-table">
          <div className="table-header">
            <span>Channel</span>
            <span>Category</span>
            <span>Budget</span>
            <span>Users</span>
            <span>CAC</span>
            <span>Acquisition Time</span>
          </div>
          {results.channels.map(channel => (
            <div key={channel.channel} className="table-row">
              <span className="channel-name">{channel.channel}</span>
              <span className="category">{channel.category.replace('_', ' ')}</span>
              <span className="budget">{formatCurrency(channel.allocatedBudget)}</span>
              <span className="users">{channel.expectedUsers}</span>
              <span className="cac">{formatCurrency(channel.averageCAC)}</span>
              <span className="time">{channel.acquisitionTime}</span>
            </div>
          ))}
        </div>
      </div>

      {results.channels.find(c => c.channel === 'Content Marketing + SEO')?.phases && (
        <div className="content-phases">
          <h3>Content Marketing Phase Analysis</h3>
          <div className="phases-table">
            <div className="table-header">
              <span>Month</span>
              <span>Phase</span>
              <span>Monthly Budget</span>
              <span>Users</span>
              <span>CAC</span>
              <span>Total Investment</span>
            </div>
            {results.channels.find(c => c.channel === 'Content Marketing + SEO').phases.map(phase => (
              <div key={phase.month} className="table-row">
                <span>Month {phase.month}</span>
                <span className="phase-name">{phase.phase}</span>
                <span>{formatCurrency(phase.budget)}</span>
                <span>{phase.users}</span>
                <span>{formatCurrency(phase.cac)}</span>
                <span>{formatCurrency(phase.totalInvestment)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="result-actions">
        <button className="back-button" onClick={onBack}>
          Adjust Budget
        </button>
        {onViewDashboard && (
          <button className="dashboard-button" onClick={onViewDashboard}>
            📊 View Financial Dashboard
          </button>
        )}
      </div>
    </div>
  );
}

export default AllocationResult;