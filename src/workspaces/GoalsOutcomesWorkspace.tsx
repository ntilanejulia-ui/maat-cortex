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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span>Sustained Execution</span>
            <span aria-hidden="true">·</span>
            <span>Goals & Outcomes Mandate</span>
            <span aria-hidden="true">·</span>
            <span className="text-amber-400 font-mono">Independent Atlas Verification</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-100 mt-1 flex items-center gap-2">
            <Target className="w-6 h-6 text-amber-400" />
            Goals & Sustained Mandates
          </h1>
        </div>

        <button
          onClick={() => setIsCreating(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-900 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors min-h-[38px]"
        >
          <Plus className="w-4 h-4" />
          <span>New Goal Mandate</span>
        </button>
      </div>

      {/* Distinction Doctrine Callout */}
      <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 text-xs text-slate-300 flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <span className="font-semibold text-slate-100 block">
            Doctrine: A Task is a work item. A Goal is a sustained execution mandate.
          </span>
          <p className="text-slate-400 leading-relaxed">
            Goal completion requires measurable fulfillment of its Definition of Done. Atlas independent verification applies to goals, not ordinary queue tasks. A successful tool call status code is not proof of goal outcome.
          </p>
        </div>
      </div>

      {/* Main Grid: Goals List & Detailed Mandate Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Goals List (5 cols) */}
        <div className="lg:col-span-5 space-y-3">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 px-1">
            Active Mandates ({goals.length})
          </div>

          {goals.map((goal) => {
            const isSelected = selectedGoal?.id === goal.id;
            const verificationBadge = {
              verified: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
              pending: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
              rejected: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
              unverified: 'text-slate-400 bg-slate-800 border-slate-700',
            }[goal.verificationStatus];

            return (
              <div
                key={goal.id}
                onClick={() => setSelectedGoal(goal)}
                className={`p-4 rounded-xl cursor-pointer transition-all border space-y-2.5 ${
                  isSelected
                    ? 'bg-slate-900 border-amber-500/40 text-slate-100 shadow-sm'
                    : 'bg-slate-950/60 border-slate-800/80 hover:bg-slate-900/60 text-slate-300'
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    {goal.isSeed && (
                      <span className="text-[9px] font-mono font-semibold uppercase px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                        SAMPLE
                      </span>
                    )}
                    <span className="font-mono text-amber-400 font-bold">{goal.displayId}</span>
                    <span className="flex items-center gap-1 text-[11px] text-amber-400 font-mono">
                      <Activity className="w-3 h-3 text-amber-400" />
                      <span>Heartbeat: SIMULATED</span>
                    </span>
                  </div>
                  <span className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded border ${verificationBadge}`}>
                    Atlas: {goal.verificationStatus}
                  </span>
                </div>

                <h3 className="text-xs font-bold text-slate-100 leading-snug">
                  {goal.objective}
                </h3>

                <p className="text-[11px] text-slate-400 line-clamp-2">
                  DoD: {goal.definitionOfDone}
                </p>

                {/* Progress bar */}
                <div>
                  <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1">
                    <span>Checkpoints Progress</span>
                    <span className="font-mono tabular-nums font-semibold text-amber-300">
                      {goal.isSeed ? `SAMPLE ${goal.progressPct}%` : `${goal.progressPct}%`}
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-amber-400 rounded-full transition-all duration-300"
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
            <div className="p-6 rounded-xl bg-slate-900/80 border border-slate-800/80 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-slate-800">
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-400 mb-1 flex-wrap">
                    {selectedGoal.isSeed && (
                      <span className="text-[9px] font-mono font-semibold uppercase px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                        SAMPLE
                      </span>
                    )}
                    <span className="font-mono text-amber-400 font-bold">{selectedGoal.displayId}</span>
                    <span aria-hidden="true">·</span>
                    <span>Status: {selectedGoal.status}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono text-amber-400">Heartbeat: SIMULATED</span>
                  </div>
                  <h2 className="text-lg font-bold text-slate-100">
                    {selectedGoal.objective}
                  </h2>
                </div>

                <button
                  onClick={() => setIsVerifying(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-amber-300 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 rounded-lg transition-colors shrink-0"
                >
                  <FileCheck2 className="w-4 h-4 text-amber-400" />
                  <span>Atlas Verification Run</span>
                </button>
              </div>

              {/* Definition of Done Box */}
              <div className="p-3.5 rounded-lg bg-slate-950 border border-slate-800 text-xs space-y-1">
                <span className="font-mono text-[11px] text-amber-400 uppercase font-semibold">
                  MANDATORY DEFINITION OF DONE
                </span>
                <p className="text-slate-200 leading-relaxed font-mono text-[11px]">
                  {selectedGoal.definitionOfDone}
                </p>
              </div>

              {/* Checkpoints List */}
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  Execution Checkpoints ({selectedGoal.checkpoints.length})
                </h3>
                <div className="space-y-2">
                  {selectedGoal.checkpoints.map((cp) => (
                    <div
                      key={cp.id}
                      className="p-3 rounded-lg bg-slate-950/60 border border-slate-800/60 text-xs flex items-start justify-between gap-3"
                    >
                      <div className="space-y-0.5">
                        <span className="font-semibold text-slate-200">{cp.title}</span>
                        {cp.evidenceNote && (
                          <p className="text-[11px] text-slate-400">{cp.evidenceNote}</p>
                        )}
                      </div>
                      <span
                        className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded border shrink-0 ${
                          cp.status === 'passed'
                            ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
                            : 'text-amber-400 bg-amber-500/10 border-amber-500/20'
                        }`}
                      >
                        {cp.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Atlas Verification Record */}
              <div className="p-3.5 rounded-lg bg-slate-950/60 border border-slate-800/60 text-xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-slate-400">ATLAS INDEPENDENT AUDIT RECORD</span>
                  <span className="font-mono text-amber-400 uppercase text-[10px]">
                    Status: {selectedGoal.verificationStatus}
                  </span>
                </div>
                <p className="text-slate-300 text-[11px]">
                  {selectedGoal.verificationNotes || 'Atlas node prober awaiting artifact synthesis.'}
                </p>
                {selectedGoal.verifiedAt && (
                  <span className="text-[10px] text-slate-500 font-mono block">
                    Verified at: {new Date(selectedGoal.verifiedAt).toLocaleString()}
                  </span>
                )}
              </div>
            </div>
          ) : (
            <div className="p-12 text-center rounded-xl bg-slate-900/60 border border-slate-800 text-xs text-slate-400">
              Select a goal to view checkpoints and run Atlas verification.
            </div>
          )}
        </div>
      </div>

      {/* Atlas Verification Modal */}
      {isVerifying && selectedGoal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-xl shadow-2xl p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h2 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
                <FileCheck2 className="w-4 h-4 text-amber-400" />
                Atlas Independent Verification Sandbox
              </h2>
              <button onClick={() => setIsVerifying(false)} className="text-slate-400 hover:text-slate-100">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleRunAtlasVerification} className="space-y-3">
              <div>
                <span className="text-[11px] font-mono text-slate-400 block mb-1">
                  MANDATE OBJECTIVE
                </span>
                <p className="text-slate-200 font-medium">{selectedGoal.objective}</p>
              </div>

              <div>
                <label className="block text-[11px] font-mono text-slate-400 mb-1">
                  VERIFICATION VERDICT
                </label>
                <select
                  value={verdictStatus}
                  onChange={(e) => setVerdictStatus(e.target.value as AtlasVerificationStatus)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-slate-200"
                >
                  <option value="verified">Verified (Artifacts meet Definition of Done)</option>
                  <option value="rejected">Rejected (Invariants failed or incomplete)</option>
                  <option value="pending">Pending (Awaiting additional test execution)</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-mono text-slate-400 mb-1">
                  ATLAS INSPECTION FINDINGS & PROOF
                </label>
                <textarea
                  rows={3}
                  required
                  value={verdictNotes}
                  onChange={(e) => setVerdictNotes(e.target.value)}
                  placeholder="State evidence hashes, test assertions run, and why the definition of done is sealed..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsVerifying(false)}
                  className="px-3 py-1.5 text-slate-400 hover:text-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-amber-400 hover:bg-amber-300 text-slate-900 font-medium rounded-lg"
                >
                  Record Atlas Verdict
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Goal Creation Modal */}
      {isCreating && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-xl shadow-2xl p-6 space-y-4 max-h-[85vh] overflow-y-auto text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h2 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
                <Target className="w-4 h-4 text-amber-400" />
                Charter New Goal Mandate
              </h2>
              <button onClick={() => setIsCreating(false)} className="text-slate-400 hover:text-slate-100">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateGoal} className="space-y-3">
              <div>
                <label className="block text-[11px] font-mono text-slate-400 mb-1">
                  OBJECTIVE
                </label>
                <input
                  type="text"
                  required
                  value={objective}
                  onChange={(e) => setObjective(e.target.value)}
                  placeholder="e.g. Deploy Persistent PostgreSQL Relational Storage Layer"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono text-slate-400 mb-1">
                  MEASURABLE DEFINITION OF DONE
                </label>
                <textarea
                  rows={3}
                  required
                  value={definitionOfDone}
                  onChange={(e) => setDefinitionOfDone(e.target.value)}
                  placeholder="Explicit criteria: all schemas deployed, connection pooling verified, RLS policies tested..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono text-slate-400 mb-1">
                  CHECKPOINTS (one per line)
                </label>
                <textarea
                  rows={3}
                  value={checkpointsInput}
                  onChange={(e) => setCheckpointsInput(e.target.value)}
                  placeholder="1. Schema DDL defined&#10;2. Connection adapter wired&#10;3. Atlas migration assertion verified"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-200 font-mono focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsCreating(false)}
                  className="px-3 py-1.5 text-slate-400 hover:text-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-amber-400 hover:bg-amber-300 text-slate-900 font-medium rounded-lg"
                >
                  Charter Mandate
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
