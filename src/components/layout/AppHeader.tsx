import React, { useState, useRef, useEffect } from 'react';
import { useCortex } from '../../context/CortexStore';
import { MaatLogo } from '../common/MaatLogo';
import {
  Search,
  Moon,
  Sun,
  ShieldCheck,
  Bell,
  Menu,
  LogOut,
  ChevronDown,
  Cloud,
  CloudOff,
  RefreshCw,
  AlertCircle,
  PlusCircle,
} from 'lucide-react';
import { WorkspaceId, CloudSyncStatus } from '../../types';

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
    setGlobalCaptureOpen,
    approvals,
    setActiveWorkspace,
    signOut,
    trustedDevice,
    cloudStatus,
    cloudError,
    lastSyncTime,
  } = useCortex();

  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const pendingApprovalsCount = approvals.filter((a) => a.status === 'pending').length;

  // Close profile dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setProfileMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const renderCloudChip = (status: CloudSyncStatus) => {
    switch (status) {
      case 'connected':
        return (
          <div
            className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-success/10 border border-success/30 text-success text-[11px] font-mono"
            title={lastSyncTime ? `Synced at ${lastSyncTime}` : 'Cloud database connected'}
          >
            <Cloud className="w-3 h-3" />
            <span>Cloud: connected</span>
          </div>
        );
      case 'syncing':
        return (
          <div
            className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-primary/10 border border-primary/30 text-primary text-[11px] font-mono animate-pulse"
            title="Writing changes to Supabase graph..."
          >
            <RefreshCw className="w-3 h-3 animate-spin" />
            <span>Cloud: syncing</span>
          </div>
        );
      case 'error':
        return (
          <div
            className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-danger/10 border border-danger/30 text-danger text-[11px] font-mono"
            title={cloudError || 'Cloud write or sync error'}
          >
            <AlertCircle className="w-3 h-3" />
            <span>Cloud: error</span>
          </div>
        );
      case 'offline':
      default:
        return (
          <div
            className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-surface-2 border border-border text-text-muted text-[11px] font-mono"
            title="No active cloud session"
          >
            <CloudOff className="w-3 h-3" />
            <span>Cloud: offline</span>
          </div>
        );
    }
  };

  return (
    <header className="h-14 bg-surface/95 backdrop-blur-md border-b border-border px-4 md:px-6 flex items-center justify-between gap-4">
      {/* Zone 1: Brand & Mobile Toggle */}
      <div className="flex items-center gap-3 shrink-0">
        <button
          onClick={() => setMobileSidebarOpen(true)}
          className="md:hidden p-2 -ml-2 text-text-muted hover:text-text hover:bg-surface-2 rounded-lg min-h-[44px] min-w-[44px] flex items-center justify-center transition-colors"
          aria-label="Open Workspace Navigation"
        >
          <Menu className="w-5 h-5" />
        </button>

        <MaatLogo size="sm" showWordmark={true} />

        <div className="hidden lg:flex items-center gap-2 text-xs text-text-muted pl-4 border-l border-border">
          <span>MA’AT Organization</span>
          <span aria-hidden="true" className="text-border">/</span>
          <span className="text-primary font-medium">
            {WORKSPACE_TITLES[activeWorkspace]}
          </span>
          <span aria-hidden="true" className="text-border">/</span>
          {renderCloudChip(cloudStatus)}
        </div>
      </div>

      {/* Zone 2: Universal Search Trigger & Desktop Capture */}
      <div className="flex-1 max-w-md hidden sm:flex items-center gap-2">
        <button
          onClick={() => setGlobalSearchOpen(true)}
          className="w-full flex items-center justify-between px-3.5 py-1.5 text-xs text-text-muted bg-surface-2/80 hover:bg-surface-2 border border-border rounded-lg transition-colors group"
        >
          <div className="flex items-center gap-2.5 truncate">
            <Search className="w-3.5 h-3.5 text-text-muted group-hover:text-primary transition-colors" />
            <span className="truncate">Search tasks, brain documents, agents, decisions...</span>
          </div>
          <kbd className="hidden md:inline-block px-1.5 py-0.5 text-[10px] font-mono bg-surface text-text-muted rounded border border-border">
            ⌘K
          </kbd>
        </button>

        <button
          onClick={() => setGlobalCaptureOpen(true)}
          className="hidden md:flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-surface-bg bg-primary hover:bg-primary/90 rounded-lg transition-colors shrink-0 shadow-sm"
          title="Quick Capture Note, File, or Import"
        >
          <PlusCircle className="w-3.5 h-3.5" />
          <span>Capture</span>
        </button>
      </div>

      {/* Zone 3: Actions & Owner Identity */}
      <div className="flex items-center gap-2.5 shrink-0">
        {/* Mobile Search Icon */}
        <button
          onClick={() => setGlobalSearchOpen(true)}
          className="sm:hidden p-2 text-text-muted hover:text-text hover:bg-surface-2 rounded-lg min-h-[44px] min-w-[44px] flex items-center justify-center transition-colors"
          aria-label="Search"
        >
          <Search className="w-4 h-4" />
        </button>

        {/* Mobile Capture Icon */}
        <button
          onClick={() => setGlobalCaptureOpen(true)}
          className="md:hidden p-2 text-primary hover:bg-surface-2 rounded-lg min-h-[44px] min-w-[44px] flex items-center justify-center transition-colors"
          aria-label="Capture"
        >
          <PlusCircle className="w-5 h-5" />
        </button>

        {/* Pending Approvals Badge */}
        {pendingApprovalsCount > 0 && (
          <button
            onClick={() => setActiveWorkspace('decisions')}
            className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-warning bg-warning/10 border border-warning/30 rounded-lg hover:bg-warning/20 transition-colors"
            title={`${pendingApprovalsCount} Approval Gates Awaiting Action`}
          >
            <Bell className="w-3.5 h-3.5 text-warning animate-pulse" />
            <span className="tabular-nums font-mono font-semibold">{pendingApprovalsCount}</span>
            <span className="hidden md:inline">Gates</span>
          </button>
        )}

        {/* Light / Dark Mode Toggle */}
        <button
          onClick={toggleDarkMode}
          className="p-2 text-text-muted hover:text-primary hover:bg-surface-2 rounded-lg min-h-[44px] min-w-[44px] flex items-center justify-center transition-colors"
          aria-label="Toggle theme"
          title={isDarkMode ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
        >
          {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* Signed-in Email & Profile Dropdown */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setProfileMenuOpen((prev) => !prev)}
            className="flex items-center gap-2 pl-2 border-l border-border hover:opacity-90 transition-opacity p-1 rounded-lg"
            aria-expanded={profileMenuOpen}
            aria-haspopup="true"
          >
            <div className="w-8 h-8 rounded-lg brand-gradient flex items-center justify-center text-xs font-bold text-white border border-primary/40 shadow-xs uppercase">
              {currentUser.email ? currentUser.email[0] : 'C'}
            </div>
            <div className="hidden sm:flex flex-col text-left max-w-[160px]">
              <div className="flex items-center gap-1">
                <span className="text-xs font-semibold text-text truncate">
                  {currentUser.email}
                </span>
                <span title="Supreme Owner Authority">
                  <ShieldCheck className="w-3 h-3 text-primary shrink-0" />
                </span>
              </div>
              <span className="text-[10px] text-text-muted uppercase tracking-wider font-mono">
                Owner
              </span>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-text-muted hidden sm:block" />
          </button>

          {/* Profile Dropdown Menu with Sign Out */}
          {profileMenuOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-surface border border-border rounded-xl shadow-2xl py-2 z-50 text-xs">
              <div className="px-3.5 py-2 border-b border-border">
                <p className="text-[10px] font-mono text-text-muted uppercase">Signed in as</p>
                <p className="font-semibold text-text truncate mt-0.5">{currentUser.email}</p>
                <p className="text-[10px] font-mono text-success mt-1">
                  {trustedDevice ? 'Trusted device · Persistent session' : 'Session-only mode'}
                </p>
              </div>

              <div className="py-1">
                <button
                  onClick={() => {
                    setActiveWorkspace('settings');
                    setProfileMenuOpen(false);
                  }}
                  className="w-full text-left px-3.5 py-2 text-text-muted hover:text-text hover:bg-surface-2 transition-colors"
                >
                  Settings & Cloud Status
                </button>
              </div>

              <div className="pt-1 border-t border-border space-y-0.5">
                <button
                  onClick={async () => {
                    setProfileMenuOpen(false);
                    await signOut(false);
                  }}
                  className="w-full text-left px-3.5 py-2 text-danger hover:bg-danger/10 flex items-center gap-2 transition-colors font-medium"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
                {trustedDevice && (
                  <button
                    onClick={async () => {
                      setProfileMenuOpen(false);
                      await signOut(true);
                    }}
                    className="w-full text-left px-3.5 py-1.5 text-[11px] text-text-muted hover:text-danger hover:bg-danger/10 transition-colors"
                  >
                    Sign Out &amp; Forget Device
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
