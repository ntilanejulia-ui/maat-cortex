import React, { useState } from 'react';
import { useCortex } from '../context/CortexStore';
import {
  Sliders,
  ShieldCheck,
  Download,
  Trash2,
  RefreshCw,
  Image,
  Lock,
  Moon,
  Sun,
  CheckCircle2,
  AlertTriangle,
  Database,
  Layers,
} from 'lucide-react';

export const SettingsControlWorkspace: React.FC = () => {
  const {
    currentUser,
    customLogoUrl,
    setCustomLogoUrl,
    isDarkMode,
    toggleDarkMode,
    isDemoDataLoaded,
    loadDemoData,
    clearToEmptyState,
    exportDatabaseJson,
  } = useCortex();

  const [logoInput, setLogoInput] = useState(customLogoUrl || '');
  const [saveNotice, setSaveNotice] = useState(false);

  const handleSaveLogo = (e: React.FormEvent) => {
    e.preventDefault();
    setCustomLogoUrl(logoInput.trim() || null);
    setSaveNotice(true);
    setTimeout(() => setSaveNotice(false), 2500);
  };

  const handleExportBackup = () => {
    const dataStr = exportDatabaseJson();
    const blob = new Blob([dataStr], { type: 'application/json;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `MAAT_CORTEX_BACKUP_${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
    link.click();
    URL.revokeObjectURL(url);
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
            <span className="text-primary font-mono">Owner Tier 4 Sole Authority</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-text mt-1 flex items-center gap-2">
            <Sliders className="w-6 h-6 text-primary" />
            Settings & Organizational Control
          </h1>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-primary bg-primary/10 border border-primary/30 px-3 py-1.5 rounded-lg">
          <ShieldCheck className="w-4 h-4 text-primary" />
          <span>Authenticated Commander: Desmond</span>
        </div>
      </div>

      {/* Audit System Notice */}
      <div className="p-3 rounded-lg bg-surface-2 border border-border flex items-center justify-between text-xs text-text-muted">
        <span className="font-mono text-text">Audit System Status:</span>
        <span className="text-primary font-mono font-medium">Tamper-evident audit trail: PLANNED.</span>
      </div>

      {/* Grid of Settings Modules */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Module 1: Brand & Logo Customization */}
        <div className="p-5 rounded-xl bg-surface border border-border space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-text flex items-center gap-2">
              <Image className="w-4 h-4 text-primary" />
              Brand & Official Emblem Settings
            </h2>
          </div>

          <p className="text-xs text-text-muted leading-relaxed">
            By default, the official MA’AT geometric feather and gold crystal insignia is active. You may configure a custom image URL or asset reference here.
          </p>

          <form onSubmit={handleSaveLogo} className="space-y-3 text-xs">
            <div>
              <label className="block text-[11px] font-mono text-text-muted mb-1">
                CUSTOM LOGO IMAGE URL
              </label>
              <input
                type="text"
                value={logoInput}
                onChange={(e) => setLogoInput(e.target.value)}
                placeholder="Leave blank for official MA’AT emblem"
                className="w-full bg-surface-2 border border-border rounded-lg px-3 py-1.5 text-xs text-text focus:outline-none focus:border-primary"
              />
            </div>

            <div className="flex items-center justify-between pt-1">
              {saveNotice ? (
                <span className="text-xs text-success flex items-center gap-1 font-mono">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Logo updated
                </span>
              ) : (
                <span className="text-[10px] text-text-muted/80">
                  Reflected across all app shells & headers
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
                    className="px-2.5 py-1 text-xs text-text-muted hover:text-text"
                  >
                    Reset to Default
                  </button>
                )}
                <button
                  type="submit"
                  className="px-3.5 py-1.5 bg-primary hover:bg-primary/90 text-primary-fg font-medium rounded-lg"
                >
                  Save Brand
                </button>
              </div>
            </div>
          </form>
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
              className="px-3 py-1.5 bg-surface hover:bg-surface-2 text-text rounded-lg border border-border transition-colors"
            >
              Toggle to {isDarkMode ? 'Light' : 'Dark'}
            </button>
          </div>
        </div>

        {/* Module 3: Content Rules & Workspace Reset (Sovereign Data Deck) */}
        <div className="p-5 rounded-xl bg-surface border border-border space-y-4">
          <h2 className="text-sm font-semibold text-text flex items-center gap-2">
            <RefreshCw className="w-4 h-4 text-primary" />
            Data State & Sample Content Controls
          </h2>

          <p className="text-xs text-text-muted leading-relaxed">
            The app defaults to an empty slate with only unverified agents. You can load illustrative demo data for exploration, or wipe all records back to the pristine empty state.
          </p>

          {isDemoDataLoaded && (
            <div className="p-2.5 rounded-lg bg-primary/10 border border-primary/25 text-primary text-xs font-mono flex items-center gap-2">
              <Layers className="w-4 h-4 shrink-0" />
              <span>DEMO DATA LOADED: all records are samples.</span>
            </div>
          )}

          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between p-3 rounded-lg bg-surface-2 border border-border">
              <div>
                <span className="font-semibold text-text block">Load Demo Data</span>
                <span className="text-text-muted text-[11px]">
                  Loads sample projects, tasks, goals, and brain documents for testing.
                </span>
              </div>
              <button
                onClick={loadDemoData}
                className="px-3 py-1.5 bg-primary/15 hover:bg-primary/25 text-primary border border-primary/30 rounded-lg transition-colors whitespace-nowrap"
              >
                Load demo data
              </button>
            </div>

            <div className="flex items-center justify-between p-3 rounded-lg bg-surface-2 border border-border">
              <div>
                <span className="font-semibold text-text block">Clear to Empty Slate</span>
                <span className="text-text-muted text-[11px]">
                  Resets to empty collections and leaves unverified agents with zero assumptions.
                </span>
              </div>
              <button
                onClick={() => {
                  if (confirm('Clear all data and return to the empty default slate?')) {
                    clearToEmptyState();
                  }
                }}
                className="px-3 py-1.5 bg-danger/10 hover:bg-danger/20 text-danger border border-danger/30 rounded-lg transition-colors whitespace-nowrap"
              >
                Clear to Empty Slate
              </button>
            </div>
          </div>
        </div>

        {/* Module 4: Database Export & Persistence Strategy */}
        <div className="p-5 rounded-xl bg-surface border border-border space-y-4">
          <h2 className="text-sm font-semibold text-text flex items-center gap-2">
            <Download className="w-4 h-4 text-primary" />
            Persistence & Full JSON Database Export
          </h2>

          <p className="text-xs text-text-muted leading-relaxed">
            Download the complete normalized relational database snapshot in JSON format. This local backup can be imported directly into PostgreSQL / Supabase when persistent remote hosting is provisioned.
          </p>

          <button
            onClick={handleExportBackup}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium text-primary-fg bg-primary hover:bg-primary/90 rounded-lg transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Export Complete Relational State (.JSON)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
