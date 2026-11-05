import React, { useState } from 'react';
import { useCortex } from '../context/CortexStore';
import { DecisionRecord, DecisionAuthorityLevel } from '../types';
import {
  Scale,
  Plus,
  ShieldCheck,
  X,
  Check,
} from 'lucide-react';

export const DecisionsGovernanceWorkspace: React.FC = () => {
  const {
    currentUser,
    decisions,
    approvals,
    projects,
    addDecision,
    approveDecision,
    resolveApprovalRequest,
  } = useCortex();

  const [isProposing, setIsProposing] = useState(false);
  const [selectedDecision, setSelectedDecision] = useState<DecisionRecord | null>(decisions[0] || null);

  // New Decision Form
  const [title, setTitle] = useState('');
  const [context, setContext] = useState('');
  const [optionsInput, setOptionsInput] = useState('');
  const [rationale, setRationale] = useState('');
  const [authorityRequired, setAuthorityRequired] = useState<DecisionAuthorityLevel>('desmond_only');
  const [reviewConditions, setReviewConditions] = useState('Annual review');

  const pendingApprovals = approvals.filter((a) => a.status === 'pending');

  const handleProposeDecision = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !rationale.trim()) return;

    const optionsConsidered = optionsInput
      .split('\n')
      .map((o) => o.trim())
      .filter(Boolean);

    const created = addDecision({
      title,
      context,
      optionsConsidered: optionsConsidered.length > 0 ? optionsConsidered : ['Option A', 'Option B'],
      rationale,
      authorityRequired,
      status: 'under_review',
      ownerId: currentUser.id,
      affectedProjectIds: [projects[0]?.id || ''],
      affectedAgentIds: ['agt_nexus_prime'],
      reviewConditions,
    });

    setSelectedDecision(created);
    setIsProposing(false);
    setTitle('');
    setContext('');
    setRationale('');
  };

  return (
    <div className="space-y-6">
      {/* Workspace Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-border">
        <div>
          <div className="flex items-center gap-2 text-xs text-text-muted">
            <span>Organizational Governance</span>
            <span aria-hidden="true">·</span>
            <span>Decision Register & Policy Management</span>
            <span aria-hidden="true">·</span>
            <span className="text-primary font-mono">Non-Delegable Human Sovereignty</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-text mt-1 flex items-center gap-2">
            <Scale className="w-6 h-6 text-primary" />
            Decisions Register & Governance
          </h1>
        </div>

        <button
          onClick={() => setIsProposing(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-surface-bg bg-primary hover:bg-primary/90 rounded-lg transition-colors min-h-[38px]"
        >
          <Plus className="w-4 h-4" />
          <span>Record New Decision</span>
        </button>
      </div>

      {/* Pending Approval Gates (Desmond Sign-off) */}
      {pendingApprovals.length > 0 && (
        <div className="p-4 rounded-xl bg-surface border border-warning/30 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-warning flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" />
              Pending Consequential Sign-Offs ({pendingApprovals.length})
            </span>
            <span className="font-mono text-text-muted">
              Desmond Authority Level 4 (PROPOSED, not approved by Desmond)
            </span>
          </div>

          <div className="space-y-2">
            {pendingApprovals.map((appr) => {
              const isCredentialGate = appr.id === 'appr_002';
              return (
                <div
                  key={appr.id}
                  className="p-3 rounded-lg bg-surface-2 border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2 text-[11px] text-text-muted mb-0.5 flex-wrap">
                      {appr.isSeed && (
                        <span className="text-[9px] font-mono font-semibold uppercase px-1.5 py-0.2 rounded bg-primary/20 text-primary border border-primary/30">
                          SAMPLE
                        </span>
                      )}
                      <span className="font-mono text-primary uppercase">{appr.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>Requester: {appr.requesterName}</span>
                    </div>
                    <h4 className="font-semibold text-text">{appr.title}</h4>
                    <p className="text-[11px] text-text-muted mt-0.5">{appr.description}</p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() =>
                        resolveApprovalRequest(
                          appr.id,
                          'approved',
                          isCredentialGate
                            ? 'Not implemented. Secrets will be stored server-side only (AI Studio Secrets). Nothing is stored here.'
                            : 'Ratified in Governance Desk'
                        )
                      }
                      className="px-3 py-1 bg-primary hover:bg-primary/90 text-surface-bg font-semibold rounded-md"
                    >
                      Ratify
                    </button>
                    <button
                      onClick={() =>
                        resolveApprovalRequest(
                          appr.id,
                          'rejected',
                          isCredentialGate
                            ? 'Not implemented. Secrets will be stored server-side only (AI Studio Secrets). Nothing is stored here.'
                            : 'Vetoed by Desmond'
                        )
                      }
                      className="px-3 py-1 bg-surface-2 hover:bg-surface-2/80 text-text rounded-md border border-border"
                    >
                      Veto
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Main Grid or Empty Slate */}
      {decisions.length === 0 ? (
        <div className="p-8 rounded-xl bg-surface border border-border text-center space-y-3">
          <p className="text-sm text-text-muted">
            No decision records registered. Record a new decision to initiate governance policy.
          </p>
          <button
            onClick={() => setIsProposing(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-surface-bg bg-primary hover:bg-primary/90 rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Record New Decision</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Decisions List */}
          <div className="lg:col-span-5 space-y-3">
            <div className="text-xs font-semibold uppercase tracking-wider text-text-muted px-1">
              Official Decision Records ({decisions.length})
            </div>

            {decisions.map((dec) => {
              const isSelected = selectedDecision?.id === dec.id;
              const statusBadge = {
                approved: 'text-success bg-success/10 border-success/20',
                under_review: 'text-warning bg-warning/10 border-warning/20',
                proposed: 'text-brand-blue bg-brand-blue/10 border-brand-blue/20',
                rejected: 'text-danger bg-danger/10 border-danger/20',
                implemented: 'text-primary bg-primary/10 border-primary/20',
              }[dec.status];

              return (
                <div
                  key={dec.id}
                  onClick={() => setSelectedDecision(dec)}
                  className={`p-4 rounded-xl cursor-pointer transition-all border space-y-2 ${
                    isSelected
                      ? 'bg-surface-2 border-primary/40 text-text shadow-sm'
                      : 'bg-surface border-border hover:bg-surface-2/60 text-text'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5">
                      {dec.isSeed && (
                        <span className="text-[9px] font-mono font-semibold uppercase px-1.5 py-0.2 rounded bg-primary/20 text-primary border border-primary/30">
                          SAMPLE
                        </span>
                      )}
                      <span className="font-mono text-primary font-bold">{dec.displayId}</span>
                    </div>
                    <span className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded border ${statusBadge}`}>
                      {dec.status.replace('_', ' ')}
                    </span>
                  </div>

                  <h3 className="text-xs font-bold text-text leading-snug">
                    {dec.title}
                  </h3>

                  <p className="text-[11px] text-text-muted line-clamp-2">
                    {dec.rationale}
                  </p>

                  <div className="pt-2 border-t border-border flex items-center justify-between text-[10px] text-text-muted">
                    <span className="font-mono">Authority: {dec.authorityRequired}</span>
                    <span>{new Date(dec.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Selected Decision Detail */}
          <div className="lg:col-span-7">
            {selectedDecision ? (
              <div className="p-6 rounded-xl bg-surface border border-border space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-border">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-text-muted mb-1">
                      <span className="font-mono text-primary font-bold">{selectedDecision.displayId}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono uppercase text-success">
                        Authority: {selectedDecision.authorityRequired}
                      </span>
                    </div>
                    <h2 className="text-lg font-bold text-text">
                      {selectedDecision.title}
                    </h2>
                  </div>

                  {selectedDecision.status !== 'approved' && (
                    <button
                      onClick={() => approveDecision(selectedDecision.id, currentUser.name)}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-primary hover:bg-primary/90 text-surface-bg font-semibold rounded-lg text-xs shrink-0"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Ratify Decision (Desmond)</span>
                    </button>
                  )}
                </div>

                {/* Context */}
                <div className="text-xs space-y-1">
                  <span className="font-mono text-[11px] text-text-muted block uppercase">CONTEXT & PROBLEM</span>
                  <p className="text-text leading-relaxed">{selectedDecision.context}</p>
                </div>

                {/* Options Considered */}
                <div className="text-xs space-y-1.5">
                  <span className="font-mono text-[11px] text-text-muted block uppercase">OPTIONS EVALUATED</span>
                  <div className="space-y-1">
                    {selectedDecision.optionsConsidered.map((opt, i) => (
                      <div key={i} className="p-2 rounded bg-surface-2 border border-border text-text">
                        {opt}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Rationale */}
                <div className="p-3.5 rounded-lg bg-surface-2 border border-border text-xs space-y-1">
                  <span className="font-mono text-[11px] text-primary uppercase font-semibold">
                    RATIFIED RATIONALE
                  </span>
                  <p className="text-text leading-relaxed font-mono text-[11px]">
                    {selectedDecision.rationale}
                  </p>
                </div>

                {/* Conditions & Sign-off footer */}
                <div className="pt-2 border-t border-border flex items-center justify-between text-xs text-text-muted font-mono">
                  <span>Review Conditions: {selectedDecision.reviewConditions}</span>
                  {selectedDecision.approvedBy && (
                    <span className="text-success">Approved by: {selectedDecision.approvedBy}</span>
                  )}
                </div>
              </div>
            ) : (
              <div className="p-12 text-center rounded-xl bg-surface border border-border text-xs text-text-muted">
                Select a decision record or propose a new policy.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Propose Modal */}
      {isProposing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-surface border border-border rounded-xl shadow-2xl p-6 space-y-4 max-h-[85vh] overflow-y-auto text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <h2 className="text-sm font-semibold text-text flex items-center gap-2">
                <Scale className="w-4 h-4 text-primary" />
                Record Formal Decision
              </h2>
              <button onClick={() => setIsProposing(false)} className="text-text-muted hover:text-text">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleProposeDecision} className="space-y-3">
              <div>
                <label className="block text-[11px] font-mono text-text-muted mb-1">
                  DECISION TITLE
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Protocol for Autonomous MCP Tool Whitelisting"
                  className="w-full bg-surface-2 border border-border rounded-lg px-3 py-1.5 text-xs text-text focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono text-text-muted mb-1">
                  CONTEXT & BACKGROUND
                </label>
                <textarea
                  rows={2}
                  required
                  value={context}
                  onChange={(e) => setContext(e.target.value)}
                  placeholder="Describe why this decision is being made and the surrounding factors..."
                  className="w-full bg-surface-2 border border-border rounded-lg p-2.5 text-xs text-text focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono text-text-muted mb-1">
                  OPTIONS CONSIDERED (one per line)
                </label>
                <textarea
                  rows={2}
                  value={optionsInput}
                  onChange={(e) => setOptionsInput(e.target.value)}
                  placeholder="Option 1: Unrestricted tool registry&#10;Option 2: Scope-filtered whitelist with audit"
                  className="w-full bg-surface-2 border border-border rounded-lg p-2.5 text-xs text-text font-mono focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono text-text-muted mb-1">
                  RATIONALE & JUSTIFICATION
                </label>
                <textarea
                  rows={3}
                  required
                  value={rationale}
                  onChange={(e) => setRationale(e.target.value)}
                  placeholder="Explain why the selected option was chosen..."
                  className="w-full bg-surface-2 border border-border rounded-lg p-2.5 text-xs text-text focus:outline-none focus:border-primary"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono text-text-muted mb-1">
                    AUTHORITY LEVEL REQUIRED (PROPOSED, not approved by Desmond)
                  </label>
                  <select
                    value={authorityRequired}
                    onChange={(e) => setAuthorityRequired(e.target.value as DecisionAuthorityLevel)}
                    className="w-full bg-surface-2 border border-border rounded-lg p-2 text-xs text-text"
                  >
                    <option value="desmond_only">Desmond Only (Founder Sovereign - Level 4 PROPOSED)</option>
                    <option value="prime_nexus">Nexus Prime (Leadership Tier - Level 3 PROPOSED)</option>
                    <option value="delegated_agent">Delegated Agent (Scoped - Level 1/2 PROPOSED)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-text-muted mb-1">
                    REVIEW CONDITIONS
                  </label>
                  <input
                    type="text"
                    value={reviewConditions}
                    onChange={(e) => setReviewConditions(e.target.value)}
                    placeholder="e.g. Quarterly audit"
                    className="w-full bg-surface-2 border border-border rounded-lg px-3 py-1.5 text-xs text-text"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
                <button
                  type="button"
                  onClick={() => setIsProposing(false)}
                  className="px-3 py-1.5 text-text-muted hover:text-text hover:bg-surface-2 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-primary hover:bg-primary/90 text-surface-bg font-semibold rounded-lg"
                >
                  Record Decision
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
