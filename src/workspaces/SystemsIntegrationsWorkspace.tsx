import React, { useState } from 'react';
import { useCortex } from '../context/CortexStore';
import {
  Boxes,
  ShieldCheck,
  RefreshCw,
  Lock,
  Server,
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-border">
        <div>
          <div className="flex items-center gap-2 text-xs text-text-muted">
            <span>External Gateways & Bridges</span>
            <span aria-hidden="true">·</span>
            <span>Systems, Databases & MCP Integrations</span>
            <span aria-hidden="true">·</span>
            <span className="text-primary font-mono">Zero Client Secrets Policy</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-text mt-1 flex items-center gap-2">
            <Boxes className="w-6 h-6 text-primary" />
            Systems & MCP Integration Registry
          </h1>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-primary bg-primary/10 border border-primary/30 px-3 py-1.5 rounded-lg">
          <ShieldCheck className="w-4 h-4" />
          <span>Architectural Pattern: Anon Key + RLS</span>
        </div>
      </div>

      {/* Security Architecture Banner */}
      <div className="p-4 rounded-xl bg-surface border border-border text-xs text-text-muted flex items-start gap-3">
        <Lock className="w-5 h-5 text-primary shrink-0 mt-0.5" />
        <div className="space-y-1">
          <span className="font-semibold text-text block">
            Architecture Design: Zero Client Secrets Principle
          </span>
          <p className="text-text-muted leading-relaxed">
            The browser bundle uses only the public anonymous key (<code className="font-mono text-primary">VITE_SUPABASE_ANON_KEY</code>) with Supabase Row Level Security (RLS) enforcing owner isolation at the database layer. Service-role keys, administrative database passwords, and provider private keys must never be shipped to the client.
          </p>
        </div>
      </div>

      {/* Integrations Grid */}
      {integrations.length === 0 ? (
        <div className="p-8 rounded-xl bg-surface border border-border text-center space-y-3">
          <p className="text-sm text-text-muted">
            No external systems or MCP integrations registered.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {integrations.map((int) => {
            const statusBadge = {
              connected: 'text-success bg-success/10 border-success/20',
              simulated: 'text-warning bg-warning/10 border-warning/20',
              unconfigured: 'text-text-muted bg-surface-2 border-border',
              degraded: 'text-danger bg-danger/10 border-danger/20',
            }[int.status];

            const isChecking = testingId === int.id;

            return (
              <div
                key={int.id}
                className="p-5 rounded-xl bg-surface border border-border hover:border-brand-blue/50 transition-all flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div>
                      <h3 className="text-sm font-bold text-text flex items-center gap-1.5">
                        {int.name}
                      </h3>
                      <span className="font-mono text-[11px] text-primary">
                        {int.endpoint}
                      </span>
                    </div>

                    <span className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded border shrink-0 ${statusBadge}`}>
                      {int.status}
                    </span>
                  </div>

                  <p className="text-xs text-text-muted leading-relaxed">
                    {int.notes}
                  </p>

                  {/* Capabilities Badges */}
                  <div className="mt-3">
                    <span className="text-[10px] font-mono text-text-muted block mb-1">
                      EXPOSED CAPABILITIES & SCOPES
                    </span>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {int.capabilities.map((cap) => (
                        <span
                          key={cap}
                          className="text-[10px] font-mono px-2 py-0.5 rounded bg-surface-2 text-text border border-border"
                        >
                          {cap}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Bottom Health Check & Auth Meta */}
                <div className="pt-3 border-t border-border flex items-center justify-between text-xs text-text-muted">
                  <div className="space-y-0.5">
                    <span className="text-[10px] font-mono block">Auth: {int.authMethod}</span>
                    <span className="text-[10px] text-text-muted">
                      Probed: {int.lastHealthCheck === 'Never' ? 'Never' : new Date(int.lastHealthCheck).toLocaleTimeString()}
                    </span>
                  </div>

                  <button
                    onClick={() => handleRunHealthCheck(int.id)}
                    disabled={isChecking}
                    className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-text bg-surface-2 hover:bg-surface-2/80 rounded-lg transition-colors border border-border"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isChecking ? 'animate-spin text-primary' : ''}`} />
                    <span>{isChecking ? 'Probing...' : 'Test Connection'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Central Cortex MCP Gateway Tool Specs */}
      <div className="p-5 rounded-xl bg-surface border border-border space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-text flex items-center gap-2">
              <Server className="w-4 h-4 text-primary" />
              Central Cortex MCP Service Boundary Specification
            </h2>
            <p className="text-xs text-text-muted mt-0.5">
              Approved tool groups exposed to remote authorized agents and IDE development environments
            </p>
          </div>
          <span className="text-xs font-mono text-primary bg-primary/10 px-2 py-0.5 rounded border border-primary/20">
            Protocol: MCP 2024-11-05
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="p-3 rounded-lg bg-surface-2 border border-border space-y-1">
            <span className="font-mono text-primary font-semibold block">cortex_brain_vault</span>
            <p className="text-text-muted text-[11px]">
              Query SOTs, retrieve protocols, and append handover continuity records with source provenance.
            </p>
          </div>

          <div className="p-3 rounded-lg bg-surface-2 border border-border space-y-1">
            <span className="font-mono text-primary font-semibold block">cortex_queue_engine</span>
            <p className="text-text-muted text-[11px]">
              Create /Q tasks, update execution status, register blockers, and attach produced evidence artifacts.
            </p>
          </div>

          <div className="p-3 rounded-lg bg-surface-2 border border-border space-y-1">
            <span className="font-mono text-primary font-semibold block">cortex_governance_gate</span>
            <p className="text-text-muted text-[11px]">
              Submit candidate decisions, request high-impact approval, and record immutable audit logs.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
