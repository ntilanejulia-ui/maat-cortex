import React from 'react';
import { useCortex } from '../context/CortexStore';
import {
  ShieldAlert,
  Bot,
  FolderGit2,
  CheckSquare,
  Target,
  ArrowUpRight,
  Plus,
  MessageSquareQuote,
  Scale,
  BrainCircuit,
  AlertTriangle,
  Radio,
  Clock,
} from 'lucide-react';

export const CommandCentreWorkspace: React.FC = () => {
  const {
    currentUser,
    agents,
    projects,
    tasks,
    goals,
    approvals,
    auditEvents,
    setActiveWorkspace,
    resolveApprovalRequest,
  } = useCortex();

  // Computations
  const onlineAgents = agents.filter((a) => a.status === 'online' || a.status === 'working');
  const blockedTasks = tasks.filter((t) => t.status === 'blocked');
  const pendingApprovals = approvals.filter((a) => a.status === 'pending');
  const activeProjects = projects.filter((p) => p.status === 'active');
  const inProgressTasks = tasks.filter((t) => t.status === 'in_progress');

  return (
    <div className="space-y-6">
      {/* Commander Greeting & Context Kicker */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-border">
        <div>
          <div className="flex items-center gap-2 text-xs text-text-muted">
            <span>Supreme Command Layer</span>
            <span aria-hidden="true">·</span>
            <span>Desmond Executive Session</span>
            <span aria-hidden="true">·</span>
            <span className="text-primary font-mono">Prototype: local data only</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-text mt-1">
            Command Centre Overview
          </h1>
        </div>

        {/* Quick Commander Action Toolbar */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setActiveWorkspace('tasks')}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-primary-fg bg-primary hover:bg-primary/90 rounded-lg transition-colors whitespace-nowrap min-h-[38px]"
          >
            <Plus className="w-4 h-4" />
            <span>Create Task (/Q)</span>
          </button>
          <button
            onClick={() => setActiveWorkspace('comms')}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-text bg-surface-2 hover:bg-surface-2/80 border border-border rounded-lg transition-colors whitespace-nowrap min-h-[38px]"
          >
            <MessageSquareQuote className="w-4 h-4 text-primary" />
            <span>Send COMMS</span>
          </button>
          <button
            onClick={() => setActiveWorkspace('cortex_brain')}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-text bg-surface-2 hover:bg-surface-2/80 border border-border rounded-lg transition-colors whitespace-nowrap min-h-[38px]"
          >
            <BrainCircuit className="w-4 h-4 text-primary" />
            <span>Open Brain Vault</span>
          </button>
        </div>
      </div>

      {/* Real-Data Metric Strip (Samsung landscape friendly grid) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="p-4 rounded-xl bg-surface border border-border">
          <div className="flex items-center justify-between text-xs text-text-muted mb-2">
            <span>Active Agents</span>
            <Bot className="w-4 h-4 text-primary" />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-text">
            {onlineAgents.length} <span className="text-xs text-text-muted font-sans font-normal">/ {agents.length} nodes</span>
          </div>
          <div className="text-[11px] text-text-muted mt-1 flex items-center gap-1.5 font-mono">
            <span className="w-1.5 h-1.5 rounded-full bg-primary" />
            <span>Nexus Prime: SIMULATED</span>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-surface border border-border">
          <div className="flex items-center justify-between text-xs text-text-muted mb-2">
            <span>Active Projects</span>
            <FolderGit2 className="w-4 h-4 text-brand-blue" />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-text">
            {activeProjects.length}
          </div>
          <div className="text-[11px] text-text-muted mt-1">
            <span>{projects.length} total portfolios</span>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-surface border border-border">
          <div className="flex items-center justify-between text-xs text-text-muted mb-2">
            <span>Queue Workloads</span>
            <CheckSquare className="w-4 h-4 text-success" />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-text">
            {inProgressTasks.length} <span className="text-xs text-text-muted font-sans font-normal">in flight</span>
          </div>
          <div className="text-[11px] text-text-muted mt-1">
            <span>{blockedTasks.length} currently blocked</span>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-surface border border-border">
          <div className="flex items-center justify-between text-xs text-text-muted mb-2">
            <span>Pending Gates</span>
            <ShieldAlert className="w-4 h-4 text-warning" />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-warning">
            {pendingApprovals.length}
          </div>
          <div className="text-[11px] text-warning/90 mt-1">
            <span>Requires Desmond sign-off</span>
          </div>
        </div>
      </div>

      {/* High-Impact Triage: Pending Approval Gates for Desmond */}
      {pendingApprovals.length > 0 && (
        <div className="p-4 rounded-xl bg-warning/10 border border-warning/30">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-warning" />
              <h2 className="text-sm font-semibold text-warning">
                Action Required: Approval Gates Awaiting Desmond
              </h2>
            </div>
            <span className="text-xs font-mono text-warning/80">
              {pendingApprovals.length} pending
            </span>
          </div>

          <div className="space-y-2">
            {pendingApprovals.map((appr) => (
              <div
                key={appr.id}
                className="p-3 rounded-lg bg-surface border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs text-text-muted mb-1 flex-wrap">
                    {appr.isSeed && (
                      <span className="text-[9px] font-mono font-semibold uppercase px-1.5 py-0.2 rounded bg-warning/20 text-warning border border-warning/30">
                        SAMPLE
                      </span>
                    )}
                    <span className="uppercase font-mono text-[10px] text-warning">
                      {appr.category}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>Requested by {appr.requesterName}</span>
                    <span aria-hidden="true">·</span>
                    <span>Risk: {appr.riskLevel.toUpperCase()}</span>
                  </div>
                  <h3 className="text-sm font-semibold text-text">
                    {appr.title}
                  </h3>
                  <p className="text-xs text-text-muted mt-0.5">
                    {appr.description}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => resolveApprovalRequest(appr.id, 'approved', 'Authorized by Desmond in Command Centre')}
                    className="px-3 py-1.5 text-xs font-medium text-primary-fg bg-primary hover:bg-primary/90 rounded-md transition-colors"
                  >
                    Authorize
                  </button>
                  <button
                    onClick={() => resolveApprovalRequest(appr.id, 'rejected', 'Declined by Desmond')}
                    className="px-3 py-1.5 text-xs font-medium text-text bg-surface-2 hover:bg-surface-2/80 border border-border rounded-md transition-colors"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Two-Column Operational Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column: Agent Presence & Active Goals */}
        <div className="space-y-6">
          {/* Agent Presence Matrix */}
          <div className="p-4 rounded-xl bg-surface border border-border">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-sm font-semibold text-text">
                  Agent Presence & Node Status
                </h2>
                <p className="text-xs text-text-muted mt-0.5">
                  Live operational availability across assigned leadership scopes
                </p>
              </div>
              <button
                onClick={() => setActiveWorkspace('agent_directory')}
                className="text-xs text-primary hover:text-primary/80 flex items-center gap-1 transition-colors"
              >
                <span>Directory</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-2">
              {agents.map((agent) => {
                const isSimulatedStatus = agent.status === 'simulated' || agent.status === 'online' || agent.status === 'working' || agent.status === 'idle';
                const statusLabel = agent.status === 'unconfirmed'
                  ? 'UNCONFIRMED: not named in the Cortex brief'
                  : agent.status === 'unverified'
                  ? 'UNVERIFIED'
                  : isSimulatedStatus
                  ? 'SIMULATED'
                  : agent.status.toUpperCase();

                const statusBadgeClass = agent.status === 'unconfirmed'
                  ? 'text-danger bg-danger/10 border-danger/20'
                  : agent.status === 'unverified'
                  ? 'text-text-muted bg-surface-2 border-border'
                  : 'text-primary bg-primary/10 border-primary/20';

                return (
                  <div
                    key={agent.id}
                    className="p-3 rounded-lg bg-surface-2/60 border border-border flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        {agent.isSeed && (
                          <span className="text-[9px] font-mono font-semibold uppercase px-1.5 py-0.2 rounded bg-warning/20 text-warning border border-warning/30">
                            SAMPLE
                          </span>
                        )}
                        <span className="text-xs font-semibold text-text truncate">
                          {agent.name}
                        </span>
                        <span className="text-[11px] font-mono text-text-muted">
                          {agent.handle}
                        </span>
                      </div>
                      <div className="text-[11px] text-text-muted truncate mt-0.5">
                        {agent.role}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded border ${statusBadgeClass}`}>
                        {statusLabel}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Sustained Goals & Atlas Verification Status */}
          <div className="p-4 rounded-xl bg-surface border border-border">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-sm font-semibold text-text">
                  Goals & Sustained Mandates
                </h2>
                <p className="text-xs text-text-muted mt-0.5">
                  Execution mandates with definition of done and Atlas verification
                </p>
              </div>
              <button
                onClick={() => setActiveWorkspace('goals')}
                className="text-xs text-primary hover:text-primary/80 flex items-center gap-1 transition-colors"
              >
                <span>All Goals</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-3">
              {goals.length === 0 ? (
                <div className="p-4 text-center rounded-lg bg-surface-2 border border-border text-xs text-text-muted flex items-center justify-between">
                  <span>No active goals configured.</span>
                  <button
                    onClick={() => setActiveWorkspace('goals')}
                    className="text-primary hover:underline font-mono text-[11px]"
                  >
                    + Add Goal
                  </button>
                </div>
              ) : (
                goals.map((goal) => (
                  <div
                    key={goal.id}
                    className="p-3 rounded-lg bg-surface-2/60 border border-border space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs">
                        {goal.isSeed && (
                          <span className="text-[9px] font-mono font-semibold uppercase px-1.5 py-0.2 rounded bg-warning/20 text-warning border border-warning/30">
                            SAMPLE
                          </span>
                        )}
                        <span className="font-mono text-primary font-medium">
                          {goal.displayId}
                        </span>
                        <span aria-hidden="true" className="text-border">·</span>
                        <span className="text-text-muted font-mono text-[11px]">Heartbeat: SIMULATED</span>
                      </div>
                      <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded border text-warning bg-warning/10 border-warning/20">
                        Atlas: {goal.verificationStatus}
                      </span>
                    </div>

                    <h3 className="text-xs font-medium text-text leading-snug">
                      {goal.objective}
                    </h3>

                    {/* Progress bar */}
                    <div>
                      <div className="flex items-center justify-between text-[11px] text-text-muted mb-1">
                        <span>Definition of Done Progress</span>
                        <span className="font-mono tabular-nums font-semibold text-primary">
                          {goal.isSeed ? `SAMPLE ${goal.progressPct}%` : `${goal.progressPct}%`}
                        </span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-surface-2 overflow-hidden">
                        <div
                          className="h-full bg-primary rounded-full transition-all duration-300"
                          style={{ width: `${goal.progressPct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Active Task Queue & Execution Audit */}
        <div className="space-y-6">
          {/* Task Queue (/Q) Preview */}
          <div className="p-4 rounded-xl bg-surface border border-border">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-sm font-semibold text-text">
                  Task Queue (/Q) Active Items
                </h2>
                <p className="text-xs text-text-muted mt-0.5">
                  Focused work items sorted by priority and execution state
                </p>
              </div>
              <button
                onClick={() => setActiveWorkspace('tasks')}
                className="text-xs text-primary hover:text-primary/80 flex items-center gap-1 transition-colors"
              >
                <span>Full Queue</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-2">
              {tasks.length === 0 ? (
                <div className="p-4 text-center rounded-lg bg-surface-2 border border-border text-xs text-text-muted flex items-center justify-between">
                  <span>No tasks currently in queue (/Q).</span>
                  <button
                    onClick={() => setActiveWorkspace('tasks')}
                    className="text-primary hover:underline font-mono text-[11px]"
                  >
                    + Create Task
                  </button>
                </div>
              ) : (
                tasks.slice(0, 5).map((task) => {
                  const priorityColor = {
                    critical: 'text-danger',
                    high: 'text-warning',
                    medium: 'text-brand-blue',
                    low: 'text-text-muted',
                  }[task.priority];

                  return (
                    <div
                      key={task.id}
                      className="p-3 rounded-lg bg-surface-2/60 border border-border flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-[11px] text-text-muted mb-0.5 flex-wrap">
                          {task.isSeed && (
                            <span className="text-[9px] font-mono font-semibold uppercase px-1.5 py-0.2 rounded bg-warning/20 text-warning border border-warning/30">
                              SAMPLE
                            </span>
                          )}
                          <span className="font-mono text-primary font-medium">{task.displayId}</span>
                          <span aria-hidden="true">·</span>
                          <span className={`font-mono uppercase ${priorityColor}`}>
                            {task.priority}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="capitalize">{task.type}</span>
                        </div>
                        <h3 className="text-xs font-medium text-text truncate">
                          {task.title}
                        </h3>
                        {task.blockerNote && (
                          <div className="flex items-center gap-1.5 text-[11px] text-danger mt-1">
                            <AlertTriangle className="w-3 h-3 shrink-0" />
                            <span className="truncate">{task.blockerNote}</span>
                          </div>
                        )}
                      </div>

                      <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded border text-text-muted bg-surface border-border shrink-0">
                        {task.status.replace('_', ' ')}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Local Activity Log (prototype, not tamper-evident) */}
          <div className="p-4 rounded-xl bg-surface border border-border">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-sm font-semibold text-text">
                  Local Activity Log (prototype, not tamper-evident)
                </h2>
                <p className="text-xs text-text-muted mt-0.5">
                  Consequential actions, approvals, and directives recorded with provenance
                </p>
              </div>
              <button
                onClick={() => setActiveWorkspace('reports')}
                className="text-xs text-primary hover:text-primary/80 flex items-center gap-1 transition-colors"
              >
                <span>Audit Log</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-2">
              {auditEvents.length === 0 ? (
                <div className="p-6 text-center text-xs text-text-muted bg-surface-2/60 rounded-lg border border-border font-mono">
                  Local activity log empty. Actions taken in this browser session will appear here.
                </div>
              ) : (
                auditEvents.slice(0, 4).map((evt) => (
                  <div
                    key={evt.id}
                    className="p-2.5 rounded-lg bg-surface-2/60 border border-border text-xs"
                  >
                    <div className="flex items-center justify-between text-[11px] text-text-muted mb-1">
                      <span className="font-mono text-primary">{evt.action}</span>
                      <span className="font-mono">
                        {new Date(evt.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-text text-[11px]">
                      {evt.payloadSummary}
                    </p>
                    <div className="text-[10px] text-text-muted font-mono mt-1">
                      Actor: {evt.actorName} ({evt.actorType})
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
