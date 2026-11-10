import React, { useState } from 'react';
import { useCortex } from '../context/CortexStore';
import { WorkflowDefinition } from '../types';
import {
  Network,
  Play,
  AlertOctagon,
  ShieldAlert,
  Plus,
  Terminal,
  X,
} from 'lucide-react';

export const AutonomousOrchestrationWorkspace: React.FC = () => {
  const {
    currentUser,
    workflows,
    workflowRuns,
    createWorkflow,
    startWorkflowRun,
    advanceWorkflowStep,
    resolveWorkflowApproval,
    cancelWorkflowRun,
  } = useCortex();

  const [selectedRunId, setSelectedRunId] = useState<string | null>(workflowRuns[0]?.id || null);
  const [isDesigning, setIsDesigning] = useState(false);

  // New Workflow Form
  const [wfName, setWfName] = useState('');
  const [wfDescription, setWfDescription] = useState('');
  const [wfTrigger, setWfTrigger] = useState<WorkflowDefinition['triggerType']>('goal_mandate');
  const [wfRisk, setWfRisk] = useState<WorkflowDefinition['riskLevel']>('medium');

  const activeRun = workflowRuns.find((r) => r.id === selectedRunId) || workflowRuns[0] || null;

  const handleStartNewSimulation = async (defId: string) => {
    if (!defId) return;
    const run = await startWorkflowRun(defId, true);
    setSelectedRunId(run.id);
  };

  const handleCreateWorkflow = (e: React.FormEvent) => {
    e.preventDefault();
    if (!wfName.trim()) return;

    createWorkflow({
      name: wfName,
      description: wfDescription,
      triggerType: wfTrigger,
      riskLevel: wfRisk,
      maxRetries: 2,
      isActive: true,
      steps: [
        {
          id: `st_${Date.now()}_1`,
          stepNumber: 1,
          name: 'Decomposition & Dependency Mapping',
          targetRole: 'Coordinator Intelligence (Nexus Prime)',
          action: 'Decompose objective into task graph',
          toolGroup: 'cortex_task_engine',
          timeoutSec: 180,
          requiresHumanApproval: false,
          allowedPermissions: ['observe', 'retrieve', 'propose'],
        },
        {
          id: `st_${Date.now()}_2`,
          stepNumber: 2,
          name: 'Commander Authorization Gate',
          targetRole: 'Human Commander (Desmond)',
          action: 'Approve execution dispatch and scope authorization',
          toolGroup: 'governance_approvals',
          timeoutSec: 86400,
          requiresHumanApproval: true,
          allowedPermissions: ['administer'],
        },
        {
          id: `st_${Date.now()}_3`,
          stepNumber: 3,
          name: 'Autonomous Tool Dispatch',
          targetRole: 'Execution Nodes',
          action: 'Dispatch approved routines through Cortex MCP',
          toolGroup: 'task_dispatcher',
          timeoutSec: 3600,
          requiresHumanApproval: false,
          allowedPermissions: ['execute', 'create', 'update'],
        },
      ],
    });

    setIsDesigning(false);
    setWfName('');
    setWfDescription('');
  };

  return (
    <div className="space-y-6">
      {/* Workspace Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-border">
        <div>
          <div className="flex items-center gap-2 text-xs text-text-muted">
            <span>Execution Runtime</span>
            <span aria-hidden="true">·</span>
            <span>Autonomous Orchestration Engine</span>
            <span aria-hidden="true">·</span>
            <span className="text-primary font-mono">Safe Simulation Mode Active</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-text mt-1 flex items-center gap-2">
            <Network className="w-6 h-6 text-primary" />
            Autonomous Orchestration Engine
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsDesigning(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-text bg-surface-2 hover:bg-surface-2/80 border border-border rounded-lg transition-colors min-h-[38px]"
          >
            <Plus className="w-4 h-4" />
            <span>Design Pipeline</span>
          </button>
          <button
            onClick={() => handleStartNewSimulation(workflows[0]?.id || '')}
            disabled={workflows.length === 0}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors min-h-[38px] ${
              workflows.length === 0
                ? 'bg-surface-2 text-text-muted cursor-not-allowed border border-border'
                : 'text-surface-bg bg-primary hover:bg-primary/90'
            }`}
          >
            <Play className="w-4 h-4" />
            <span>Launch Simulation Run</span>
          </button>
        </div>
      </div>

      {/* Safety Notice Callout */}
      <div className="p-4 rounded-xl bg-surface border border-primary/20 text-xs text-text-muted flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-primary shrink-0 mt-0.5" />
        <div className="space-y-1">
          <span className="font-semibold text-text block">
            Safe Local Simulation Layer (Honest Operational State)
          </span>
          <p className="text-text-muted leading-relaxed">
            All workflows shown here run locally as simulated state machines with real step transitions, approval interruptions, and event logging. In accordance with system instructions, we do not claim real autonomous agents have executed external work until dedicated remote MCP integrations are live.
          </p>
        </div>
      </div>

      {/* When Empty Slate */}
      {workflows.length === 0 && workflowRuns.length === 0 ? (
        <div className="p-8 rounded-xl bg-surface border border-border text-center space-y-3">
          <p className="text-sm text-text-muted">
            No active orchestration pipelines or workflow runs configured.
          </p>
          <button
            onClick={() => setIsDesigning(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-surface-bg bg-primary hover:bg-primary/90 rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Design Pipeline</span>
          </button>
        </div>
      ) : (
        /* Main Grid: Execution Instances (5 cols) & Step-by-Step State Inspector (7 cols) */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Execution Runs & Pipeline Catalog (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="text-xs font-semibold uppercase tracking-wider text-text-muted px-1">
              Active & Recent Execution Runs ({workflowRuns.length})
            </div>

            {workflowRuns.length === 0 ? (
              <div className="p-4 rounded-xl bg-surface border border-border text-center text-xs text-text-muted">
                No runs executed yet. Launch a simulation run from the pipelines below.
              </div>
            ) : (
              <div className="space-y-2.5">
                {workflowRuns.map((run) => {
                  const isSelected = activeRun?.id === run.id;
                  const statusBadge = {
                    running: 'text-primary bg-primary/10 border-primary/20',
                    waiting_approval: 'text-warning bg-warning/15 border-warning/30 animate-pulse',
                    completed: 'text-success bg-success/10 border-success/20',
                    failed: 'text-danger bg-danger/10 border-danger/20',
                    planned: 'text-text-muted bg-surface-2 border-border',
                    queued: 'text-text-muted bg-surface-2 border-border',
                    dispatched: 'text-brand-blue bg-brand-blue/10 border-brand-blue/20',
                    blocked: 'text-danger bg-danger/10 border-danger/20',
                    verified: 'text-success bg-success/10 border-success/20',
                  }[run.status];

                  const currentStepName = run.steps[run.currentStepIndex]?.name || 'Finished';

                  return (
                    <div
                      key={run.id}
                      onClick={() => setSelectedRunId(run.id)}
                      className={`p-3.5 rounded-xl cursor-pointer transition-all border space-y-2 ${
                        isSelected
                          ? 'bg-surface-2 border-primary/40 text-text shadow-sm'
                          : 'bg-surface border-border hover:bg-surface-2/60 text-text'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-mono text-primary font-semibold">{run.name}</span>
                        <span className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded border ${statusBadge}`}>
                          {run.status.replace('_', ' ')}
                        </span>
                      </div>

                      <div className="text-[11px] text-text-muted">
                        Step {run.currentStepIndex + 1} of {run.steps.length}: <strong className="text-text">{currentStepName}</strong>
                      </div>

                      <div className="flex items-center justify-between text-[10px] text-text-muted font-mono pt-1 border-t border-border">
                        <span>Initiated by: {run.initiatedBy}</span>
                        <span>Simulation: YES</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Workflow Pipeline Definitions */}
            <div className="p-4 rounded-xl bg-surface border border-border mt-6 space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-text">
                Configured Pipeline Definitions
              </h3>
              {workflows.length === 0 ? (
                <div className="text-xs text-text-muted py-2">
                  No pipeline definitions configured.
                </div>
              ) : (
                workflows.map((wf) => (
                  <div key={wf.id} className="p-3 rounded-lg bg-surface-2 border border-border text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-text">{wf.name}</span>
                      <span className="font-mono text-[10px] text-primary uppercase">{wf.riskLevel} risk</span>
                    </div>
                    <p className="text-[11px] text-text-muted">{wf.description}</p>
                    <div className="pt-2 flex items-center justify-between text-[10px] text-text-muted">
                      <span>{wf.steps.length} sequential steps</span>
                      <button
                        onClick={() => handleStartNewSimulation(wf.id)}
                        className="text-primary hover:text-primary/80 font-medium"
                      >
                        Simulate
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Right: Active Run Inspector & Execution Steps (7 cols) */}
          <div className="lg:col-span-7">
            {activeRun ? (
              <div className="p-6 rounded-xl bg-surface border border-border space-y-5">
                {/* Header and Step Controls */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-border">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-text-muted mb-1">
                      <span className="font-mono text-primary font-semibold">{activeRun.id}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono uppercase text-success">Simulation Run</span>
                    </div>
                    <h2 className="text-lg font-bold text-text">
                      {activeRun.name}
                    </h2>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {activeRun.status !== 'completed' && activeRun.status !== 'failed' && (
                      <>
                        <button
                          onClick={() => advanceWorkflowStep(activeRun.id)}
                          disabled={activeRun.status === 'waiting_approval'}
                          className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                            activeRun.status === 'waiting_approval'
                              ? 'bg-surface-2 text-text-muted cursor-not-allowed border border-border'
                              : 'bg-primary hover:bg-primary/90 text-surface-bg'
                          }`}
                        >
                          <Play className="w-3.5 h-3.5" />
                          <span>Step Forward</span>
                        </button>
                        <button
                          onClick={() => cancelWorkflowRun(activeRun.id)}
                          className="p-2 text-danger hover:bg-danger/10 rounded-lg transition-colors"
                          title="Emergency Stop"
                        >
                          <AlertOctagon className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {/* Approval Gate Interruption Banner */}
                {activeRun.status === 'waiting_approval' && (
                  <div className="p-4 rounded-lg bg-warning/10 border border-warning/30 text-xs space-y-2">
                    <div className="flex items-center gap-2 text-warning font-bold">
                      <ShieldAlert className="w-4 h-4" />
                      <span>APPROVAL GATE HALTED EXECUTION</span>
                    </div>
                    <p className="text-text">
                      Step {activeRun.currentStepIndex + 1} ("{activeRun.steps[activeRun.currentStepIndex]?.name}") requires human commander authorization before proceeding.
                    </p>
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        onClick={() => resolveWorkflowApproval(activeRun.id, true, currentUser.name)}
                        className="px-3 py-1.5 bg-primary hover:bg-primary/90 text-surface-bg font-semibold rounded-md"
                      >
                        Authorize & Resume (Desmond)
                      </button>
                      <button
                        onClick={() => resolveWorkflowApproval(activeRun.id, false, currentUser.name)}
                        className="px-3 py-1.5 bg-surface-2 hover:bg-surface-2/80 text-text rounded-md border border-border"
                      >
                        Decline & Halt
                      </button>
                    </div>
                  </div>
                )}

                {/* Step Sequence Timeline */}
                <div className="space-y-3">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                    Execution Steps Pipeline
                  </h3>

                  <div className="space-y-2">
                    {activeRun.steps.map((step, idx) => {
                      const isCurrent = idx === activeRun.currentStepIndex && activeRun.status !== 'completed';
                      const isDone = step.status === 'completed';

                      return (
                        <div
                          key={step.id}
                          className={`p-3.5 rounded-lg border text-xs transition-colors ${
                            isCurrent
                              ? 'bg-primary/10 border-primary/40 text-text'
                              : isDone
                              ? 'bg-surface-2 border-border text-text'
                              : 'bg-surface-2/30 border-border/50 text-text-muted'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-mono text-[11px] text-primary">
                              Step {idx + 1}: {step.name}
                            </span>
                            <span className="font-mono uppercase text-[10px]">
                              {step.status}
                            </span>
                          </div>

                          <div className="text-[11px] text-text-muted">
                            Target Role: {step.targetRole}
                          </div>

                          {step.output && (
                            <div className="mt-2 p-2 rounded bg-surface-2 border border-border font-mono text-[10px] text-success">
                              {step.output}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Execution Event Logs Terminal */}
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted mb-2 flex items-center gap-1.5">
                    <Terminal className="w-3.5 h-3.5 text-primary" />
                    <span>Execution Event Stream</span>
                  </h3>
                  <div className="p-3 rounded-lg bg-surface-2 border border-border font-mono text-[11px] space-y-1 max-h-48 overflow-y-auto">
                    {activeRun.logs.map((log, i) => (
                      <div key={i} className="flex items-start gap-2">
                        <span className="text-text-muted shrink-0">[{log.timestamp}]</span>
                        <span
                          className={
                            log.level === 'error'
                              ? 'text-danger'
                              : log.level === 'approval'
                              ? 'text-warning font-semibold'
                              : 'text-text'
                          }
                        >
                          {log.message}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-12 text-center rounded-xl bg-surface border border-border text-xs text-text-muted">
                Select or launch a simulation run.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Designer Modal */}
      {isDesigning && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-surface border border-border rounded-xl shadow-2xl p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <h2 className="text-sm font-semibold text-text flex items-center gap-2">
                <Network className="w-4 h-4 text-primary" />
                Define New Orchestration Pipeline
              </h2>
              <button onClick={() => setIsDesigning(false)} className="text-text-muted hover:text-text">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateWorkflow} className="space-y-3">
              <div>
                <label className="block text-[11px] font-mono text-text-muted mb-1">
                  PIPELINE NAME
                </label>
                <input
                  type="text"
                  required
                  value={wfName}
                  onChange={(e) => setWfName(e.target.value)}
                  placeholder="e.g. SOT Vault Ingestion & Embedding Pipeline"
                  className="w-full bg-surface-2 border border-border rounded-lg px-3 py-1.5 text-xs text-text focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono text-text-muted mb-1">
                  DESCRIPTION
                </label>
                <textarea
                  rows={2}
                  value={wfDescription}
                  onChange={(e) => setWfDescription(e.target.value)}
                  placeholder="Specify entry conditions, execution roles, and required verifications..."
                  className="w-full bg-surface-2 border border-border rounded-lg p-2.5 text-xs text-text focus:outline-none focus:border-primary"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono text-text-muted mb-1">
                    TRIGGER
                  </label>
                  <select
                    value={wfTrigger}
                    onChange={(e) => setWfTrigger(e.target.value as WorkflowDefinition['triggerType'])}
                    className="w-full bg-surface-2 border border-border rounded-lg p-2 text-xs text-text"
                  >
                    <option value="goal_mandate">Goal Mandate</option>
                    <option value="manual">Manual Dispatch</option>
                    <option value="schedule">Scheduled Cron</option>
                    <option value="event">System Event</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-text-muted mb-1">
                    RISK LEVEL
                  </label>
                  <select
                    value={wfRisk}
                    onChange={(e) => setWfRisk(e.target.value as WorkflowDefinition['riskLevel'])}
                    className="w-full bg-surface-2 border border-border rounded-lg p-2 text-xs text-text"
                  >
                    <option value="low">Low (Routine Automation)</option>
                    <option value="medium">Medium (Step Gate Required)</option>
                    <option value="high">High (Human Commander Hard Gate)</option>
                    <option value="critical">Critical (Desmond Only)</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
                <button
                  type="button"
                  onClick={() => setIsDesigning(false)}
                  className="px-3 py-1.5 text-text-muted hover:text-text hover:bg-surface-2 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-primary hover:bg-primary/90 text-surface-bg font-semibold rounded-lg"
                >
                  Save Definition
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
