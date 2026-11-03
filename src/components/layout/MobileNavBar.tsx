import React from 'react';
import { useCortex } from '../../context/CortexStore';
import { WorkspaceId } from '../../types';
import {
  LayoutDashboard,
  BrainCircuit,
  CheckSquare,
  MessageSquareQuote,
  Menu,
} from 'lucide-react';

export const MobileNavBar: React.FC = () => {
  const {
    activeWorkspace,
    setActiveWorkspace,
    setMobileSidebarOpen,
    tasks,
    comms,
  } = useCortex();

  const blockedTasks = tasks.filter((t) => t.status === 'blocked').length;
  const unreadComms = comms.filter((m) => !m.read).length;

  const quickTabs: { id: WorkspaceId; label: string; icon: React.ElementType; badge?: number }[] = [
    { id: 'command_centre', label: 'Command', icon: LayoutDashboard },
    { id: 'cortex_brain', label: 'Brain', icon: BrainCircuit },
    { id: 'tasks', label: 'Queue', icon: CheckSquare, badge: blockedTasks > 0 ? blockedTasks : undefined },
    { id: 'comms', label: 'COMMS', icon: MessageSquareQuote, badge: unreadComms > 0 ? unreadComms : undefined },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-30 md:hidden bg-slate-950/95 backdrop-blur-md border-t border-slate-800/80 pb-safe">
      <div className="grid grid-cols-5 items-center h-14 px-2">
        {quickTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeWorkspace === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveWorkspace(tab.id)}
              className={`flex flex-col items-center justify-center h-full min-h-[44px] transition-colors relative ${
                isActive ? 'text-amber-400 font-medium' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <div className="relative">
                <Icon className="w-5 h-5" />
                {tab.badge !== undefined && (
                  <span className="absolute -top-1 -right-2 w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] font-bold font-mono flex items-center justify-center">
                    {tab.badge}
                  </span>
                )}
              </div>
              <span className="text-[10px] mt-1 tracking-tight truncate max-w-[56px]">
                {tab.label}
              </span>
              {isActive && (
                <span className="absolute bottom-1 w-4 h-0.5 rounded-full bg-amber-400" />
              )}
            </button>
          );
        })}

        {/* 5th slot: All Workspaces Drawer Trigger */}
        <button
          onClick={() => setMobileSidebarOpen(true)}
          className="flex flex-col items-center justify-center h-full min-h-[44px] text-slate-400 hover:text-slate-200 transition-colors"
          aria-label="Open Workspace Menu"
        >
          <Menu className="w-5 h-5" />
          <span className="text-[10px] mt-1 tracking-tight truncate">More</span>
        </button>
      </div>
    </div>
  );
};
