import React, { useState } from 'react';
import Dashboard from './components/Dashboard/Dashboard';
import ChannelConfig from './components/ChannelConfig/ChannelConfig';
import AllocationResult from './components/AllocationResult/AllocationResult';
import CACAnalysis from './components/CACAnalysis/CACAnalysis';
import FinancialDashboard from './components/FinancialDashboard/FinancialDashboard';
import ComprehensiveAnalysis from './components/ComprehensiveAnalysis/ComprehensiveAnalysis';
import './styles/App.css';

function App() {
  const [currentStep, setCurrentStep] = useState(1);
  const [totalBudget, setTotalBudget] = useState(50000);
  const [configuration, setConfiguration] = useState({});
  const [allocationResults, setAllocationResults] = useState(null);
  const [comprehensiveAnalysis, setComprehensiveAnalysis] = useState(null);
  const [showFinancialDashboard, setShowFinancialDashboard] = useState(false);

  const handleConfigurationComplete = (config) => {
    setConfiguration(config);
    setCurrentStep(2);
  };

  const handleCalculateAllocation = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/allocations/calculate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          totalBudget,
          configuration,
          timeFrame: 12
        }),
      });
      
      const data = await response.json();
      setAllocationResults(data);
      setCurrentStep(3);
    } catch (error) {
      console.error('Error calculating allocation:', error);
    }
  };

  const handleViewFinancialDashboard = () => {
    setShowFinancialDashboard(true);
  };

  const handleGenerateComprehensiveAnalysis = async (timeFrame = 36) => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/financial/comprehensive-analysis`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          totalBudget,
          allocationConfiguration: configuration,
          timeFrame
        }),
      });
      
      const data = await response.json();
      setComprehensiveAnalysis(data);
    } catch (error) {
      console.error('Error generating comprehensive analysis:', error);
    }
  };

  const handleBackFromAnalysis = () => {
    setComprehensiveAnalysis(null);
  };

  const handleBackFromDashboard = () => {
    setShowFinancialDashboard(false);
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>TeamTurbo Financial Planning Platform</h1>
        <div className="step-indicator">
          {comprehensiveAnalysis ? (
            <div className="step active">Financial Analysis</div>
          ) : showFinancialDashboard ? (
            <div className="step active">Financial Dashboard</div>
          ) : (
            <>
              <div className={`step ${currentStep >= 1 ? 'active' : ''}`}>
                1. Configure Channels
              </div>
              <div className={`step ${currentStep >= 2 ? 'active' : ''}`}>
                2. Set Budget
              </div>
              <div className={`step ${currentStep >= 3 ? 'active' : ''}`}>
                3. View Results
              </div>
            </>
          )}
        </div>
        <div className="nav-actions">
          {!showFinancialDashboard && !comprehensiveAnalysis && (
            <button className="nav-button" onClick={handleViewFinancialDashboard}>
              📊 Financial Dashboard
            </button>
          )}
        </div>
      </header>

      <main className="app-main">
        {comprehensiveAnalysis ? (
          <ComprehensiveAnalysis 
            analysisData={comprehensiveAnalysis}
            onBack={handleBackFromAnalysis}
          />
        ) : showFinancialDashboard ? (
          <FinancialDashboard 
            allocationResults={allocationResults}
            onGenerateComprehensiveAnalysis={handleGenerateComprehensiveAnalysis}
            onBack={handleBackFromDashboard}
          />
        ) : currentStep === 1 ? (
          <ChannelConfig 
            onComplete={handleConfigurationComplete}
            initialConfig={configuration}
          />
        ) : currentStep === 2 ? (
          <Dashboard
            totalBudget={totalBudget}
            setTotalBudget={setTotalBudget}
            configuration={configuration}
            onCalculate={handleCalculateAllocation}
            onBack={() => setCurrentStep(1)}
          />
        ) : currentStep === 3 && allocationResults ? (
          <>
            <AllocationResult 
              results={allocationResults}
              onBack={() => setCurrentStep(2)}
              onViewDashboard={handleViewFinancialDashboard}
            />
            <CACAnalysis 
              results={allocationResults}
              totalBudget={totalBudget}
            />
          </>
        ) : null}
      </main>
    </div>
  );
}

export default App;