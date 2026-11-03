import React, { useState } from 'react';
import { useCortex } from '../context/CortexStore';
import { WorkflowDefinition, WorkflowRun, WorkflowStepDefinition } from '../types';
import {
  Network,
  Play,
  Pause,
  AlertOctagon,
  CheckCircle2,
  Clock,
  ShieldAlert,
  Plus,
  Terminal,
  Activity,
  ArrowRight,
  X,
  FileCheck2,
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

  const handleStartNewSimulation = (defId: string) => {
    const run = startWorkflowRun(defId, true);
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span>Execution Runtime</span>
            <span aria-hidden="true">·</span>
            <span>Autonomous Orchestration Engine</span>
            <span aria-hidden="true">·</span>
            <span className="text-amber-400 font-mono">Safe Simulation Mode Active</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-100 mt-1 flex items-center gap-2">
            <Network className="w-6 h-6 text-amber-400" />
            Autonomous Orchestration Engine
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsDesigning(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition-colors min-h-[38px]"
          >
            <Plus className="w-4 h-4" />
            <span>Design Pipeline</span>
          </button>
          <button
            onClick={() => handleStartNewSimulation(workflows[0]?.id || '')}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-900 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors min-h-[38px]"
          >
            <Play className="w-4 h-4" />
            <span>Launch Simulation Run</span>
          </button>
        </div>
      </div>

      {/* Safety Notice Callout */}
      <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200/90 flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <span className="font-semibold text-amber-100 block">
            Safe Local Simulation Layer (Honest Operational State)
          </span>
          <p className="text-slate-300 leading-relaxed">
            All workflows shown here run locally as simulated state machines with real step transitions, approval interruptions, and event logging. In accordance with system instructions, we do not claim real autonomous agents have executed external work until dedicated remote MCP integrations are live.
          </p>
        </div>
      </div>

      {/* Main Grid: Execution Instances (5 cols) & Step-by-Step State Inspector (7 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Execution Runs & Pipeline Catalog (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 px-1">
            Active & Recent Execution Runs ({workflowRuns.length})
          </div>

          <div className="space-y-2.5">
            {workflowRuns.map((run) => {
              const isSelected = activeRun?.id === run.id;
              const statusBadge = {
                running: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20',
                waiting_approval: 'text-amber-400 bg-amber-500/15 border-amber-500/30 animate-pulse',
                completed: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
                failed: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
                planned: 'text-slate-400 bg-slate-800 border-slate-700',
                queued: 'text-slate-400 bg-slate-800 border-slate-700',
                dispatched: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
                blocked: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
                verified: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
              }[run.status];

              const currentStepName = run.steps[run.currentStepIndex]?.name || 'Finished';

              return (
                <div
                  key={run.id}
                  onClick={() => setSelectedRunId(run.id)}
                  className={`p-3.5 rounded-xl cursor-pointer transition-all border space-y-2 ${
                    isSelected
                      ? 'bg-slate-900 border-amber-500/40 text-slate-100 shadow-sm'
                      : 'bg-slate-950/60 border-slate-800/80 hover:bg-slate-900/60 text-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono text-amber-400 font-semibold">{run.name}</span>
                    <span className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded border ${statusBadge}`}>
                      {run.status.replace('_', ' ')}
                    </span>
                  </div>

                  <div className="text-[11px] text-slate-300">
                    Step {run.currentStepIndex + 1} of {run.steps.length}: <strong className="text-slate-100">{currentStepName}</strong>
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono pt-1 border-t border-slate-800/60">
                    <span>Initiated by: {run.initiatedBy}</span>
                    <span>Simulation: YES</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Workflow Pipeline Definitions */}
          <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800/80 mt-6 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Configured Pipeline Definitions
            </h3>
            {workflows.map((wf) => (
              <div key={wf.id} className="p-3 rounded-lg bg-slate-950/60 border border-slate-800/60 text-xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-200">{wf.name}</span>
                  <span className="font-mono text-[10px] text-amber-400 uppercase">{wf.riskLevel} risk</span>
                </div>
                <p className="text-[11px] text-slate-400">{wf.description}</p>
                <div className="pt-2 flex items-center justify-between text-[10px] text-slate-500">
                  <span>{wf.steps.length} sequential steps</span>
                  <button
                    onClick={() => handleStartNewSimulation(wf.id)}
                    className="text-amber-400 hover:text-amber-300 font-medium"
                  >
                    Simulate
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Active Run Inspector & Execution Steps (7 cols) */}
        <div className="lg:col-span-7">
          {activeRun ? (
            <div className="p-6 rounded-xl bg-slate-900/80 border border-slate-800/80 space-y-5">
              {/* Header and Step Controls */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-slate-800">
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
                    <span className="font-mono text-amber-400 font-semibold">{activeRun.id}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono uppercase text-emerald-400">Simulation Run</span>
                  </div>
                  <h2 className="text-lg font-bold text-slate-100">
                    {activeRun.name}
                  </h2>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {activeRun.status !== 'completed' && activeRun.status !== 'failed' && (
                    <>
                      <button
                        onClick={() => advanceWorkflowStep(activeRun.id)}
                        disabled={activeRun.status === 'waiting_approval'}
                        className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                          activeRun.status === 'waiting_approval'
                            ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                            : 'bg-amber-400 hover:bg-amber-300 text-slate-900'
                        }`}
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span>Step Forward</span>
                      </button>
                      <button
                        onClick={() => cancelWorkflowRun(activeRun.id)}
                        className="p-2 text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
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
                <div className="p-4 rounded-lg bg-amber-500/15 border border-amber-500/30 text-xs space-y-2">
                  <div className="flex items-center gap-2 text-amber-300 font-bold">
                    <ShieldAlert className="w-4 h-4 text-amber-400" />
                    <span>APPROVAL GATE HALTED EXECUTION</span>
                  </div>
                  <p className="text-slate-300">
                    Step {activeRun.currentStepIndex + 1} ("{activeRun.steps[activeRun.currentStepIndex]?.name}") requires human commander authorization before proceeding.
                  </p>
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      onClick={() => resolveWorkflowApproval(activeRun.id, true, currentUser.name)}
                      className="px-3 py-1.5 bg-amber-400 hover:bg-amber-300 text-slate-900 font-medium rounded-md"
                    >
                      Authorize & Resume (Desmond)
                    </button>
                    <button
                      onClick={() => resolveWorkflowApproval(activeRun.id, false, currentUser.name)}
                      className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-md"
                    >
                      Decline & Halt
                    </button>
                  </div>
                </div>
              )}

              {/* Step Sequence Timeline */}
              <div className="space-y-3">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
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
                            ? 'bg-amber-500/10 border-amber-500/40 text-slate-100'
                            : isDone
                            ? 'bg-slate-950/60 border-slate-800 text-slate-300'
                            : 'bg-slate-950/30 border-slate-800/40 text-slate-500'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-mono text-[11px] text-amber-400">
                            Step {idx + 1}: {step.name}
                          </span>
                          <span className="font-mono uppercase text-[10px]">
                            {step.status}
                          </span>
                        </div>

                        <div className="text-[11px] text-slate-400">
                          Target Role: {step.targetRole}
                        </div>

                        {step.output && (
                          <div className="mt-2 p-2 rounded bg-slate-950 border border-slate-800 font-mono text-[10px] text-emerald-400">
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
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
                  <Terminal className="w-3.5 h-3.5 text-amber-400" />
                  <span>Execution Event Stream</span>
                </h3>
                <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 font-mono text-[11px] space-y-1 max-h-48 overflow-y-auto">
                  {activeRun.logs.map((log, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <span className="text-slate-500 shrink-0">[{log.timestamp}]</span>
                      <span
                        className={
                          log.level === 'error'
                            ? 'text-rose-400'
                            : log.level === 'approval'
                            ? 'text-amber-300 font-semibold'
                            : 'text-slate-300'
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
            <div className="p-12 text-center rounded-xl bg-slate-900/60 border border-slate-800 text-xs text-slate-400">
              Select or launch a simulation run.
            </div>
          )}
        </div>
      </div>

      {/* Designer Modal */}
      {isDesigning && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-xl shadow-2xl p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h2 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
                <Network className="w-4 h-4 text-amber-400" />
                Define New Orchestration Pipeline
              </h2>
              <button onClick={() => setIsDesigning(false)} className="text-slate-400 hover:text-slate-100">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateWorkflow} className="space-y-3">
              <div>
                <label className="block text-[11px] font-mono text-slate-400 mb-1">
                  PIPELINE NAME
                </label>
                <input
                  type="text"
                  required
                  value={wfName}
                  onChange={(e) => setWfName(e.target.value)}
                  placeholder="e.g. SOT Vault Ingestion & Embedding Pipeline"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono text-slate-400 mb-1">
                  DESCRIPTION
                </label>
                <textarea
                  rows={2}
                  value={wfDescription}
                  onChange={(e) => setWfDescription(e.target.value)}
                  placeholder="Specify entry conditions, execution roles, and required verifications..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono text-slate-400 mb-1">
                    TRIGGER
                  </label>
                  <select
                    value={wfTrigger}
                    onChange={(e) => setWfTrigger(e.target.value as WorkflowDefinition['triggerType'])}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-slate-200"
                  >
                    <option value="goal_mandate">Goal Mandate</option>
                    <option value="manual">Manual Dispatch</option>
                    <option value="schedule">Scheduled Cron</option>
                    <option value="event">System Event</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-slate-400 mb-1">
                    RISK LEVEL
                  </label>
                  <select
                    value={wfRisk}
                    onChange={(e) => setWfRisk(e.target.value as WorkflowDefinition['riskLevel'])}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-slate-200"
                  >
                    <option value="low">Low (Routine Automation)</option>
                    <option value="medium">Medium (Step Gate Required)</option>
                    <option value="high">High (Human Commander Hard Gate)</option>
                    <option value="critical">Critical (Desmond Only)</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsDesigning(false)}
                  className="px-3 py-1.5 text-slate-400 hover:text-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-amber-400 hover:bg-amber-300 text-slate-900 font-medium rounded-lg"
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
