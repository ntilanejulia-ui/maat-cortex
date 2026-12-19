import React, { useState, useMemo } from 'react';
import { useCortex } from '../context/CortexStore';
import { Agent, AgentPermission } from '../types';
import {
  Bot,
  Plus,
  Search,
  CheckCircle2,
  X,
  Archive,
  ArrowUpRight,
  UserCheck,
} from 'lucide-react';

export const AgentDirectoryWorkspace: React.FC = () => {
  const {
    agents,
    scopes,
    addAgent,
    archiveAgent,
    setAgentPresence,
  } = useCortex();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null);
  const [isRegistering, setIsRegistering] = useState(false);

  // Form State
  const [name, setName] = useState('');
  const [handle, setHandle] = useState('');
  const [role, setRole] = useState('');
  const [mission, setMission] = useState('');
  const [provider, setProvider] = useState<Agent['provider']>('Anthropic');
  const [modelRuntime, setModelRuntime] = useState('Claude 3.7 Sonnet / Direct MCP');
  const [capabilitiesInput, setCapabilitiesInput] = useState('');
  const selectedScopes = scopes[0]?.id ? [scopes[0].id] : [];
  const [selectedPermissions, setSelectedPermissions] = useState<AgentPermission[]>([
    'observe',
    'retrieve',
    'propose',
  ]);
  const [connectedMCPsInput, setConnectedMCPsInput] = useState('');
  const [operatingInstructions, setOperatingInstructions] = useState('');

  const allPermissions: { id: AgentPermission; label: string; desc: string }[] = [
    { id: 'observe', label: 'Observe', desc: 'Read event streams & public states' },
    { id: 'retrieve', label: 'Retrieve', desc: 'Query brain documents & records' },
    { id: 'propose', label: 'Propose', desc: 'Author drafts and candidate plans' },
    { id: 'create', label: 'Create', desc: 'Create tasks and non-critical records' },
    { id: 'update', label: 'Update', desc: 'Modify assigned work items' },
    { id: 'execute', label: 'Execute', desc: 'Dispatch tools & autonomous workflows' },
    { id: 'administer', label: 'Administer', desc: 'Scope grants & governance (Desmond only)' },
  ];

  const filteredAgents = useMemo(() => {
    return agents.filter((ag) => {
      const matchesStatus =
        statusFilter === 'all' ||
        ag.status === statusFilter;
      const q = searchQuery.toLowerCase();
      const matchesQuery =
        searchQuery === '' ||
        ag.name.toLowerCase().includes(q) ||
        ag.handle.toLowerCase().includes(q) ||
        ag.role.toLowerCase().includes(q) ||
        ag.capabilities.some((c) => c.toLowerCase().includes(q));
      return matchesStatus && matchesQuery;
    });
  }, [agents, statusFilter, searchQuery]);

  const selectedAgent = useMemo(() => {
    return agents.find((a) => a.id === selectedAgentId) || null;
  }, [agents, selectedAgentId]);

  const handleRegisterAgent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !role.trim()) return;

    const capabilities = capabilitiesInput
      .split(',')
      .map((c) => c.trim())
      .filter(Boolean);
    const connectedMCPs = connectedMCPsInput
      .split(',')
      .map((m) => m.trim())
      .filter(Boolean);

    await addAgent({
      name,
      handle: handle.trim(),
      role,
      mission,
      provider,
      modelRuntime,
      status: 'unverified',
      capabilities,
      assignedScopes: selectedScopes.filter(Boolean),
      permissions: selectedPermissions,
      connectedMCPs,
      operatingInstructions,
      handoversCount: 0,
      health: 'offline',
    });

    setIsRegistering(false);
    setName('');
    setHandle('');
    setRole('');
    setMission('');
    setCapabilitiesInput('');
    setConnectedMCPsInput('');
  };

  const togglePermission = (perm: AgentPermission) => {
    if (selectedPermissions.includes(perm)) {
      setSelectedPermissions(selectedPermissions.filter((p) => p !== perm));
    } else {
      setSelectedPermissions([...selectedPermissions, perm]);
    }
  };

  return (
    <div className="space-y-6">
      {/* Workspace Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-border">
        <div>
          <div className="flex items-center gap-2 text-xs text-text-muted">
            <span>Organizational Registry</span>
            <span aria-hidden="true">·</span>
            <span>Agent Directory & Sub-Nodes</span>
            <span aria-hidden="true">·</span>
            <span className="text-primary font-mono">Scoped Permissions Matrix</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-text mt-1 flex items-center gap-2">
            <Bot className="w-6 h-6 text-primary" />
            Agent Directory & Node Registry
          </h1>
        </div>

        <button
          onClick={() => setIsRegistering(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-surface-bg bg-primary hover:bg-primary/90 rounded-lg transition-colors min-h-[38px]"
        >
          <Plus className="w-4 h-4" />
          <span>Register New Node</span>
        </button>
      </div>

      {/* Filter and Search Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto text-xs">
          {['all', 'unverified', 'online', 'working', 'idle', 'offline'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg whitespace-nowrap capitalize transition-colors ${
                statusFilter === st
                  ? 'bg-primary/15 text-primary font-medium border border-primary/30'
                  : 'text-text-muted hover:text-text hover:bg-surface-2 border border-transparent'
              }`}
            >
              {st === 'all' ? `All Nodes (${agents.length})` : st}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search agents, handles, capabilities..."
            className="w-full bg-surface-2 border border-border rounded-lg pl-9 pr-3 py-1.5 text-xs text-text placeholder-text-muted/60 focus:outline-none focus:border-primary"
          />
        </div>
      </div>

      {/* Agents Roster Cards Grid / Empty State */}
      {agents.length === 0 ? (
        <div className="p-8 rounded-xl bg-surface border border-border text-center space-y-3">
          <p className="text-sm text-text-muted">
            No registered agents or nodes in the directory.
          </p>
          <button
            onClick={() => setIsRegistering(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-surface-bg bg-primary hover:bg-primary/90 rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Register New Node</span>
          </button>
        </div>
      ) : filteredAgents.length === 0 ? (
        <div className="p-8 rounded-xl bg-surface border border-border text-center text-sm text-text-muted">
          No agent nodes match your current search or filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredAgents.map((ag) => {
            const isOnline = ag.status === 'online' || ag.status === 'working';
            const statusLabel = ag.status === 'unconfirmed'
              ? 'UNCONFIRMED'
              : ag.status.toUpperCase();

            const statusBadge = ag.status === 'unconfirmed'
              ? 'text-danger bg-danger/10 border-danger/30'
              : ag.status === 'unverified'
              ? 'text-text-muted bg-surface-2 border-border'
              : isOnline
              ? 'text-success bg-success/10 border-success/30'
              : 'text-primary bg-primary/10 border-primary/30';

            return (
              <div
                key={ag.id}
                className="p-4 rounded-xl bg-surface border border-border hover:border-brand-blue/50 transition-all flex flex-col justify-between space-y-3"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <h3 className="text-sm font-bold text-text">
                        {ag.name}
                      </h3>
                      <span className="text-[11px] font-mono text-primary/90">
                        {ag.handle}
                      </span>
                    </div>

                    <div className="flex flex-col items-end gap-1">
                      <span className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded border ${statusBadge}`}>
                        {statusLabel}
                      </span>
                      <span className="text-[9px] text-text-muted font-mono">
                        {ag.presenceSetAt
                          ? `manually set ${new Date(ag.presenceSetAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
                          : 'default: unverified'}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-text font-medium leading-snug">
                    {ag.role}
                  </p>

                  <p className="text-xs text-text-muted mt-1 line-clamp-2">
                    {ag.mission}
                  </p>

                  {/* Capabilities */}
                  <div className="mt-3 flex items-center gap-1.5 flex-wrap">
                    {ag.capabilities.length === 0 ? (
                      <span className="text-[10px] px-2 py-0.5 rounded bg-surface-2 text-text-muted border border-border italic font-mono">
                        No capabilities assumed
                      </span>
                    ) : (
                      ag.capabilities.map((cap) => (
                        <span
                          key={cap}
                          className="text-[10px] px-2 py-0.5 rounded bg-surface-2 text-text border border-border"
                        >
                          {cap}
                        </span>
                      ))
                    )}
                  </div>
                </div>

                {/* Footer: Presence Quick Setter + Inspect Trigger */}
                <div className="pt-3 border-t border-border flex items-center justify-between text-[11px] text-text-muted">
                  <div className="flex items-center gap-1.5">
                    <UserCheck className="w-3.5 h-3.5 text-text-muted" />
                    <select
                      value={ag.status}
                      onChange={(e) => setAgentPresence(ag.id, e.target.value as Agent['status'])}
                      className="bg-surface-2 border border-border rounded px-1.5 py-0.5 text-[10px] font-mono text-text focus:outline-none focus:border-primary"
                      title="Manually set presence status"
                    >
                      <option value="unverified">unverified</option>
                      <option value="online">online</option>
                      <option value="working">working</option>
                      <option value="idle">idle</option>
                      <option value="offline">offline</option>
                    </select>
                  </div>

                  <button
                    onClick={() => setSelectedAgentId(ag.id)}
                    className="text-xs text-primary hover:text-primary/80 font-medium flex items-center gap-1"
                  >
                    <span>Inspect</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Registration Modal */}
      {isRegistering && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-xl bg-surface border border-border rounded-xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between px-5 py-3 border-b border-border">
              <div className="flex items-center gap-2">
                <Bot className="w-5 h-5 text-primary" />
                <h2 className="text-sm font-semibold text-text">
                  Register New Agent Node
                </h2>
              </div>
              <button
                onClick={() => setIsRegistering(false)}
                className="text-text-muted hover:text-text"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleRegisterAgent} className="p-5 space-y-4 overflow-y-auto text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono text-text-muted mb-1">
                    AGENT NAME
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Sentinel Prime"
                    className="w-full bg-surface-2 border border-border rounded-lg px-3 py-1.5 text-xs text-text focus:outline-none focus:border-primary"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-text-muted mb-1">
                    HANDLE
                  </label>
                  <input
                    type="text"
                    required
                    value={handle}
                    onChange={(e) => setHandle(e.target.value)}
                    placeholder="@sentinel.prime"
                    className="w-full bg-surface-2 border border-border rounded-lg px-3 py-1.5 text-xs text-text focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono text-text-muted mb-1">
                  ROLE & TITLE
                </label>
                <input
                  type="text"
                  required
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="e.g. Infrastructure Security & Vulnerability Auditor"
                  className="w-full bg-surface-2 border border-border rounded-lg px-3 py-1.5 text-xs text-text focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono text-text-muted mb-1">
                  MISSION STATEMENT
                </label>
                <textarea
                  rows={2}
                  value={mission}
                  onChange={(e) => setMission(e.target.value)}
                  placeholder="Continuous inspection of database rules and MCP security invariants..."
                  className="w-full bg-surface-2 border border-border rounded-lg p-2.5 text-xs text-text focus:outline-none focus:border-primary"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono text-text-muted mb-1">
                    PROVIDER / PLATFORM
                  </label>
                  <select
                    value={provider}
                    onChange={(e) => setProvider(e.target.value as Agent['provider'])}
                    className="w-full bg-surface-2 border border-border rounded-lg px-2.5 py-1.5 text-xs text-text focus:outline-none focus:border-primary"
                  >
                    <option value="Anthropic">Anthropic (Claude)</option>
                    <option value="OpenAI">OpenAI (GPT-4o/o3)</option>
                    <option value="Google">Google (Gemini 2.5/Flash)</option>
                    <option value="Local/Ollama">Local / Ollama (Self-Hosted)</option>
                    <option value="Custom">Custom Agent Runtime (NAM)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-text-muted mb-1">
                    MODEL RUNTIME
                  </label>
                  <input
                    type="text"
                    value={modelRuntime}
                    onChange={(e) => setModelRuntime(e.target.value)}
                    placeholder="Claude 3.7 Sonnet / Direct MCP"
                    className="w-full bg-surface-2 border border-border rounded-lg px-3 py-1.5 text-xs text-text focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono text-text-muted mb-1">
                    CAPABILITIES (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={capabilitiesInput}
                    onChange={(e) => setCapabilitiesInput(e.target.value)}
                    placeholder="e.g. research, synthesis"
                    className="w-full bg-surface-2 border border-border rounded-lg px-3 py-1.5 text-xs text-text focus:outline-none focus:border-primary"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-text-muted mb-1">
                    CONNECTED MCPS (optional, comma-separated)
                  </label>
                  <input
                    type="text"
                    value={connectedMCPsInput}
                    onChange={(e) => setConnectedMCPsInput(e.target.value)}
                    placeholder="Leave blank if none"
                    className="w-full bg-surface-2 border border-border rounded-lg px-3 py-1.5 text-xs text-text focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              {/* Permission Tiers Selection */}
              <div>
                <label className="block text-[11px] font-mono text-text-muted mb-2">
                  7 PERMISSION LEVELS (PROPOSED, not approved by Desmond)
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {allPermissions.map((p) => {
                    const isChecked = selectedPermissions.includes(p.id);
                    return (
                      <div
                        key={p.id}
                        onClick={() => togglePermission(p.id)}
                        className={`p-2 rounded-lg border cursor-pointer transition-colors ${
                          isChecked
                            ? 'bg-primary/10 border-primary/40 text-text'
                            : 'bg-surface-2 border-border text-text-muted hover:border-brand-blue/40'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-xs">{p.label}</span>
                          {isChecked && <CheckCircle2 className="w-3.5 h-3.5 text-primary" />}
                        </div>
                        <p className="text-[10px] text-text-muted mt-0.5">{p.desc}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono text-text-muted mb-1">
                  OPERATING INSTRUCTIONS (Prompt System Directive)
                </label>
                <textarea
                  rows={3}
                  value={operatingInstructions}
                  onChange={(e) => setOperatingInstructions(e.target.value)}
                  placeholder="Operate strictly within assigned scope. Record handovers into Cortex Brain."
                  className="w-full bg-surface-2 border border-border rounded-lg p-2.5 text-xs text-text focus:outline-none focus:border-primary"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-border">
                <button
                  type="button"
                  onClick={() => setIsRegistering(false)}
                  className="px-3 py-1.5 text-text-muted hover:text-text hover:bg-surface-2 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-primary hover:bg-primary/90 text-surface-bg font-semibold rounded-lg"
                >
                  Register Node
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Inspect Detail Modal */}
      {selectedAgent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-surface border border-border rounded-xl shadow-2xl p-6 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-start justify-between pb-3 border-b border-border">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-bold text-text">{selectedAgent.name}</h2>
                  <span className="text-xs font-mono text-primary">{selectedAgent.handle}</span>
                </div>
                <p className="text-xs text-text-muted mt-0.5">{selectedAgent.role}</p>
              </div>
              <button
                onClick={() => setSelectedAgentId(null)}
                className="text-text-muted hover:text-text"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <span className="text-[11px] font-mono text-text-muted block mb-0.5">MANUALLY SET PRESENCE</span>
                <div className="flex items-center gap-2 mt-1">
                  {(['unverified', 'online', 'working', 'idle', 'offline'] as const).map((st) => (
                    <button
                      key={st}
                      onClick={() => setAgentPresence(selectedAgent.id, st)}
                      className={`px-2.5 py-1 rounded text-xs font-mono capitalize transition-colors ${
                        selectedAgent.status === st
                          ? 'bg-primary text-surface-bg font-semibold'
                          : 'bg-surface-2 text-text-muted hover:text-text border border-border'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="text-[11px] font-mono text-text-muted block mb-0.5">MISSION</span>
                <p className="text-text">{selectedAgent.mission}</p>
              </div>

              <div>
                <span className="text-[11px] font-mono text-text-muted block mb-1">
                  PERMISSIONS (7 Levels PROPOSED, not approved by Desmond)
                </span>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {selectedAgent.permissions.length === 0 ? (
                    <span className="text-text-muted italic text-[11px]">No permissions assigned</span>
                  ) : (
                    selectedAgent.permissions.map((p) => (
                      <span
                        key={p}
                        className="px-2 py-0.5 rounded bg-primary/10 text-primary border border-primary/30 text-[10px] font-mono uppercase"
                      >
                        {p}
                      </span>
                    ))
                  )}
                </div>
              </div>

              <div>
                <span className="text-[11px] font-mono text-text-muted block mb-1">CONNECTED TOOLS / MCPS</span>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {selectedAgent.connectedMCPs.length === 0 ? (
                    <span className="text-text-muted italic text-[11px]">None connected</span>
                  ) : (
                    selectedAgent.connectedMCPs.map((mcp) => (
                      <span
                        key={mcp}
                        className="px-2 py-0.5 rounded bg-surface-2 text-text border border-border text-[10px] font-mono"
                      >
                        {mcp}
                      </span>
                    ))
                  )}
                </div>
              </div>

              <div>
                <span className="text-[11px] font-mono text-text-muted block mb-0.5">RUNTIME</span>
                <p className="text-text font-mono text-[11px]">{selectedAgent.modelRuntime}</p>
              </div>

              <div>
                <span className="text-[11px] font-mono text-text-muted block mb-0.5">OPERATING INSTRUCTIONS</span>
                <div className="p-3 rounded-lg bg-surface-2 border border-border text-text font-mono text-[11px] leading-relaxed whitespace-pre-wrap">
                  {selectedAgent.operatingInstructions}
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-border flex items-center justify-between text-xs">
              <button
                onClick={() => {
                  archiveAgent(selectedAgent.id);
                  setSelectedAgentId(null);
                }}
                className="text-danger hover:text-danger/80 flex items-center gap-1"
              >
                <Archive className="w-3.5 h-3.5" />
                <span>Archive Node</span>
              </button>
              <button
                onClick={() => setSelectedAgentId(null)}
                className="px-3 py-1.5 bg-surface-2 text-text rounded-lg hover:bg-surface-2/80"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
