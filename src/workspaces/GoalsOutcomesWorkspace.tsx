import React, { useState } from 'react';
import { useCortex } from '../context/CortexStore';
import { Goal, AtlasVerificationStatus, GoalHeartbeat } from '../types';
import {
  Target,
  Plus,
  ShieldCheck,
  Activity,
  CheckCircle2,
  Clock,
  AlertTriangle,
  X,
  FileCheck2,
  Bot,
} from 'lucide-react';

export const GoalsOutcomesWorkspace: React.FC = () => {
  const {
    currentUser,
    goals,
    agents,
    projects,
    addGoal,
    updateGoal,
    verifyGoalWithAtlas,
  } = useCortex();

  const [isCreating, setIsCreating] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState<Goal | null>(goals[0] || null);

  // Atlas Verification Modal State
  const [isVerifying, setIsVerifying] = useState(false);
  const [verdictStatus, setVerdictStatus] = useState<AtlasVerificationStatus>('verified');
  const [verdictNotes, setVerdictNotes] = useState('');

  // Form State
  const [objective, setObjective] = useState('');
  const [definitionOfDone, setDefinitionOfDone] = useState('');
  const [scopeId, setScopeId] = useState('scope_auto_03');
  const [assignedAgentIds, setAssignedAgentIds] = useState<string[]>(['agt_nexus_prime']);
  const [projectId, setProjectId] = useState<string>(projects[0]?.id || '');
  const [checkpointsInput, setCheckpointsInput] = useState('');

  const handleCreateGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!objective.trim() || !definitionOfDone.trim()) return;

    const checkpoints = checkpointsInput
      .split('\n')
      .map((cp, idx) => ({
        id: `cp_${Date.now()}_${idx}`,
        title: cp.trim(),
        status: 'pending' as const,
      }))
      .filter((cp) => cp.title.length > 0);

    const created = addGoal({
      objective,
      definitionOfDone,
      ownerId: currentUser.id,
      assignedAgentIds,
      scopeId,
      projectId: projectId || undefined,
      checkpoints: checkpoints.length > 0 ? checkpoints : [
        { id: `cp_${Date.now()}_1`, title: 'Core specification ratified', status: 'passed' },
        { id: `cp_${Date.now()}_2`, title: 'Execution artifacts produced', status: 'pending' },
      ],
      heartbeat: 'healthy',
      lastHeartbeatTime: 'Just now',
      progressPct: 20,
      verificationStatus: 'pending',
      status: 'active',
    });

    setSelectedGoal(created);
    setIsCreating(false);
    setObjective('');
    setDefinitionOfDone('');
    setCheckpointsInput('');
  };

  const handleRunAtlasVerification = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedGoal) return;

    verifyGoalWithAtlas(selectedGoal.id, verdictStatus, verdictNotes);
    setIsVerifying(false);
    setVerdictNotes('');
  };

  return (
    <div className="space-y-6">
      {/* Workspace Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-border">
        <div>
          <div className="flex items-center gap-2 text-xs text-text-muted">
            <span>Sustained Execution</span>
            <span aria-hidden="true">·</span>
            <span>Goals & Outcomes Mandate</span>
            <span aria-hidden="true">·</span>
            <span className="text-primary font-mono">Independent Atlas Verification</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-text mt-1 flex items-center gap-2">
            <Target className="w-6 h-6 text-primary" />
            Goals & Sustained Mandates
          </h1>
        </div>

        <button
          onClick={() => setIsCreating(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-primary-fg bg-primary hover:bg-primary/90 rounded-lg transition-colors min-h-[38px]"
        >
          <Plus className="w-4 h-4" />
          <span>New Goal Mandate</span>
        </button>
      </div>

      {/* Distinction Doctrine Callout */}
      <div className="p-4 rounded-xl bg-surface border border-border text-xs text-text flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-primary shrink-0 mt-0.5" />
        <div className="space-y-1">
          <span className="font-semibold text-text block">
            Doctrine: A Task is a work item. A Goal is a sustained execution mandate.
          </span>
          <p className="text-text-muted leading-relaxed">
            Goal completion requires measurable fulfillment of its Definition of Done. Atlas independent verification applies to goals, not ordinary queue tasks. A successful tool call status code is not proof of goal outcome.
          </p>
        </div>
      </div>

      {/* Main Grid: Empty State vs Goals List & Detailed Mandate Inspector */}
      {goals.length === 0 ? (
        <div className="p-8 rounded-xl bg-surface border border-border text-center text-xs text-text-muted space-y-3">
          <p>No goal mandates defined. Establish a sustained execution mandate with a Definition of Done.</p>
          <button
            onClick={() => setIsCreating(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-primary-fg bg-primary hover:bg-primary/90 rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>New Goal Mandate</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Goals List (5 cols) */}
          <div className="lg:col-span-5 space-y-3">
            <div className="text-xs font-semibold uppercase tracking-wider text-text-muted px-1">
              Active Mandates ({goals.length})
            </div>

            {goals.map((goal) => {
              const isSelected = selectedGoal?.id === goal.id;

              return (
                <div
                  key={goal.id}
                  onClick={() => setSelectedGoal(goal)}
                  className={`p-4 rounded-xl cursor-pointer transition-all border ${
                    isSelected
                      ? 'bg-surface border-primary/40 text-text shadow-sm'
                      : 'bg-surface/60 border-border hover:bg-surface text-text-muted'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <div className="flex items-center gap-1.5">
                      {goal.isSeed && (
                        <span className="text-[9px] font-mono font-semibold uppercase px-1.5 py-0.2 rounded bg-warning/20 text-warning border border-warning/30">
                          SAMPLE
                        </span>
                      )}
                      <span className="font-mono text-primary font-semibold">{goal.displayId}</span>
                    </div>
                    <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded border text-warning bg-warning/10 border-warning/20">
                      Atlas: {goal.verificationStatus}
                    </span>
                  </div>

                  <h3 className="text-xs font-semibold text-text leading-snug mb-2">
                    {goal.objective}
                  </h3>

                  {/* Progress & Heartbeat */}
                  <div>
                    <div className="flex items-center justify-between text-[11px] text-text-muted mb-1">
                      <span className="font-mono text-[10px]">Heartbeat: SIMULATED</span>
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
              );
            })}
          </div>

          {/* Goal Detail View (7 cols) */}
          <div className="lg:col-span-7">
            {selectedGoal ? (
              <div className="p-6 rounded-xl bg-surface border border-border space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-border">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-text-muted mb-1 flex-wrap">
                      {selectedGoal.isSeed && (
                        <span className="text-[9px] font-mono font-semibold uppercase px-1.5 py-0.2 rounded bg-warning/20 text-warning border border-warning/30">
                          SAMPLE
                        </span>
                      )}
                      <span className="font-mono text-primary font-bold">{selectedGoal.displayId}</span>
                      <span aria-hidden="true">·</span>
                      <span>Status: {selectedGoal.status}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono text-text-muted">Heartbeat: SIMULATED</span>
                    </div>
                    <h2 className="text-lg font-bold text-text">
                      {selectedGoal.objective}
                    </h2>
                  </div>

                  <button
                    onClick={() => setIsVerifying(true)}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-primary bg-primary/10 hover:bg-primary/20 border border-primary/30 rounded-lg transition-colors shrink-0"
                  >
                    <FileCheck2 className="w-4 h-4 text-primary" />
                    <span>Atlas Verification Run</span>
                  </button>
                </div>

                {/* Definition of Done Box */}
                <div className="p-3.5 rounded-lg bg-surface-2 border border-border text-xs space-y-1">
                  <span className="font-mono text-[11px] text-primary uppercase font-semibold">
                    MANDATORY DEFINITION OF DONE
                  </span>
                  <p className="text-text leading-relaxed font-mono text-[11px]">
                    {selectedGoal.definitionOfDone}
                  </p>
                </div>

                {/* Checkpoints List */}
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted mb-2">
                    Execution Checkpoints ({selectedGoal.checkpoints.length})
                  </h3>
                  <div className="space-y-2">
                    {selectedGoal.checkpoints.map((cp) => (
                      <div
                        key={cp.id}
                        className="p-3 rounded-lg bg-surface-2/60 border border-border text-xs flex items-start justify-between gap-3"
                      >
                        <div className="space-y-0.5">
                          <span className="font-semibold text-text">{cp.title}</span>
                          {cp.evidenceNote && (
                            <p className="text-[11px] text-text-muted">{cp.evidenceNote}</p>
                          )}
                        </div>
                        <span
                          className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded border shrink-0 ${
                            cp.status === 'passed'
                              ? 'text-success bg-success/10 border-success/20'
                              : cp.status === 'failed'
                              ? 'text-danger bg-danger/10 border-danger/20'
                              : 'text-text-muted bg-surface border-border'
                          }`}
                        >
                          {cp.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Atlas Verification Record */}
                <div className="p-4 rounded-lg bg-surface-2/80 border border-border space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] text-primary font-semibold flex items-center gap-1.5">
                      <FileCheck2 className="w-4 h-4" /> ATLAS INDEPENDENT VERIFICATION RECORD
                    </span>
                    <span className="font-mono uppercase text-[10px] text-text-muted">
                      Verdict: {selectedGoal.verificationStatus}
                    </span>
                  </div>
                  {selectedGoal.verificationNotes ? (
                    <p className="text-text-muted leading-relaxed font-mono text-[11px]">
                      {selectedGoal.verificationNotes}
                    </p>
                  ) : (
                    <p className="text-text-muted italic">
                      Awaiting Atlas inspection audit. Run test assertions via the button above.
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <div className="p-12 text-center rounded-xl bg-surface border border-border text-xs text-text-muted">
                Select a mandate to review execution checkpoints and verification records.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Atlas Verification Modal */}
      {isVerifying && selectedGoal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs">
          <div className="w-full max-w-md bg-surface border border-border rounded-xl shadow-2xl p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <h2 className="text-sm font-semibold text-text flex items-center gap-2">
                <FileCheck2 className="w-4 h-4 text-primary" />
                Record Atlas Independent Audit
              </h2>
              <button onClick={() => setIsVerifying(false)} className="text-text-muted hover:text-text">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleRunAtlasVerification} className="space-y-3">
              <div>
                <label className="block text-[11px] font-mono text-text-muted mb-1">
                  MANDATE OBJECTIVE
                </label>
                <div className="p-2.5 rounded bg-surface-2 border border-border text-text font-medium">
                  {selectedGoal.objective}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono text-text-muted mb-1">
                  ATLAS VERIFICATION VERDICT
                </label>
                <select
                  value={verdictStatus}
                  onChange={(e) => setVerdictStatus(e.target.value as AtlasVerificationStatus)}
                  className="w-full bg-surface-2 border border-border rounded-lg p-2 text-xs text-text"
                >
                  <option value="verified">VERIFIED (Meets DoD with validated evidence)</option>
                  <option value="rejected">REJECTED (Failed DoD test assertions)</option>
                  <option value="pending">PENDING (Awaiting additional artifacts)</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-mono text-text-muted mb-1">
                  ATLAS AUDIT LOG & EVIDENCE CITATION
                </label>
                <textarea
                  rows={3}
                  required
                  value={verdictNotes}
                  onChange={(e) => setVerdictNotes(e.target.value)}
                  placeholder="Citation of verified artifacts, test outcomes, or rationale for rejection..."
                  className="w-full bg-surface-2 border border-border rounded-lg p-2.5 text-xs text-text font-mono focus:outline-none focus:border-primary"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
                <button
                  type="button"
                  onClick={() => setIsVerifying(false)}
                  className="px-3 py-1.5 text-text-muted hover:text-text"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-primary hover:bg-primary/90 text-primary-fg font-medium rounded-lg"
                >
                  Commit Atlas Verdict
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Goal Modal */}
      {isCreating && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs">
          <div className="w-full max-w-lg bg-surface border border-border rounded-xl shadow-2xl p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <h2 className="text-sm font-semibold text-text flex items-center gap-2">
                <Target className="w-4 h-4 text-primary" />
                Establish Sustained Goal Mandate
              </h2>
              <button onClick={() => setIsCreating(false)} className="text-text-muted hover:text-text">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateGoal} className="space-y-3">
              <div>
                <label className="block text-[11px] font-mono text-text-muted mb-1">
                  STRATEGIC GOAL OBJECTIVE
                </label>
                <input
                  type="text"
                  required
                  value={objective}
                  onChange={(e) => setObjective(e.target.value)}
                  placeholder="e.g. Implement autonomous orchestration pipeline with approval gates"
                  className="w-full bg-surface-2 border border-border rounded-lg px-3 py-1.5 text-xs text-text focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono text-text-muted mb-1">
                  MEASURABLE DEFINITION OF DONE (MANDATORY FOR CLOSURE)
                </label>
                <textarea
                  rows={3}
                  required
                  value={definitionOfDone}
                  onChange={(e) => setDefinitionOfDone(e.target.value)}
                  placeholder="Explicit conditions, threshold metrics, and verifiable outputs..."
                  className="w-full bg-surface-2 border border-border rounded-lg p-2.5 text-xs text-text focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono text-text-muted mb-1">
                  CHECKPOINTS (ONE PER LINE)
                </label>
                <textarea
                  rows={2}
                  value={checkpointsInput}
                  onChange={(e) => setCheckpointsInput(e.target.value)}
                  placeholder="Phase 1 schema validated&#10;Interruption gate triggered&#10;Atlas validation test passed"
                  className="w-full bg-surface-2 border border-border rounded-lg p-2.5 text-xs text-text font-mono focus:outline-none focus:border-primary"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
                <button
                  type="button"
                  onClick={() => setIsCreating(false)}
                  className="px-3 py-1.5 text-text-muted hover:text-text hover:bg-surface-2 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-primary hover:bg-primary/90 text-primary-fg font-medium rounded-lg"
                >
                  Establish Mandate
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
