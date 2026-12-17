/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { CortexStoreProvider, useCortex } from './context/CortexStore';
import { isSupabaseConfigured } from './lib/supabase';
import { SupabaseNotConfigured } from './components/common/SupabaseNotConfigured';
import { SignInScreen } from './components/auth/SignInScreen';
import { AppHeader } from './components/layout/AppHeader';
import { AppSidebar } from './components/layout/AppSidebar';
import { MobileNavBar } from './components/layout/MobileNavBar';
import { GlobalSearchModal } from './components/common/GlobalSearchModal';
import { GlobalCaptureSheet } from './components/common/GlobalCaptureSheet';
import { MaatLogo } from './components/common/MaatLogo';
import { Plus } from 'lucide-react';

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
  const { session, authInitializing, refreshData, cloudError, setGlobalCaptureOpen } = useCortex();

  // While Supabase restores or refreshes a persisted session, avoid flashing a login screen
  if (authInitializing) {
    return (
      <div className="min-h-screen bg-bg text-text flex flex-col items-center justify-center p-6 font-sans">
        <div className="flex flex-col items-center gap-4 text-center">
          <MaatLogo size="lg" showWordmark={true} />
          <div className="flex items-center gap-2 text-xs font-mono text-text-muted">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            <span>Restoring commander session...</span>
          </div>
        </div>
      </div>
    );
  }

  // Only prompt for authentication when no valid session exists (new device, expired/revoked, or signed out)
  if (!session) {
    return <SignInScreen onSignedIn={refreshData} />;
  }

  return (
    <div className="min-h-screen bg-bg text-text flex flex-col font-sans selection:bg-primary/20 selection:text-primary transition-colors relative">
      {/* Sticky Top App Header */}
      <div className="sticky top-0 z-40 w-full backdrop-blur-md">
        <AppHeader />
      </div>

      {/* Cloud Error Alert if write or sync failed */}
      {cloudError && (
        <div className="bg-danger/15 border-b border-danger/30 text-danger text-xs px-4 py-2 text-center font-mono flex items-center justify-center gap-2">
          <span>Cloud operation failed: {cloudError}</span>
        </div>
      )}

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

      {/* Floating Thumb Action Button for fast capture (reachable on mobile above nav, bottom-right) */}
      <button
        onClick={() => setGlobalCaptureOpen(true)}
        className="fixed bottom-20 right-4 md:bottom-8 md:right-8 z-30 w-13 h-13 rounded-full brand-gradient text-white shadow-xl hover:opacity-95 active:scale-95 transition-all flex items-center justify-center border border-white/20"
        title="Quick Capture Note, File, or Import"
        aria-label="Quick Capture"
      >
        <Plus className="w-6 h-6 stroke-[2.5]" />
      </button>

      {/* Mobile Bottom Nav Bar */}
      <MobileNavBar />

      {/* Universal Search Modal (Cmd+K) */}
      <GlobalSearchModal />

      {/* Global Capture Sheet / Modal */}
      <GlobalCaptureSheet />
    </div>
  );
};

export default function App() {
  if (!isSupabaseConfigured) {
    return <SupabaseNotConfigured />;
  }

  return (
    <CortexStoreProvider>
      <MainShell />
    </CortexStoreProvider>
  );
}
