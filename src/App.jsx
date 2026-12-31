import React, { useState } from 'react';
import { AppShell } from './components/common/AppShell';
import { LandingPage } from './pages/LandingPage';
import { ScenarioBuilderPage } from './pages/ScenarioBuilderPage';
import { SimulatorPage } from './pages/SimulatorPage';
import { ScoringPage } from './pages/ScoringPage';
import { AARPage } from './pages/AARPage';
import { InstructorPage } from './pages/InstructorPage';
import { SettingsPage } from './pages/SettingsPage';
import { LoginPage } from './pages/LoginPage';
import { OfficerDashboardPage } from './pages/OfficerDashboardPage';
import { ThreatIntelPage } from './pages/ThreatIntelPage';
import { DronePage } from './pages/DronePage';
import { LoginModal } from './components/auth/LoginModal';
import { useSettings } from './context/SettingsContext';

export default function App() {
  const [activeTab, setActiveTab] = useState('landing');
  const [selectedDroneId, setSelectedDroneId] = useState('shahed_delta');
  const { lowGraphics } = useSettings();

  const openDrone = (droneId) => {
    if (droneId) setSelectedDroneId(droneId);
    setActiveTab('drone');
  };

  return (
    <AppShell activeTab={activeTab} onTabChange={setActiveTab}>
      {/* Military Authentication Modal */}
      <LoginModal />

      {activeTab === 'landing' && (
        <LandingPage
          onStartTraining={() => setActiveTab('builder')}
          onViewDashboard={() => setActiveTab('dashboard')}
          onLaunchSimulator={() => setActiveTab('simulator')}
          onExploreDrones={openDrone}
          lowGraphics={lowGraphics}
        />
      )}

      {activeTab === 'dashboard' && (
        <OfficerDashboardPage
          onNavigate={(tab) => setActiveTab(tab)}
        />
      )}

      {activeTab === 'login' && (
        <LoginPage
          onLoginSuccess={(target) => setActiveTab(target || 'landing')}
        />
      )}

      {activeTab === 'builder' && (
        <ScenarioBuilderPage
          onLaunchSimulation={() => setActiveTab('simulator')}
        />
      )}

      {activeTab === 'simulator' && (
        <SimulatorPage
          onFinishToScoring={() => setActiveTab('scoring')}
        />
      )}

      {activeTab === 'scoring' && (
        <ScoringPage
          onGoToAAR={() => setActiveTab('aar')}
          onRetryScenario={() => setActiveTab('simulator')}
        />
      )}

      {activeTab === 'aar' && (
        <AARPage
          onLaunchRemediationDrill={() => setActiveTab('builder')}
        />
      )}

      {activeTab === 'instructor' && <InstructorPage />}

      {activeTab === 'intel' && <ThreatIntelPage />}

      {activeTab === 'drone' && (
        <DronePage
          initialDroneId={selectedDroneId}
          onBackToDashboard={() => setActiveTab('landing')}
          onLaunchSimulation={() => setActiveTab('simulator')}
        />
      )}

      {activeTab === 'settings' && <SettingsPage />}
    </AppShell>
  );
}
