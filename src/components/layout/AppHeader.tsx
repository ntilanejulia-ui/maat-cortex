import React from 'react';
import { useCortex } from '../../context/CortexStore';
import { MaatLogo } from '../common/MaatLogo';
import {
  Search,
  Moon,
  Sun,
  ShieldCheck,
  Bell,
  Menu,
} from 'lucide-react';
import { WorkspaceId } from '../../types';

const WORKSPACE_TITLES: Record<WorkspaceId, string> = {
  command_centre: 'Command Centre',
  nexus_prime: 'Nexus Prime Leadership',
  cortex_brain: 'Cortex Brain Vault',
  agent_directory: 'Agent & Node Directory',
  projects: 'Project Portfolio',
  tasks: 'Task Management (/Q)',
  goals: 'Goals & Sustained Outcomes',
  comms: 'COMMS Message Centre',
  orchestration: 'Autonomous Orchestration',
  decisions: 'Decisions & Governance',
  knowledge_graph: 'Knowledge Relationship Graph',
  files: 'Files & Evidence Repository',
  integrations: 'Systems & MCP Integrations',
  reports: 'Reports & Intelligence Insights',
  settings: 'Settings & Commander Control',
};

export const AppHeader: React.FC = () => {
  const {
    activeWorkspace,
    isDarkMode,
    toggleDarkMode,
    currentUser,
    setMobileSidebarOpen,
    setGlobalSearchOpen,
    approvals,
    setActiveWorkspace,
  } = useCortex();

  const pendingApprovalsCount = approvals.filter((a) => a.status === 'pending').length;

  return (
    <header className="sticky top-0 z-30 h-14 bg-slate-950/90 dark:bg-slate-950/95 backdrop-blur-md border-b border-slate-800/80 px-4 md:px-6 flex items-center justify-between gap-4">
      {/* Zone 1: Brand & Mobile Toggle */}
      <div className="flex items-center gap-3 shrink-0">
        <button
          onClick={() => setMobileSidebarOpen(true)}
          className="md:hidden p-2 -ml-2 text-slate-400 hover:text-slate-100 hover:bg-slate-900 rounded-lg min-h-[44px] min-w-[44px] flex items-center justify-center transition-colors"
          aria-label="Open Workspace Navigation"
        >
          <Menu className="w-5 h-5" />
        </button>

        <MaatLogo size="sm" showWordmark={true} />

        <div className="hidden lg:flex items-center gap-2 text-xs text-slate-400 pl-4 border-l border-slate-800">
          <span>MA’AT Organization</span>
          <span aria-hidden="true" className="text-slate-600">/</span>
          <span className="text-amber-400 font-medium">
            {WORKSPACE_TITLES[activeWorkspace]}
          </span>
        </div>
      </div>

      {/* Zone 2: Universal Search Trigger */}
      <div className="flex-1 max-w-md hidden sm:block">
        <button
          onClick={() => setGlobalSearchOpen(true)}
          className="w-full flex items-center justify-between px-3.5 py-1.5 text-xs text-slate-400 bg-slate-900/80 hover:bg-slate-900 border border-slate-800 rounded-lg transition-colors group"
        >
          <div className="flex items-center gap-2.5">
            <Search className="w-3.5 h-3.5 text-slate-400 group-hover:text-amber-400 transition-colors" />
            <span className="truncate">Search tasks, brain documents, agents, decisions...</span>
          </div>
          <kbd className="hidden md:inline-block px-1.5 py-0.5 text-[10px] font-mono bg-slate-800 text-slate-300 rounded border border-slate-700">
            ⌘K
          </kbd>
        </button>
      </div>

      {/* Zone 3: Actions & Desmond Owner Identity */}
      <div className="flex items-center gap-2.5 shrink-0">
        {/* Mobile Search Icon */}
        <button
          onClick={() => setGlobalSearchOpen(true)}
          className="sm:hidden p-2 text-slate-400 hover:text-slate-100 hover:bg-slate-900 rounded-lg min-h-[44px] min-w-[44px] flex items-center justify-center transition-colors"
          aria-label="Search"
        >
          <Search className="w-4 h-4" />
        </button>

        {/* Pending Approvals Badge (Direct shortcut to decisions/approvals) */}
        {pendingApprovalsCount > 0 && (
          <button
            onClick={() => setActiveWorkspace('decisions')}
            className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-lg hover:bg-amber-500/20 transition-colors"
            title={`${pendingApprovalsCount} Approval Gates Awaiting Desmond`}
          >
            <Bell className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
            <span className="tabular-nums font-mono font-semibold">{pendingApprovalsCount}</span>
            <span className="hidden md:inline">Gates</span>
          </button>
        )}

        {/* Light / Dark Mode Toggle */}
        <button
          onClick={toggleDarkMode}
          className="p-2 text-slate-400 hover:text-amber-400 hover:bg-slate-900 rounded-lg min-h-[44px] min-w-[44px] flex items-center justify-center transition-colors"
          aria-label="Toggle theme"
          title={isDarkMode ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
        >
          {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* Desmond Owner Profile Anchor */}
        <div className="flex items-center gap-2 pl-2 border-l border-slate-800">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-600 via-amber-700 to-amber-900 flex items-center justify-center text-xs font-bold text-amber-100 border border-amber-400/40 shadow-sm">
            D
          </div>
          <div className="hidden sm:flex flex-col text-left">
            <div className="flex items-center gap-1">
              <span className="text-xs font-semibold text-slate-200">{currentUser.name}</span>
              <span title="Supreme Authority Tier 4">
                <ShieldCheck className="w-3 h-3 text-amber-400" />
              </span>
            </div>
            <span className="text-[10px] text-slate-400 uppercase tracking-wider font-mono">Owner</span>
          </div>
        </div>
      </div>
    </header>
  );
};
