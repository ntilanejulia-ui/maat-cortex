import React, { useState } from 'react';
import { useCortex } from '../context/CortexStore';
import { IntegrationRecord, IntegrationType } from '../types';
import {
  Boxes,
  Activity,
  ShieldCheck,
  RefreshCw,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  Lock,
  Server,
  Plus,
  X,
} from 'lucide-react';

export const SystemsIntegrationsWorkspace: React.FC = () => {
  const { integrations, testIntegration } = useCortex();
  const [testingId, setTestingId] = useState<string | null>(null);

  const handleRunHealthCheck = (id: string) => {
    setTestingId(id);
    setTimeout(() => {
      testIntegration(id);
      setTestingId(null);
    }, 700);
  };

  return (
    <div className="space-y-6">
      {/* Workspace Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span>External Gateways & Bridges</span>
            <span aria-hidden="true">·</span>
            <span>Systems, Databases & MCP Integrations</span>
            <span aria-hidden="true">·</span>
            <span className="text-amber-400 font-mono">Zero Client Secrets Policy</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-100 mt-1 flex items-center gap-2">
            <Boxes className="w-6 h-6 text-amber-400" />
            Systems & MCP Integration Registry
          </h1>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-lg">
          <ShieldCheck className="w-4 h-4" />
          <span>Server-Side Proxy Invariant Active</span>
        </div>
      </div>

      {/* Security Doctrine Banner */}
      <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 text-xs text-slate-300 flex items-start gap-3">
        <Lock className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <span className="font-semibold text-slate-100 block">
            Cortex Security Constitution: Private Keys Never Exposed
          </span>
          <p className="text-slate-400 leading-relaxed">
            Database credentials, service-role keys, and model gateway tokens are securely mediated through authenticated server-side proxies. Unauthenticated public access to the organizational brain is prohibited.
          </p>
        </div>
      </div>

      {/* Integrations Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {integrations.map((int) => {
          const statusBadge = {
            connected: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
            simulated: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
            unconfigured: 'text-slate-400 bg-slate-800 border-slate-700',
            degraded: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
          }[int.status];

          const isChecking = testingId === int.id;

          return (
            <div
              key={int.id}
              className="p-5 rounded-xl bg-slate-900/80 border border-slate-800/80 hover:border-slate-700 transition-all flex flex-col justify-between space-y-4"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div>
                    <h3 className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
                      {int.name}
                    </h3>
                    <span className="font-mono text-[11px] text-amber-400">
                      {int.endpoint}
                    </span>
                  </div>

                  <span className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded border shrink-0 ${statusBadge}`}>
                    {int.status}
                  </span>
                </div>

                <p className="text-xs text-slate-400 leading-relaxed">
                  {int.notes}
                </p>

                {/* Capabilities Badges */}
                <div className="mt-3">
                  <span className="text-[10px] font-mono text-slate-500 block mb-1">
                    EXPOSED CAPABILITIES & SCOPES
                  </span>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {int.capabilities.map((cap) => (
                      <span
                        key={cap}
                        className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-950 text-slate-300 border border-slate-800"
                      >
                        {cap}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Bottom Health Check & Auth Meta */}
              <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                <div className="space-y-0.5">
                  <span className="text-[10px] font-mono block">Auth: {int.authMethod}</span>
                  <span className="text-[10px] text-slate-500">
                    Probed: {int.lastHealthCheck === 'Never' ? 'Never' : new Date(int.lastHealthCheck).toLocaleTimeString()}
                  </span>
                </div>

                <button
                  onClick={() => handleRunHealthCheck(int.id)}
                  disabled={isChecking}
                  className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors border border-slate-700"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isChecking ? 'animate-spin text-amber-400' : ''}`} />
                  <span>{isChecking ? 'Probing...' : 'Test Connection'}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Central Cortex MCP Gateway Tool Specs */}
      <div className="p-5 rounded-xl bg-slate-900/80 border border-slate-800/80 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
              <Server className="w-4 h-4 text-amber-400" />
              Central Cortex MCP Service Boundary Specification
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Approved tool groups exposed to remote authorized agents and IDE development environments
            </p>
          </div>
          <span className="text-xs font-mono text-amber-400/90 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
            Protocol: MCP 2024-11-05
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-1">
            <span className="font-mono text-amber-400 font-semibold block">cortex_brain_vault</span>
            <p className="text-slate-400 text-[11px]">
              Query SOTs, retrieve protocols, and append handover continuity records with source provenance.
            </p>
          </div>

          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-1">
            <span className="font-mono text-amber-400 font-semibold block">cortex_queue_engine</span>
            <p className="text-slate-400 text-[11px]">
              Create /Q tasks, update execution status, register blockers, and attach produced evidence artifacts.
            </p>
          </div>

          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-1">
            <span className="font-mono text-amber-400 font-semibold block">cortex_governance_gate</span>
            <p className="text-slate-400 text-[11px]">
              Submit candidate decisions, request high-impact approval, and record immutable audit logs.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
