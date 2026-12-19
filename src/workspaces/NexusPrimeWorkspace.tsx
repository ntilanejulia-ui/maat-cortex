import React, { useState } from 'react';
import { useCortex } from '../context/CortexStore';
import {
  Cpu,
  ShieldCheck,
  Send,
  Layers,
  FileText,
  AlertCircle,
  HelpCircle,
  CheckCircle2,
} from 'lucide-react';
import { CommsIntent } from '../types';

export const NexusPrimeWorkspace: React.FC = () => {
  const {
    currentUser,
    agents,
    scopes,
    comms,
    documents,
    decisions,
    sendCommsMessage,
    setActiveWorkspace,
  } = useCortex();

  // Prime COMMS Form State
  const [intent, setIntent] = useState<CommsIntent>('INSTRUCT');
  const [subject, setSubject] = useState('');
  const [messageBody, setMessageBody] = useState('');
  const [targetScope, setTargetScope] = useState(scopes[0]?.name || 'Executive Command & Strategy');
  const [sentNotice, setSentNotice] = useState(false);

  // Authority simulator state
  const [testAction, setTestAction] = useState<'spend' | 'credential' | 'workflow' | 'observe'>('spend');

  const nexusPrimeAgent = agents[0] || null;
  const primeComms = nexusPrimeAgent
    ? comms.filter(
        (m) => m.senderId === nexusPrimeAgent.id || m.recipientId === nexusPrimeAgent.id || m.messageType === 'prime_to_prime'
      )
    : comms.filter((m) => m.messageType === 'prime_to_prime');
  const handovers = documents.filter((d) => d.category === 'Handover');

  const handleSendPrimeMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !messageBody.trim() || !nexusPrimeAgent) return;

    sendCommsMessage({
      senderId: currentUser.id,
      senderName: currentUser.name,
      senderType: 'human',
      recipientId: nexusPrimeAgent.id,
      recipientName: nexusPrimeAgent.name,
      recipientType: 'agent',
      intent,
      subject,
      body: messageBody,
      scope: targetScope,
      messageType: 'prime_to_prime',
    });

    setSubject('');
    setMessageBody('');
    setSentNotice(true);
    setTimeout(() => setSentNotice(false), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Prime Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-border">
        <div>
          <div className="flex items-center gap-2 text-xs text-text-muted">
            <span>Leadership Architecture</span>
            <span aria-hidden="true">·</span>
            <span>Nexus Prime Coordination Layer</span>
            <span aria-hidden="true">·</span>
            <span className="text-primary font-mono">Delegated Authority Tier 3 (PROPOSED)</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-text mt-1 flex items-center gap-2">
            <Cpu className="w-6 h-6 text-primary" />
            Nexus Prime Leadership & Command
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-mono px-2.5 py-1 rounded bg-primary/10 text-primary border border-primary/20">
            Node Status: SIMULATED
          </span>
        </div>
      </div>

      {/* Authority Hierarchy Matrix */}
      <div className="p-5 rounded-xl bg-surface border border-border">
        <h2 className="text-sm font-semibold text-text mb-1 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-primary" />
          MA’AT Command & Authority Hierarchy (PROPOSED, not approved by Desmond)
        </h2>
        <p className="text-xs text-text-muted mb-4">
          Strict separation of human owner sovereignty, coordination leadership, and bounded agent autonomy. Authority tiers 1 to 4 are PROPOSED, not approved by Desmond.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          {/* Level 4: Desmond */}
          <div className="p-3.5 rounded-lg bg-surface-2 border border-primary/30">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-[10px] font-mono uppercase text-primary">Level 4 · Supreme (PROPOSED)</span>
              <span className="w-2 h-2 rounded-full bg-primary" />
            </div>
            <h3 className="text-sm font-bold text-text">Desmond</h3>
            <p className="text-[11px] text-primary font-medium">Founder & Final Human Authority</p>
            <p className="text-[11px] text-text-muted mt-2">
              Unrestricted organizational administration, budget/spending approval, credential governance, doctrine ratification.
            </p>
          </div>

          {/* Level 3: Nexus Prime */}
          <div className="p-3.5 rounded-lg bg-surface-2 border border-border">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-[10px] font-mono uppercase text-brand-blue">Level 3 · Coordination (PROPOSED)</span>
              <span className="w-2 h-2 rounded-full bg-brand-blue" />
            </div>
            <h3 className="text-sm font-bold text-text">Nexus Prime</h3>
            <p className="text-[11px] text-brand-blue font-medium">Chief Coordination Intelligence</p>
            <p className="text-[11px] text-text-muted mt-2">
              Objective decomposition, scope orchestration, inter-agent COMMS dispatch, SOT maintenance. Cannot override Desmond.
            </p>
          </div>

          {/* Level 2: Atlas / Domain Primes */}
          <div className="p-3.5 rounded-lg bg-surface-2 border border-border">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-[10px] font-mono uppercase text-violet-text">Level 2 · Verification (PROPOSED)</span>
              <span className="w-2 h-2 rounded-full bg-brand-violet" />
            </div>
            <h3 className="text-sm font-bold text-text">Atlas & Domain Primes</h3>
            <p className="text-[11px] text-violet-text font-medium">Independent Verification & Scopes</p>
            <p className="text-[11px] text-text-muted mt-2">
              Definition of Done testing, artifact inspection, domain scope leadership, evidence verification before brain ingestion.
            </p>
          </div>

          {/* Level 1: Domain Agents */}
          <div className="p-3.5 rounded-lg bg-surface-2 border border-border">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-[10px] font-mono uppercase text-text-muted">Level 1 · Execution (PROPOSED)</span>
              <span className="w-2 h-2 rounded-full bg-text-muted" />
            </div>
            <h3 className="text-sm font-bold text-text">Execution Agents</h3>
            <p className="text-[11px] text-text-muted font-medium">Domain-Specific Task Execution</p>
            <p className="text-[11px] text-text-muted mt-2">
              Autonomous execution strictly within scoped permissions. Bounded by approval gates for spending, credentials, or destructive actions.
            </p>
          </div>
        </div>
      </div>

      {/* Main Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Prime Intelligence Identity & Handover Records */}
        <div className="space-y-6">
          {/* Identity & Scope Summary */}
          <div className="p-5 rounded-xl bg-surface border border-border space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-text flex items-center gap-2">
                <Cpu className="w-4 h-4 text-primary" />
                Coordinator Profile & Operating Charter
              </h2>
              <span className="text-[11px] font-mono text-text-muted">
                Runtime: Claude 3.7 Sonnet (Simulated)
              </span>
            </div>

            <p className="text-xs text-text-muted leading-relaxed">
              {nexusPrimeAgent?.mission}
            </p>

            <div className="p-3.5 rounded-lg bg-surface-2 border border-border text-xs space-y-2">
              <div className="flex items-center justify-between text-[11px] font-mono">
                <span className="text-text-muted">CONNECTED GATEWAYS</span>
                <span className="text-primary">3 Active Virtual MCPs</span>
              </div>
              <div className="flex items-center gap-1.5 flex-wrap">
                {(nexusPrimeAgent?.connectedMCPs ?? []).map((mcp) => (
                  <span
                    key={mcp}
                    className="font-mono text-[10px] px-2 py-0.5 rounded bg-surface border border-border text-text"
                  >
                    {mcp}
                  </span>
                ))}
              </div>
            </div>

            <div className="text-xs text-text-muted space-y-1">
              <span className="font-mono text-[11px] text-text-muted block">
                STANDING DIRECTIVE (FROM DESMOND)
              </span>
              <blockquote className="p-3 rounded-lg bg-surface-2/60 border-l-2 border-primary text-[11px] italic text-text">
                "{nexusPrimeAgent?.operatingInstructions}"
              </blockquote>
            </div>
          </div>

          {/* Continuity & Handover Log */}
          <div className="p-5 rounded-xl bg-surface border border-border space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-text flex items-center gap-2">
                <FileText className="w-4 h-4 text-primary" />
                Continuity Handover Documents ({handovers.length})
              </h2>
              <button
                onClick={() => setActiveWorkspace('cortex_brain')}
                className="text-xs text-primary hover:underline font-mono"
              >
                Vault Handovers
              </button>
            </div>

            <p className="text-xs text-text-muted">
              Structured knowledge records preserving operational context across restarts and sessions.
            </p>

            <div className="space-y-2">
              {handovers.length === 0 ? (
                <div className="p-6 text-center text-xs text-text-muted bg-surface-2 rounded-lg">
                  No handovers recorded yet. Author one in Cortex Brain.
                </div>
              ) : (
                handovers.map((h) => (
                  <div
                    key={h.id}
                    onClick={() => setActiveWorkspace('cortex_brain')}
                    className="p-3 rounded-lg bg-surface-2/60 border border-border hover:border-primary/40 cursor-pointer transition-colors flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="flex items-center gap-1.5 text-[11px] text-text-muted mb-0.5">
                        <span className="font-mono text-primary font-medium">{h.displayCode}</span>
                        <span aria-hidden="true">·</span>
                        <span>{new Date(h.updatedAt).toLocaleDateString()}</span>
                      </div>
                      <span className="font-medium text-text">{h.title}</span>
                    </div>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-surface border border-border text-text-muted">
                      v{h.version}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right: Directive Composer & Governance Checker */}
        <div className="space-y-6">
          {/* Directive Dispatcher */}
          <div className="p-5 rounded-xl bg-surface border border-border space-y-4">
            <h2 className="text-sm font-semibold text-text flex items-center gap-2">
              <Send className="w-4 h-4 text-primary" />
              Issue Executive Directive to Nexus Prime
            </h2>
            <p className="text-xs text-text-muted">
              Commander Desmond may issue authoritative instructions, priorities, or doctrine adjustments directly into the COMMS ledger.
            </p>

            <form onSubmit={handleSendPrimeMessage} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono text-text-muted mb-1">
                    DIRECTIVE INTENT
                  </label>
                  <select
                    value={intent}
                    onChange={(e) => setIntent(e.target.value as CommsIntent)}
                    className="w-full bg-surface-2 border border-border rounded-lg p-2 text-xs text-text"
                  >
                    <option value="INSTRUCT">INSTRUCT (Mandatory Action)</option>
                    <option value="ASK">ASK (Direct Query)</option>
                    <option value="CONSULT">CONSULT (Strategic Input)</option>
                    <option value="INFORM">INFORM (Intelligence Notice)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-text-muted mb-1">
                    GOVERNANCE SCOPE
                  </label>
                  <select
                    value={targetScope}
                    onChange={(e) => setTargetScope(e.target.value)}
                    className="w-full bg-surface-2 border border-border rounded-lg p-2 text-xs text-text"
                  >
                    {scopes.length > 0 ? (
                      scopes.map((s) => (
                        <option key={s.id} value={s.name}>
                          {s.name}
                        </option>
                      ))
                    ) : (
                      <option value="Executive Command & Strategy">Executive Command & Strategy</option>
                    )}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono text-text-muted mb-1">
                  SUBJECT
                </label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g. Prioritise Atlas verification criteria for Phase 2"
                  className="w-full bg-surface-2 border border-border rounded-lg px-3 py-1.5 text-xs text-text focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono text-text-muted mb-1">
                  DIRECTIVE BODY
                </label>
                <textarea
                  rows={3}
                  value={messageBody}
                  onChange={(e) => setMessageBody(e.target.value)}
                  placeholder="State the instructions, requirements, and constraints..."
                  className="w-full bg-surface-2 border border-border rounded-lg p-2.5 text-xs text-text focus:outline-none focus:border-primary"
                />
              </div>

              <div className="flex items-center justify-between pt-1">
                {sentNotice ? (
                  <span className="text-xs text-success flex items-center gap-1 font-mono">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Dispatched to {nexusPrimeAgent?.name || 'agent'}
                  </span>
                ) : (
                  <span className="text-[11px] text-text-muted">
                    {nexusPrimeAgent
                      ? `Target: ${nexusPrimeAgent.name} · Recorded in permanent COMMS ledger`
                      : 'No registered agent available to receive directives.'}
                  </span>
                )}

                <button
                  type="submit"
                  disabled={!nexusPrimeAgent}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-primary-fg bg-primary hover:bg-primary/90 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Dispatch Directive</span>
                </button>
              </div>
            </form>
          </div>

          {/* Interactive Authority & Escalation Rule Checker */}
          <div className="p-4 rounded-xl bg-surface border border-border">
            <h2 className="text-sm font-semibold text-text mb-1">
              Governance & Escalation Rule Checker
            </h2>
            <p className="text-xs text-text-muted mb-3">
              Verify how MA’AT Cortex OS enforces security policies for proposed agent actions.
            </p>

            <div className="flex items-center gap-1.5 mb-3 flex-wrap">
              {[
                { id: 'spend', label: 'Financial / Spending' },
                { id: 'credential', label: 'Credential Access' },
                { id: 'workflow', label: 'Workflow Dispatch' },
                { id: 'observe', label: 'Read-Only Memory Query' },
              ].map((btn) => (
                <button
                  key={btn.id}
                  onClick={() => setTestAction(btn.id as typeof testAction)}
                  className={`px-2.5 py-1 text-xs rounded-md transition-colors ${
                    testAction === btn.id
                      ? 'bg-primary/20 text-primary font-medium border border-primary/30'
                      : 'text-text-muted hover:text-text bg-surface-2 border border-border'
                  }`}
                >
                  {btn.label}
                </button>
              ))}
            </div>

            <div className="p-3 rounded-lg bg-surface-2 border border-border text-xs space-y-1.5">
              {testAction === 'spend' && (
                <>
                  <div className="flex items-center gap-2 text-danger font-semibold">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>HARD APPROVAL GATE: Desmond Only</span>
                  </div>
                  <p className="text-text">
                    No autonomous agent or Prime intelligence may commit organizational capital or execute paid API tiers without Desmond’s explicit authorization.
                  </p>
                </>
              )}
              {testAction === 'credential' && (
                <>
                  <div className="flex items-center gap-2 text-danger font-semibold">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>ZERO-KNOWLEDGE GATE: Server-Side Isolated</span>
                  </div>
                  <p className="text-text">
                    Database credentials, OAuth client secrets, and provider keys are never exposed to browser context or unauthenticated agent runtimes.
                  </p>
                </>
              )}
              {testAction === 'workflow' && (
                <>
                  <div className="flex items-center gap-2 text-warning font-semibold">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>GRADUATED GATE: Nexus Prime Proposes → Desmond Approves</span>
                  </div>
                  <p className="text-text">
                    Workflows may be planned and decomposed by Nexus Prime, but steps marked with high risk require human sign-off before dispatch.
                  </p>
                </>
              )}
              {testAction === 'observe' && (
                <>
                  <div className="flex items-center gap-2 text-success font-semibold">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>AUTOMATICALLY PERMITTED: Scoped Read Access</span>
                  </div>
                  <p className="text-text">
                    Authorized agents may query institutional SOTs, tasks, and project states within their assigned leadership scope.
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
