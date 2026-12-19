import React, { useState, useEffect } from 'react';
import { useCortex } from '../context/CortexStore';
import {
  Sliders,
  ShieldCheck,
  Download,
  RefreshCw,
  Image,
  Moon,
  Sun,
  CheckCircle2,
  AlertTriangle,
  Database,
  Cloud,
  Layers,
  ArrowDownToLine,
  Activity,
  UploadCloud,
  Check,
  KeyRound,
  Lock,
} from 'lucide-react';
import {
  configuredSupabaseHost,
  testCloudConnection,
  updateCommanderPassword,
  setRememberedCommanderEmail,
} from '../lib/supabase';
import { toSwarmHive } from '../lib/swarmhiveMap';

export const SettingsControlWorkspace: React.FC = () => {
  const {
    session,
    trustedDevice,
    setTrustedDevice,
    currentUser,
    customLogoUrl,
    setCustomLogoUrl,
    isDarkMode,
    toggleDarkMode,
    agents,
    comms,
    tasks,
    goals,
    graphNodes,
    graphEdges,
    lastSyncTime,
    importRawNodesAndEdges,
  } = useCortex();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordStatus, setPasswordStatus] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);
  const [updatingPassword, setUpdatingPassword] = useState(false);

  const [logoInput, setLogoInput] = useState(customLogoUrl || '');
  const [saveNotice, setSaveNotice] = useState(false);

  // Connection Test state
  const [testingConnection, setTestingConnection] = useState(false);
  const [testResult, setTestResult] = useState<{
    success: boolean;
    latencyMs: number;
    count: number;
    error: Error | null;
  } | null>(null);

  // Old LocalStorage detection
  const [localLegacySummary, setLocalLegacySummary] = useState<{
    keys: string[];
    totalRecords: number;
    breakdown: Record<string, number>;
  } | null>(null);
  const [importingLegacy, setImportingLegacy] = useState(false);
  const [legacyImportNotice, setLegacyImportNotice] = useState<string | null>(null);

  // Scan localStorage for old data on mount
  useEffect(() => {
    try {
      const keys = Object.keys(localStorage).filter(
        (k) => k.startsWith('maat_cortex_os_v3_') || k.startsWith('maat_cortex_os_v2_') || k.startsWith('maat_cortex_os_v1_')
      );
      let totalRecords = 0;
      const breakdown: Record<string, number> = {};

      for (const k of keys) {
        const raw = localStorage.getItem(k);
        if (raw) {
          try {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) {
              breakdown[k] = parsed.length;
              totalRecords += parsed.length;
            } else if (parsed && typeof parsed === 'object') {
              let count = 0;
              Object.values(parsed).forEach((val) => {
                if (Array.isArray(val)) count += val.length;
              });
              if (count > 0) {
                breakdown[k] = count;
                totalRecords += count;
              }
            }
          } catch {
            // Ignore unparseable
          }
        }
      }

      if (totalRecords > 0) {
        setLocalLegacySummary({ keys, totalRecords, breakdown });
      } else {
        setLocalLegacySummary(null);
      }
    } catch {
      // LocalStorage access restricted or unavailable
    }
  }, []);

  const handleSaveLogo = (e: React.FormEvent) => {
    e.preventDefault();
    setCustomLogoUrl(logoInput.trim() || null);
    setSaveNotice(true);
    setTimeout(() => setSaveNotice(false), 2500);
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordStatus(null);
    if (newPassword.length < 8) {
      setPasswordStatus({ type: 'error', msg: 'Password must be at least 8 characters.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordStatus({ type: 'error', msg: 'Passwords do not match.' });
      return;
    }
    setUpdatingPassword(true);
    const { error } = await updateCommanderPassword(newPassword);
    setUpdatingPassword(false);
    if (error) {
      setPasswordStatus({ type: 'error', msg: error.message });
    } else {
      setNewPassword('');
      setConfirmPassword('');
      setPasswordStatus({
        type: 'success',
        msg: 'Commander password updated. You can use it anytime reauthentication is required.',
      });
    }
  };

  const handleTestConnection = async () => {
    setTestingConnection(true);
    setTestResult(null);
    try {
      const res = await testCloudConnection();
      setTestResult(res);
    } catch (err) {
      setTestResult({
        success: false,
        latencyMs: 0,
        count: 0,
        error: err instanceof Error ? err : new Error('Unexpected test error'),
      });
    } finally {
      setTestingConnection(false);
    }
  };

  const handleDownloadBackup = () => {
    const backupData = {
      exportedAt: new Date().toISOString(),
      supabaseHost: configuredSupabaseHost,
      ownerEmail: currentUser.email,
      nodeCount: graphNodes.length,
      edgeCount: graphEdges.length,
      nodes: graphNodes.map((gn) => ({
        id: gn.id,
        type: gn.type,
        title: gn.label,
        status: gn.status || 'active',
        data: gn.data || {},
      })),
      edges: graphEdges.map((ge) => ({
        src: ge.src,
        rel: ge.rel,
        dst: ge.dst,
        data: ge.data || {},
      })),
    };
    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `MAAT_CORTEX_GRAPH_BACKUP_${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleExportSwarmHive = () => {
    const nodesInput = [
      ...agents.map((a) => ({
        id: a.id,
        type: 'agent',
        title: a.name ?? '',
        status: a.status || 'unverified',
        data: a,
      })),
      ...comms.map((m) => ({
        id: m.id,
        type: 'comms',
        title: m.subject ?? '',
        status: m.deliveryStatus || 'delivered',
        data: m,
      })),
      ...tasks.map((t) => ({
        id: t.id,
        type: 'task',
        title: t.title ?? '',
        status: t.status || 'queued',
        data: t,
      })),
      ...goals.map((g) => ({
        id: g.id,
        type: 'goal',
        title: g.objective ?? '',
        status: g.status || 'active',
        data: g,
      })),
    ];
    const bundle = toSwarmHive(nodesInput);
    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `swarmhive_export_${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImportLegacyData = async () => {
    if (!localLegacySummary) return;
    const confirmed = confirm(
      `Import ${localLegacySummary.totalRecords} old local records into Supabase cloud graph? Your browser's local copy will NOT be deleted.`
    );
    if (!confirmed) return;

    setImportingLegacy(true);
    setLegacyImportNotice(null);

    const nodesToImport: { id: string; type: string; title: string; status: string; data: Record<string, any> }[] = [];
    const edgesToImport: { src: string; rel: string; dst: string; data?: Record<string, any> }[] = [];

    localLegacySummary.keys.forEach((key) => {
      try {
        const raw = localStorage.getItem(key);
        if (!raw) return;
        const parsed = JSON.parse(raw);

        const processItem = (item: any, fallbackType: string) => {
          if (!item || !item.id) return;
          const type = item.type || fallbackType;
          const title = item.title || item.name || item.objective || item.subject || item.id;
          const status = item.status || 'active';
          nodesToImport.push({
            id: item.id,
            type,
            title,
            status,
            data: item,
          });
        };

        if (Array.isArray(parsed)) {
          const inferType = key.includes('task')
            ? 'task'
            : key.includes('project')
            ? 'project'
            : key.includes('doc')
            ? 'document'
            : key.includes('comms')
            ? 'comms'
            : key.includes('goal')
            ? 'goal'
            : 'node';
          parsed.forEach((item) => processItem(item, inferType));
        } else if (parsed && typeof parsed === 'object') {
          Object.entries(parsed).forEach(([subKey, val]) => {
            if (Array.isArray(val)) {
              const inferType = subKey.replace(/s$/, '');
              val.forEach((item) => processItem(item, inferType));
            }
          });
        }
      } catch {
        // Skip malformed
      }
    });

    const res = await importRawNodesAndEdges(nodesToImport, edgesToImport);
    setImportingLegacy(false);
    if (res.error) {
      setLegacyImportNotice(`Import failed: ${res.error}`);
    } else {
      setLegacyImportNotice(`Successfully imported ${res.importedCount} nodes into Supabase.`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Workspace Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-border">
        <div>
          <div className="flex items-center gap-2 text-xs text-text-muted">
            <span>Administration & Sovereign Policy</span>
            <span aria-hidden="true">·</span>
            <span>Settings & Commander Controls</span>
            <span aria-hidden="true">·</span>
            <span className="text-primary font-mono">Cloud Operational State</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-text mt-1 flex items-center gap-2">
            <Sliders className="w-6 h-6 text-primary" />
            Settings & Operational Control
          </h1>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-primary bg-primary/10 border border-primary/30 px-3 py-1.5 rounded-lg">
          <ShieldCheck className="w-4 h-4 text-primary" />
          <span>Authenticated Commander: {currentUser.email}</span>
        </div>
      </div>

      {/* Audit System Notice */}
      <div className="p-3 rounded-lg bg-surface-2 border border-border flex items-center justify-between text-xs text-text-muted">
        <span className="font-mono text-text">Audit System Status:</span>
        <span className="text-primary font-mono font-medium">Tamper-evident audit trail: PLANNED.</span>
      </div>

      {/* Persistent Commander Session & Trusted Device Panel */}
      <div className="p-5 rounded-xl bg-surface border border-border space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-text flex items-center gap-2">
            <Lock className="w-4 h-4 text-primary" />
            Persistent Commander Session & Trusted Device
          </h2>
          <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-success/10 border border-success/30 text-success self-start sm:self-auto">
            Session Active · Auto-Refresh Enabled
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-3.5 rounded-lg bg-surface-2 border border-border space-y-2.5">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-semibold text-text block">Remember This Trusted Device</span>
                <span className="text-[11px] text-text-muted">
                  Maintains your authenticated session across refreshes and browser restarts.
                </span>
              </div>
              <input
                type="checkbox"
                checked={trustedDevice}
                onChange={(e) => {
                  const enabled = e.target.checked;
                  setTrustedDevice(enabled);
                  if (enabled && currentUser.email) {
                    setRememberedCommanderEmail(currentUser.email);
                  } else {
                    setRememberedCommanderEmail(null);
                  }
                }}
                aria-label="Remember this trusted device"
                className="h-4 w-4 rounded border-border bg-surface text-primary focus:ring-primary"
              />
            </div>

            <div className="pt-2 border-t border-border font-mono text-[11px] flex items-center justify-between text-text-muted">
              <span>ACCESS TOKEN REFRESH:</span>
              <span className="text-text">
                {session?.expires_at
                  ? new Date(session.expires_at * 1000).toLocaleString()
                  : 'Managed by Supabase Auth'}
              </span>
            </div>
          </div>

          <form onSubmit={handleUpdatePassword} className="p-3.5 rounded-lg bg-surface-2 border border-border space-y-2.5">
            <div className="flex items-center gap-1.5 font-semibold text-text">
              <KeyRound className="w-3.5 h-3.5 text-primary" />
              <span>Set / Update Commander Password (Optional)</span>
            </div>
            <p className="text-[11px] text-text-muted">
              Allows fast password sign-in without waiting for email codes if a session ever expires.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="New password (min 8 chars)"
                autoComplete="new-password"
                className="w-full bg-surface border border-border rounded-lg px-2.5 py-1.5 text-xs text-text focus:outline-none focus:border-primary"
              />
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm password"
                autoComplete="new-password"
                className="w-full bg-surface border border-border rounded-lg px-2.5 py-1.5 text-xs text-text focus:outline-none focus:border-primary"
              />
            </div>
            {passwordStatus && (
              <p
                className={`text-[11px] font-mono ${
                  passwordStatus.type === 'success' ? 'text-success' : 'text-danger'
                }`}
              >
                {passwordStatus.msg}
              </p>
            )}
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={updatingPassword || !newPassword}
                className="px-3 py-1.5 bg-primary hover:bg-primary/90 text-surface-bg font-semibold rounded-lg disabled:opacity-50"
              >
                {updatingPassword ? 'Saving...' : 'Save Password'}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Grid of Settings Modules */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Module 1: Supabase Cloud Host & Health Check */}
        <div className="p-5 rounded-xl bg-surface border border-border space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-text flex items-center gap-2">
              <Cloud className="w-4 h-4 text-primary" />
              Supabase Backend & Graph Health
            </h2>
          </div>

          <p className="text-xs text-text-muted leading-relaxed">
            MA’AT Cortex OS connects directly to your private Supabase instance using row-level security enforced by your authenticated session.
          </p>

          <div className="space-y-2 text-xs font-mono">
            <div className="flex items-center justify-between p-2.5 rounded-lg bg-surface-2 border border-border">
              <span className="text-text-muted">SUPABASE HOST:</span>
              <span className="text-primary font-bold">{configuredSupabaseHost}</span>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-lg bg-surface-2 border border-border">
              <span className="text-text-muted">OWNER USER:</span>
              <span className="text-text">{currentUser.email}</span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="p-2.5 rounded-lg bg-surface-2 border border-border flex items-center justify-between">
                <span className="text-text-muted">NODES:</span>
                <span className="text-text font-bold tabular-nums">{graphNodes.length}</span>
              </div>
              <div className="p-2.5 rounded-lg bg-surface-2 border border-border flex items-center justify-between">
                <span className="text-text-muted">EDGES:</span>
                <span className="text-text font-bold tabular-nums">{graphEdges.length}</span>
              </div>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-lg bg-surface-2 border border-border">
              <span className="text-text-muted">LAST CLOUD SYNC:</span>
              <span className="text-text font-sans text-[11px]">{lastSyncTime || 'Pending synchronization'}</span>
            </div>
          </div>

          <div className="pt-2">
            <button
              onClick={handleTestConnection}
              disabled={testingConnection}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-text bg-surface-2 hover:bg-surface border border-border rounded-lg transition-colors disabled:opacity-50"
            >
              {testingConnection ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-primary" />
                  <span>Testing round-trip latency to cortex_nodes...</span>
                </>
              ) : (
                <>
                  <Activity className="w-3.5 h-3.5 text-primary" />
                  <span>Test Connection</span>
                </>
              )}
            </button>

            {testResult && (
              <div
                className={`mt-2.5 p-3 rounded-lg text-xs font-mono ${
                  testResult.success
                    ? 'bg-success/10 border border-success/30 text-success'
                    : 'bg-danger/10 border border-danger/30 text-danger'
                }`}
              >
                {testResult.success ? (
                  <div className="flex items-center justify-between">
                    <span>Round-trip check: SUCCESS</span>
                    <span className="font-bold">{testResult.latencyMs} ms ({testResult.count} nodes in database)</span>
                  </div>
                ) : (
                  <div>
                    <span className="font-bold block">Connection check failed:</span>
                    <span className="text-[11px]">{testResult.error?.message || 'Unknown network error'}</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Module 2: System Appearance & Display */}
        <div className="p-5 rounded-xl bg-surface border border-border space-y-4">
          <h2 className="text-sm font-semibold text-text flex items-center gap-2">
            {isDarkMode ? <Moon className="w-4 h-4 text-primary" /> : <Sun className="w-4 h-4 text-primary" />}
            Interface Theme & Responsive Canvas
          </h2>

          <p className="text-xs text-text-muted leading-relaxed">
            The MA’AT Cortex OS visual system utilizes the CoreIQ Create brand palette engineered for high contrast and accessibility.
          </p>

          <div className="flex items-center justify-between p-3 rounded-lg bg-surface-2 border border-border text-xs">
            <div>
              <span className="font-semibold text-text block">Current Theme Mode</span>
              <span className="text-text-muted text-[11px]">
                {isDarkMode ? 'Dark Navy & Cyan (CoreIQ Create Command Grade)' : 'Clean Light High Contrast'}
              </span>
            </div>
            <button
              onClick={toggleDarkMode}
              className="px-3.5 py-1.5 bg-surface hover:bg-surface-2 text-text font-medium rounded-lg border border-border transition-colors min-h-[38px]"
            >
              Toggle to {isDarkMode ? 'Light' : 'Dark'}
            </button>
          </div>

          {/* Module 2B: Brand & Logo Customization */}
          <div className="pt-2 border-t border-border space-y-3">
            <h3 className="text-xs font-semibold text-text flex items-center gap-2">
              <Image className="w-3.5 h-3.5 text-primary" />
              Brand & Official Emblem Override
            </h3>
            <form onSubmit={handleSaveLogo} className="space-y-2 text-xs">
              <input
                type="text"
                value={logoInput}
                onChange={(e) => setLogoInput(e.target.value)}
                placeholder="Leave blank for official MA’AT emblem"
                className="w-full bg-surface-2 border border-border rounded-lg px-3 py-1.5 text-xs text-text focus:outline-none focus:border-primary"
              />
              <div className="flex items-center justify-between pt-1">
                {saveNotice ? (
                  <span className="text-xs text-success flex items-center gap-1 font-mono">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Logo updated
                  </span>
                ) : (
                  <span className="text-[10px] text-text-muted">
                    Applied to headers and navigation
                  </span>
                )}
                <div className="flex items-center gap-2">
                  {customLogoUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        setCustomLogoUrl(null);
                        setLogoInput('');
                      }}
                      className="px-2 py-1 text-xs text-text-muted hover:text-text"
                    >
                      Reset
                    </button>
                  )}
                  <button
                    type="submit"
                    className="px-3 py-1 bg-primary hover:bg-primary/90 text-surface-bg font-semibold rounded-lg"
                  >
                    Save Logo
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>

        {/* Module 3: Import Old Browser Data */}
        <div className="p-5 rounded-xl bg-surface border border-border space-y-4">
          <h2 className="text-sm font-semibold text-text flex items-center gap-2">
            <UploadCloud className="w-4 h-4 text-primary" />
            Import Browser Local Storage Data
          </h2>

          <p className="text-xs text-text-muted leading-relaxed">
            If you previously used MA’AT Cortex OS prototype with browser-only storage (v1, v2, v3), you can migrate those records to your Supabase graph. The local copy in this browser will remain untouched.
          </p>

          {localLegacySummary ? (
            <div className="p-3.5 rounded-lg bg-surface-2 border border-border space-y-2.5 text-xs">
              <div className="flex items-center justify-between font-mono">
                <span className="text-text-muted">DETECTED LOCAL RECORDS:</span>
                <span className="text-primary font-bold">{localLegacySummary.totalRecords}</span>
              </div>
              <div className="text-[11px] text-text-muted space-y-1">
                {Object.entries(localLegacySummary.breakdown).map(([k, cnt]) => (
                  <div key={k} className="flex justify-between font-mono text-[10px]">
                    <span className="truncate max-w-[200px]">{k}:</span>
                    <span>{cnt} items</span>
                  </div>
                ))}
              </div>
              <button
                onClick={handleImportLegacyData}
                disabled={importingLegacy}
                className="w-full mt-2 flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-surface-bg bg-primary hover:bg-primary/90 rounded-lg transition-colors disabled:opacity-50"
              >
                {importingLegacy ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Importing into Supabase...</span>
                  </>
                ) : (
                  <>
                    <UploadCloud className="w-3.5 h-3.5" />
                    <span>Import {localLegacySummary.totalRecords} Records to Cloud</span>
                  </>
                )}
              </button>
            </div>
          ) : (
            <div className="p-4 rounded-lg bg-surface-2 border border-border text-center text-xs text-text-muted">
              No old prototype records detected in this browser's localStorage.
            </div>
          )}

          {legacyImportNotice && (
            <div className="p-3 rounded-lg bg-primary/10 border border-primary/30 text-primary text-xs font-mono">
              {legacyImportNotice}
            </div>
          )}
        </div>

        {/* Module 4: Graph Backups & SwarmHive Export */}
        <div className="p-5 rounded-xl bg-surface border border-border space-y-4">
          <h2 className="text-sm font-semibold text-text flex items-center gap-2">
            <Download className="w-4 h-4 text-primary" />
            Graph Backups & SwarmHive Interoperability
          </h2>

          <p className="text-xs text-text-muted leading-relaxed">
            Download your organizational graph data. Backups contain all nodes, edges, and metadata for offline archive. SwarmHive exports provide standard agent and task interchange bundles.
          </p>

          <div className="space-y-2.5">
            <button
              onClick={handleDownloadBackup}
              className="w-full flex items-center justify-between p-3 rounded-lg bg-surface-2 hover:bg-surface border border-border text-left transition-colors group"
            >
              <div>
                <span className="text-xs font-semibold text-text group-hover:text-primary block">
                  Download Full Backup (.JSON)
                </span>
                <span className="text-[11px] text-text-muted">
                  Exports all {graphNodes.length} nodes and {graphEdges.length} edges in Cortex OS graph format.
                </span>
              </div>
              <Download className="w-4 h-4 text-text-muted group-hover:text-primary shrink-0 ml-2" />
            </button>

            <button
              onClick={handleExportSwarmHive}
              className="w-full flex items-center justify-between p-3 rounded-lg bg-surface-2 hover:bg-surface border border-border text-left transition-colors group"
            >
              <div>
                <span className="text-xs font-semibold text-text group-hover:text-primary block">
                  Export as SwarmHive JSON
                </span>
                <span className="text-[11px] text-text-muted">
                  Client-side transformation conforming to SwarmHive schemas. Download only, zero external calls.
                </span>
              </div>
              <ArrowDownToLine className="w-4 h-4 text-text-muted group-hover:text-primary shrink-0 ml-2" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
