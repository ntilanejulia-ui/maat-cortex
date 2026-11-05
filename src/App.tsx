/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { CortexStoreProvider, useCortex } from './context/CortexStore';
import { AppHeader } from './components/layout/AppHeader';
import { AppSidebar } from './components/layout/AppSidebar';
import { MobileNavBar } from './components/layout/MobileNavBar';
import { GlobalSearchModal } from './components/common/GlobalSearchModal';

// 15 Workspaces
import { CommandCentreWorkspace } from './workspaces/CommandCentreWorkspace';
import { NexusPrimeWorkspace } from './workspaces/NexusPrimeWorkspace';
import { CortexBrainWorkspace } from './workspaces/CortexBrainWorkspace';
import { AgentDirectoryWorkspace } from './workspaces/AgentDirectoryWorkspace';
import { ProjectsWorkspace } from './workspaces/ProjectsWorkspace';
import { TaskManagementWorkspace } from './workspaces/TaskManagementWorkspace';
import { GoalsOutcomesWorkspace } from './workspaces/GoalsOutcomesWorkspace';
import { CommunicationsWorkspace } from './workspaces/CommunicationsWorkspace';
import { AutonomousOrchestrationWorkspace } from './workspaces/AutonomousOrchestrationWorkspace';
import { DecisionsGovernanceWorkspace } from './workspaces/DecisionsGovernanceWorkspace';
import { KnowledgeGraphWorkspace } from './workspaces/KnowledgeGraphWorkspace';
import { FilesDocumentsWorkspace } from './workspaces/FilesDocumentsWorkspace';
import { SystemsIntegrationsWorkspace } from './workspaces/SystemsIntegrationsWorkspace';
import { ReportsInsightsWorkspace } from './workspaces/ReportsInsightsWorkspace';
import { SettingsControlWorkspace } from './workspaces/SettingsControlWorkspace';

const WorkspaceRouter: React.FC = () => {
  const { activeWorkspace } = useCortex();

  switch (activeWorkspace) {
    case 'command_centre':
      return <CommandCentreWorkspace />;
    case 'nexus_prime':
      return <NexusPrimeWorkspace />;
    case 'cortex_brain':
      return <CortexBrainWorkspace />;
    case 'agent_directory':
      return <AgentDirectoryWorkspace />;
    case 'projects':
      return <ProjectsWorkspace />;
    case 'tasks':
      return <TaskManagementWorkspace />;
    case 'goals':
      return <GoalsOutcomesWorkspace />;
    case 'comms':
      return <CommunicationsWorkspace />;
    case 'orchestration':
      return <AutonomousOrchestrationWorkspace />;
    case 'decisions':
      return <DecisionsGovernanceWorkspace />;
    case 'knowledge_graph':
      return <KnowledgeGraphWorkspace />;
    case 'files':
      return <FilesDocumentsWorkspace />;
    case 'integrations':
      return <SystemsIntegrationsWorkspace />;
    case 'reports':
      return <ReportsInsightsWorkspace />;
    case 'settings':
      return <SettingsControlWorkspace />;
    default:
      return <CommandCentreWorkspace />;
  }
};

const MainShell: React.FC = () => {
  const { isDemoDataLoaded } = useCortex();

  const headerOffset = isDemoDataLoaded ? '116px' : '88px';

  return (
    <div
      className="min-h-screen bg-bg text-text flex flex-col font-sans selection:bg-primary/20 selection:text-primary transition-colors"
      style={{ '--banner-header-offset': headerOffset } as React.CSSProperties}
    >
      {/* Sticky Unified Top Bar: Prototype Banner + Demo Notice + Header */}
      <div className="sticky top-0 z-50 w-full backdrop-blur-md">
        {/* Global Prototype Banner: Always Visible across all 15 workspaces */}
        <div className="h-8 bg-warning/15 border-b border-warning/30 text-warning text-xs px-4 text-center font-mono font-semibold tracking-wide flex items-center justify-center gap-2">
          <span>PROTOTYPE: SIMULATED DATA. No live systems connected.</span>
        </div>

        {/* Demo Data Loaded Banner: Displayed while sample demo data is active */}
        {isDemoDataLoaded && (
          <div className="h-7 bg-primary/10 border-b border-primary/25 text-primary text-[11px] px-4 text-center font-mono font-medium tracking-wide flex items-center justify-center gap-2">
            <span>DEMO DATA LOADED: all records are samples.</span>
          </div>
        )}

        {/* App Header Navigation */}
        <AppHeader />
      </div>

      <div className="flex-1 flex">
        {/* Navigation Sidebar */}
        <AppSidebar />

        {/* Workspace Main Canvas */}
        <main className="flex-1 md:pl-64 transition-all">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 md:pb-10">
            <WorkspaceRouter />
          </div>
        </main>
      </div>

      {/* Ergonomic Mobile Bottom Nav Bar */}
      <MobileNavBar />

      {/* Universal Search Modal (Cmd+K) */}
      <GlobalSearchModal />
    </div>
  );
};

export default function App() {
  return (
    <CortexStoreProvider>
      <MainShell />
    </CortexStoreProvider>
  );
}
