import React, { useState, useMemo } from 'react';
import { useCortex } from '../context/CortexStore';
import {
  BarChart3,
  Download,
  Calendar,
  FileCheck2,
  AlertTriangle,
  BrainCircuit,
  Bot,
  Scale,
  ShieldCheck,
} from 'lucide-react';

export const ReportsInsightsWorkspace: React.FC = () => {
  const {
    tasks,
    goals,
    documents,
    decisions,
    agents,
    auditEvents,
    projects,
  } = useCortex();

  const [timePeriod, setTimePeriod] = useState<'24h' | '7d' | 'all'>('all');

  // Grounded Real Metrics
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.status === 'completed').length;
  const blockedTasks = tasks.filter((t) => t.status === 'blocked').length;
  const inProgressTasks = tasks.filter((t) => t.status === 'in_progress').length;

  const totalGoals = goals.length;
  const verifiedGoals = goals.filter((g) => g.verificationStatus === 'verified').length;
  const pendingGoals = goals.filter((g) => g.verificationStatus === 'pending').length;

  // Blockers by category
  const blockersByCategory = useMemo(() => {
    const counts: Record<string, number> = {};
    tasks.forEach((t) => {
      if (t.blockerCategory) {
        counts[t.blockerCategory] = (counts[t.blockerCategory] || 0) + 1;
      }
    });
    return counts;
  }, [tasks]);

  // Documents by category
  const docsByCategory = useMemo(() => {
    const counts: Record<string, number> = {};
    documents.forEach((d) => {
      counts[d.category] = (counts[d.category] || 0) + 1;
    });
    return counts;
  }, [documents]);

  const handleExportReport = () => {
    const reportText = `# MA’AT CORTEX OS — EXECUTIVE AUDIT REPORT
Generated: ${new Date().toISOString()}
Data Source: Authoritative Cortex Local Relational Store
Scope: All Time Operational Records

## 1. Task Queue (/Q) Execution Metrics
- Total Work Items: ${totalTasks}
- Completed: ${completedTasks} (${totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0}%)
- In Progress: ${inProgressTasks}
- Blocked: ${blockedTasks}

## 2. Goals & Atlas Verification Status
- Sustained Mandates: ${totalGoals}
- Atlas Verified Outcomes: ${verifiedGoals}
- Pending Independent Audit: ${pendingGoals}

## 3. Institutional Brain Growth
- Authoritative Documents: ${documents.length}
${Object.entries(docsByCategory).map(([cat, count]) => `  - ${cat}: ${count}`).join('\n')}

## 4. Governance & Decisions
- Recorded Decisions: ${decisions.length}
- Audit Events Logged: ${auditEvents.length}

[Sealed by Desmond Commander Authority Layer]
`;

    const blob = new Blob([reportText], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `MAAT_CORTEX_REPORT_${new Date().toISOString().split('T')[0]}.md`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Workspace Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span>Intelligence & Audit</span>
            <span aria-hidden="true">·</span>
            <span>Reports & Operational Insights</span>
            <span aria-hidden="true">·</span>
            <span className="text-amber-400 font-mono">Grounded Real Records Only</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-100 mt-1 flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-amber-400" />
            Executive Reports & Intelligence Insights
          </h1>
        </div>

        <button
          onClick={handleExportReport}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-900 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors min-h-[38px]"
        >
          <Download className="w-4 h-4" />
          <span>Export Markdown Report</span>
        </button>
      </div>

      {/* Real Metric Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800/80">
          <span className="text-xs text-slate-400 block mb-1">Queue Completion</span>
          <div className="text-2xl font-bold font-mono tabular-nums text-slate-100">
            {completedTasks} <span className="text-xs text-slate-400 font-sans font-normal">/ {totalTasks} tasks</span>
          </div>
          <div className="w-full h-1.5 bg-slate-800 rounded-full mt-2 overflow-hidden">
            <div
              className="h-full bg-emerald-400 rounded-full"
              style={{ width: `${totalTasks ? (completedTasks / totalTasks) * 100 : 0}%` }}
            />
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800/80">
          <span className="text-xs text-slate-400 block mb-1">Atlas Verification Rate</span>
          <div className="text-2xl font-bold font-mono tabular-nums text-slate-100">
            {verifiedGoals} <span className="text-xs text-slate-400 font-sans font-normal">/ {totalGoals} goals</span>
          </div>
          <div className="w-full h-1.5 bg-slate-800 rounded-full mt-2 overflow-hidden">
            <div
              className="h-full bg-amber-400 rounded-full"
              style={{ width: `${totalGoals ? (verifiedGoals / totalGoals) * 100 : 0}%` }}
            />
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800/80">
          <span className="text-xs text-slate-400 block mb-1">Cortex Brain Documents</span>
          <div className="text-2xl font-bold font-mono tabular-nums text-slate-100">
            {documents.length}
          </div>
          <span className="text-[11px] text-cyan-400 font-mono mt-1 block">Authoritative SOTs & Protocols</span>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800/80">
          <span className="text-xs text-slate-400 block mb-1">Active Blocker Invariants</span>
          <div className="text-2xl font-bold font-mono tabular-nums text-rose-400">
            {blockedTasks}
          </div>
          <span className="text-[11px] text-slate-400 mt-1 block">Requiring resource resolution</span>
        </div>
      </div>

      {/* Two Column Breakout: Blockers Analysis & Knowledge Vault Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Blockers Analysis */}
        <div className="p-5 rounded-xl bg-slate-900/80 border border-slate-800/80 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-400" />
              Operational Blockers Breakdown
            </h2>
            <span className="text-xs font-mono text-slate-400">{blockedTasks} total</span>
          </div>

          {Object.keys(blockersByCategory).length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500 rounded-lg bg-slate-950">
              No active blockers recorded across task queue.
            </div>
          ) : (
            <div className="space-y-2">
              {Object.entries(blockersByCategory).map(([cat, count]) => (
                <div
                  key={cat}
                  className="p-3 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between text-xs"
                >
                  <span className="font-mono uppercase text-slate-200">{cat} Blocker</span>
                  <span className="font-mono text-amber-400 font-semibold">{count} item(s)</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Institutional Brain Growth */}
        <div className="p-5 rounded-xl bg-slate-900/80 border border-slate-800/80 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
              <BrainCircuit className="w-4 h-4 text-amber-400" />
              Brain Vault Category Distribution
            </h2>
            <span className="text-xs font-mono text-slate-400">{documents.length} records</span>
          </div>

          <div className="space-y-2">
            {Object.entries(docsByCategory).map(([cat, count]) => (
              <div
                key={cat}
                className="p-3 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between text-xs"
              >
                <span className="font-semibold text-slate-200">{cat}</span>
                <span className="font-mono text-amber-400 font-medium">{count} document(s)</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
