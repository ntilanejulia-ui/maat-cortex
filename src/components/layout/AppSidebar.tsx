import React from 'react';
import { useCortex } from '../../context/CortexStore';
import { WorkspaceId } from '../../types';
import {
  LayoutDashboard,
  Cpu,
  BrainCircuit,
  Bot,
  FolderGit2,
  CheckSquare,
  Target,
  MessageSquareQuote,
  Network,
  Scale,
  Share2,
  FileText,
  Boxes,
  BarChart3,
  Sliders,
  X,
} from 'lucide-react';

interface NavItem {
  id: WorkspaceId;
  label: string;
  icon: React.ElementType;
  badge?: number | string;
  badgeColor?: string;
}

interface NavGroup {
  groupTitle: string;
  items: NavItem[];
}

export const AppSidebar: React.FC = () => {
  const {
    activeWorkspace,
    setActiveWorkspace,
    mobileSidebarOpen,
    setMobileSidebarOpen,
    tasks,
    goals,
    comms,
    approvals,
    cloudStatus,
  } = useCortex();

  // Dynamic Badges
  const blockedTasksCount = tasks.filter((t) => t.status === 'blocked').length;
  const unverifiedGoalsCount = goals.filter((g) => g.verificationStatus === 'pending').length;
  const unreadCommsCount = comms.filter((m) => !m.read).length;
  const pendingApprovalsCount = approvals.filter((a) => a.status === 'pending').length;

  const navGroups: NavGroup[] = [
    {
      groupTitle: 'Command Core',
      items: [
        { id: 'command_centre', label: 'Command Centre', icon: LayoutDashboard },
        { id: 'nexus_prime', label: 'Nexus Prime', icon: Cpu },
      ],
    },
    {
      groupTitle: 'Institutional Memory',
      items: [
        { id: 'cortex_brain', label: 'Cortex Brain', icon: BrainCircuit },
        { id: 'knowledge_graph', label: 'Knowledge Graph', icon: Share2 },
        { id: 'files', label: 'Files & Evidence', icon: FileText },
      ],
    },
    {
      groupTitle: 'Work & Execution',
      items: [
        { id: 'agent_directory', label: 'Agent Directory', icon: Bot },
        { id: 'projects', label: 'Projects', icon: FolderGit2 },
        {
          id: 'tasks',
          label: 'Task Queue (/Q)',
          icon: CheckSquare,
          badge: blockedTasksCount > 0 ? `${blockedTasksCount} blocked` : undefined,
          badgeColor: 'text-danger bg-danger/10 border-danger/20',
        },
        {
          id: 'goals',
          label: 'Goals & Outcomes',
          icon: Target,
          badge: unverifiedGoalsCount > 0 ? `${unverifiedGoalsCount} Atlas` : undefined,
          badgeColor: 'text-warning bg-warning/10 border-warning/20',
        },
        {
          id: 'comms',
          label: 'Communications',
          icon: MessageSquareQuote,
          badge: unreadCommsCount > 0 ? unreadCommsCount : undefined,
          badgeColor: 'text-primary bg-primary/10 border-primary/20',
        },
      ],
    },
    {
      groupTitle: 'Orchestration & Governance',
      items: [
        { id: 'orchestration', label: 'Orchestration Engine', icon: Network },
        {
          id: 'decisions',
          label: 'Decisions & Governance',
          icon: Scale,
          badge: pendingApprovalsCount > 0 ? `${pendingApprovalsCount} gates` : undefined,
          badgeColor: 'text-warning bg-warning/15 border-warning/30',
        },
        { id: 'integrations', label: 'Systems & MCP', icon: Boxes },
        { id: 'reports', label: 'Reports & Audit', icon: BarChart3 },
        { id: 'settings', label: 'Settings & Control', icon: Sliders },
      ],
    },
  ];

  const handleSelectWorkspace = (id: WorkspaceId) => {
    setActiveWorkspace(id);
    setMobileSidebarOpen(false);
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileSidebarOpen && (
        <div
          onClick={() => setMobileSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-xs md:hidden"
          aria-hidden="true"
        />
      )}

      {/* Sidebar Container: offset by 56px header height */}
      <aside
        style={{ top: '56px' }}
        className={`fixed bottom-0 left-0 z-40 w-64 bg-surface border-r border-border flex flex-col transition-transform duration-200 ease-in-out md:translate-x-0 ${
          mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Mobile Header Close */}
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-border md:hidden">
          <span className="text-xs font-semibold uppercase tracking-wider text-text">
            Workspaces
          </span>
          <button
            onClick={() => setMobileSidebarOpen(false)}
            className="p-1.5 text-text-muted hover:text-text rounded-md"
            aria-label="Close Sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Navigation List */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          {navGroups.map((group) => (
            <div key={group.groupTitle} className="space-y-1">
              <div className="px-3 text-[11px] font-semibold uppercase tracking-wider text-text-muted/80">
                {group.groupTitle}
              </div>
              <div className="space-y-0.5 pt-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeWorkspace === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleSelectWorkspace(item.id)}
                      className={`w-full flex items-center justify-between px-3 py-2 text-xs font-medium rounded-lg transition-colors min-h-[38px] relative ${
                        isActive
                          ? 'bg-primary/10 text-primary font-semibold border border-primary/30 shadow-xs'
                          : 'text-text-muted hover:text-text hover:bg-surface-2 border border-transparent'
                      }`}
                    >
                      {/* Active indicator bar using brand gradient */}
                      {isActive && (
                        <div
                          className="absolute left-0 top-1 bottom-1 w-1 rounded-r brand-gradient"
                          aria-hidden="true"
                        />
                      )}

                      <div className="flex items-center gap-2.5 min-w-0 pl-1">
                        <Icon
                          className={`w-4 h-4 shrink-0 ${
                            isActive ? 'text-primary' : 'text-text-muted'
                          }`}
                        />
                        <span className="truncate">{item.label}</span>
                      </div>

                      {item.badge !== undefined && (
                        <span
                          className={`text-[10px] font-mono px-1.5 py-0.2 rounded border uppercase tracking-wider ${
                            item.badgeColor || 'text-text-muted bg-surface-2 border-border'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Authority & Status Footnote */}
        <div className="p-3 border-t border-border bg-surface-2/40">
          <div className="px-2.5 py-2 rounded-lg bg-surface border border-border flex items-center justify-between text-[11px]">
            <div className="flex items-center gap-1.5 text-text-muted">
              <span
                className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                  cloudStatus === 'connected' ? 'bg-success' : 'bg-primary'
                }`}
              />
              <span className="truncate">Cortex Core</span>
            </div>
            <span className="font-mono text-[10px] text-text-muted font-medium">v1.1 Supabase-connected</span>
          </div>
        </div>
      </aside>
    </>
  );
};
