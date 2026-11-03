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

  const nexusPrimeAgent = agents.find((a) => a.id === 'agt_nexus_prime');
  const primeComms = comms.filter(
    (m) => m.senderId === 'agt_nexus_prime' || m.recipientId === 'agt_nexus_prime' || m.messageType === 'prime_to_prime'
  );
  const handovers = documents.filter((d) => d.category === 'Handover');

  const handleSendPrimeMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !messageBody.trim()) return;

    sendCommsMessage({
      senderId: currentUser.id,
      senderName: currentUser.name,
      senderType: 'human',
      recipientId: 'agt_nexus_prime',
      recipientName: 'Nexus Prime',
      recipientType: 'prime',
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span>Leadership Architecture</span>
            <span aria-hidden="true">·</span>
            <span>Nexus Prime Coordination Layer</span>
            <span aria-hidden="true">·</span>
            <span className="text-amber-400 font-mono">Delegated Authority Tier 3</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-100 mt-1 flex items-center gap-2">
            <Cpu className="w-6 h-6 text-amber-400" />
            Nexus Prime Leadership & Command
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-mono px-2.5 py-1 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
            Node Status: SIMULATED
          </span>
        </div>
      </div>

      {/* Authority Hierarchy Matrix */}
      <div className="p-5 rounded-xl bg-slate-900/80 border border-slate-800/80">
        <h2 className="text-sm font-semibold text-slate-100 mb-1 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-amber-400" />
          MA’AT Command & Authority Hierarchy (PROPOSED, not approved by Desmond)
        </h2>
        <p className="text-xs text-slate-400 mb-4">
          Strict separation of human owner sovereignty, coordination leadership, and bounded agent autonomy. Authority tiers 1 to 4 are PROPOSED, not approved by Desmond.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          {/* Level 4: Desmond */}
          <div className="p-3.5 rounded-lg bg-amber-500/10 border border-amber-500/30">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-[10px] font-mono uppercase text-amber-400">Level 4 · Supreme (PROPOSED)</span>
              <span className="w-2 h-2 rounded-full bg-amber-400" />
            </div>
            <h3 className="text-sm font-bold text-slate-100">Desmond</h3>
            <p className="text-[11px] text-amber-200/80 font-medium">Founder & Final Human Authority</p>
            <p className="text-[11px] text-slate-400 mt-2">
              Unrestricted organizational administration, budget/spending approval, credential governance, doctrine ratification.
            </p>
          </div>

          {/* Level 3: Nexus Prime */}
          <div className="p-3.5 rounded-lg bg-slate-950/80 border border-slate-800">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-[10px] font-mono uppercase text-cyan-400">Level 3 · Coordination (PROPOSED)</span>
              <span className="w-2 h-2 rounded-full bg-cyan-400" />
            </div>
            <h3 className="text-sm font-bold text-slate-100">Nexus Prime</h3>
            <p className="text-[11px] text-cyan-200/80 font-medium">Chief Coordination Intelligence</p>
            <p className="text-[11px] text-slate-400 mt-2">
              Objective decomposition, scope orchestration, inter-agent COMMS dispatch, SOT maintenance. Cannot override Desmond.
            </p>
          </div>

          {/* Level 2: Atlas / Domain Primes */}
          <div className="p-3.5 rounded-lg bg-slate-950/80 border border-slate-800">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-[10px] font-mono uppercase text-indigo-400">Level 2 · Verification (PROPOSED)</span>
              <span className="w-2 h-2 rounded-full bg-indigo-400" />
            </div>
            <h3 className="text-sm font-bold text-slate-100">Atlas & Domain Primes</h3>
            <p className="text-[11px] text-indigo-200/80 font-medium">Independent Verification & Scopes</p>
            <p className="text-[11px] text-slate-400 mt-2">
              Definition of Done testing, artifact inspection, domain scope leadership, evidence verification before brain ingestion.
            </p>
          </div>

          {/* Level 1: Autonomous Agents */}
          <div className="p-3.5 rounded-lg bg-slate-950/80 border border-slate-800">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-[10px] font-mono uppercase text-slate-400">Level 1 · Execution (PROPOSED)</span>
              <span className="w-2 h-2 rounded-full bg-slate-400" />
            </div>
            <h3 className="text-sm font-bold text-slate-100">Execution Agents</h3>
            <p className="text-[11px] text-slate-300 font-medium">Task & Tool Operators</p>
            <p className="text-[11px] text-slate-400 mt-2">
              Execute approved tool routines within strict scoped permissions (Observe, Retrieve, Propose, Create, Update). No self-granting.
            </p>
          </div>
        </div>
      </div>

      {/* Two Column Grid: Leadership Scopes & Authority Gate Policy Simulator */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Active Scopes & Handovers */}
        <div className="space-y-6">
          <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800/80">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h2 className="text-sm font-semibold text-slate-100">
                  Leadership Scopes & Delegation Boundaries
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Agents receive distinct capabilities and permissions according to assigned operational scope
                </p>
              </div>
              <Layers className="w-4 h-4 text-amber-400" />
            </div>

            <div className="space-y-2.5">
              {scopes.map((sc) => (
                <div
                  key={sc.id}
                  className="p-3 rounded-lg bg-slate-950/60 border border-slate-800/60 space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-200">
                      {sc.name}
                    </span>
                    <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-slate-900 text-amber-400 border border-slate-700">
                      {sc.domain}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">
                    {sc.description}
                  </p>
                  <div className="text-[11px] text-slate-500 pt-1 flex items-center gap-2">
                    <span>Lead: Nexus Prime</span>
                    <span aria-hidden="true">·</span>
                    <span>Active Nodes: {sc.activeAgentsCount ?? 1}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Prime Continuity Handovers */}
          <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800/80">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h2 className="text-sm font-semibold text-slate-100">
                  Prime Continuity Handovers
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Authoritative handovers preserving institutional memory and unresolved items
                </p>
              </div>
              <button
                onClick={() => setActiveWorkspace('cortex_brain')}
                className="text-xs text-amber-400 hover:text-amber-300"
              >
                Brain Vault
              </button>
            </div>

            <div className="space-y-2">
              {handovers.length === 0 ? (
                <div className="p-4 text-center text-xs text-slate-500">
                  No active handovers logged. New sessions inherit authoritative SOT records.
                </div>
              ) : (
                handovers.map((hnd) => (
                  <div
                    key={hnd.id}
                    className="p-3 rounded-lg bg-slate-950/60 border border-slate-800/60"
                  >
                    <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                      <div className="flex items-center gap-1.5">
                        {hnd.isSeed && (
                          <span className="text-[9px] font-mono font-semibold uppercase px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                            SAMPLE
                          </span>
                        )}
                        <span className="font-mono text-amber-400">{hnd.displayCode}</span>
                      </div>
                      <span>v{hnd.version}</span>
                    </div>
                    <h3 className="text-xs font-semibold text-slate-200">
                      {hnd.title}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                      {hnd.summary}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right: Direct Prime COMMS Dispatch & Interactive Governance Simulator */}
        <div className="space-y-6">
          {/* Prime Direct Message Channel */}
          <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800/80">
            <h2 className="text-sm font-semibold text-slate-100 mb-1">
              Direct Commander Directive to Nexus Prime
            </h2>
            <p className="text-xs text-slate-400 mb-4">
              Send authoritative directives or queries using the official SwarmHive TO/INTENT standard.
            </p>

            <form onSubmit={handleSendPrimeMessage} className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-mono text-slate-400 mb-1">
                    INTENT
                  </label>
                  <select
                    value={intent}
                    onChange={(e) => setIntent(e.target.value as CommsIntent)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-amber-400"
                  >
                    <option value="INSTRUCT">INSTRUCT (Directive)</option>
                    <option value="ASK">ASK (Direct Query)</option>
                    <option value="CONSULT">CONSULT (Advisory)</option>
                    <option value="INFORM">INFORM (Status Notice)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-slate-400 mb-1">
                    TARGET SCOPE
                  </label>
                  <select
                    value={targetScope}
                    onChange={(e) => setTargetScope(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-amber-400"
                  >
                    {scopes.map((s) => (
                      <option key={s.id} value={s.name}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono text-slate-400 mb-1">
                  SUBJECT
                </label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g. Prioritise Atlas verification criteria for Phase 2"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono text-slate-400 mb-1">
                  DIRECTIVE BODY
                </label>
                <textarea
                  rows={3}
                  value={messageBody}
                  onChange={(e) => setMessageBody(e.target.value)}
                  placeholder="State the instructions, requirements, and constraints..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="flex items-center justify-between pt-1">
                {sentNotice ? (
                  <span className="text-xs text-emerald-400 flex items-center gap-1 font-mono">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Dispatched to Nexus Prime
                  </span>
                ) : (
                  <span className="text-[11px] text-slate-500">
                    Recorded in permanent COMMS ledger
                  </span>
                )}

                <button
                  type="submit"
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-900 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Dispatch Directive</span>
                </button>
              </div>
            </form>
          </div>

          {/* Interactive Authority & Escalation Rule Checker */}
          <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800/80">
            <h2 className="text-sm font-semibold text-slate-100 mb-1">
              Governance & Escalation Rule Checker
            </h2>
            <p className="text-xs text-slate-400 mb-3">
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
                      ? 'bg-amber-500/20 text-amber-300 font-medium border border-amber-500/30'
                      : 'text-slate-400 hover:text-slate-200 bg-slate-950 border border-slate-800'
                  }`}
                >
                  {btn.label}
                </button>
              ))}
            </div>

            <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-xs space-y-1.5">
              {testAction === 'spend' && (
                <>
                  <div className="flex items-center gap-2 text-rose-400 font-semibold">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>HARD APPROVAL GATE: Desmond Only</span>
                  </div>
                  <p className="text-slate-300">
                    No autonomous agent or Prime intelligence may commit organizational capital or execute paid API tiers without Desmond’s explicit authorization.
                  </p>
                </>
              )}
              {testAction === 'credential' && (
                <>
                  <div className="flex items-center gap-2 text-rose-400 font-semibold">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>ZERO-KNOWLEDGE GATE: Server-Side Isolated</span>
                  </div>
                  <p className="text-slate-300">
                    Database credentials, OAuth client secrets, and provider keys are never exposed to browser context or unauthenticated agent runtimes.
                  </p>
                </>
              )}
              {testAction === 'workflow' && (
                <>
                  <div className="flex items-center gap-2 text-amber-400 font-semibold">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>GRADUATED GATE: Nexus Prime Proposes → Desmond Approves</span>
                  </div>
                  <p className="text-slate-300">
                    Workflows may be planned and decomposed by Nexus Prime, but steps marked with high risk require human sign-off before dispatch.
                  </p>
                </>
              )}
              {testAction === 'observe' && (
                <>
                  <div className="flex items-center gap-2 text-emerald-400 font-semibold">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>AUTOMATICALLY PERMITTED: Scoped Read Access</span>
                  </div>
                  <p className="text-slate-300">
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
