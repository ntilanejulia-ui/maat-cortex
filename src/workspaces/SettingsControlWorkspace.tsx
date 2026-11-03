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
} from 'lucide-react';

export const SettingsControlWorkspace: React.FC = () => {
  const {
    currentUser,
    customLogoUrl,
    setCustomLogoUrl,
    isDarkMode,
    toggleDarkMode,
    resetToSampleData,
    clearToEmptyState,
    exportDatabaseJson,
  } = useCortex();

  const [logoInput, setLogoInput] = useState(customLogoUrl || '');
  const [saveNotice, setSaveNotice] = useState(false);
  const [resetConfirm, setResetConfirm] = useState(false);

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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span>Administration & Sovereign Policy</span>
            <span aria-hidden="true">·</span>
            <span>Settings & Commander Controls</span>
            <span aria-hidden="true">·</span>
            <span className="text-amber-400 font-mono">Owner Tier 4 Sole Authority</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-100 mt-1 flex items-center gap-2">
            <Sliders className="w-6 h-6 text-amber-400" />
            Settings & Organizational Control
          </h1>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-amber-300 bg-amber-500/10 border border-amber-500/30 px-3 py-1.5 rounded-lg">
          <ShieldCheck className="w-4 h-4 text-amber-400" />
          <span>Authenticated Commander: Desmond</span>
        </div>
      </div>

      {/* Grid of Settings Modules */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Module 1: Brand & Logo Customization */}
        <div className="p-5 rounded-xl bg-slate-900/80 border border-slate-800/80 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
              <Image className="w-4 h-4 text-amber-400" />
              Brand & Official Emblem Settings
            </h2>
          </div>

          <p className="text-xs text-slate-400 leading-relaxed">
            By default, the official MA’AT geometric feather and gold crystal insignia is active. You may configure a custom image URL or asset reference here.
          </p>

          <form onSubmit={handleSaveLogo} className="space-y-3 text-xs">
            <div>
              <label className="block text-[11px] font-mono text-slate-400 mb-1">
                CUSTOM LOGO IMAGE URL
              </label>
              <input
                type="text"
                value={logoInput}
                onChange={(e) => setLogoInput(e.target.value)}
                placeholder="Leave blank for official MA’AT emblem"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-amber-400"
              />
            </div>

            <div className="flex items-center justify-between pt-1">
              {saveNotice ? (
                <span className="text-xs text-emerald-400 flex items-center gap-1 font-mono">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Logo updated
                </span>
              ) : (
                <span className="text-[10px] text-slate-500">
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
                    className="px-2.5 py-1 text-xs text-slate-400 hover:text-slate-200"
                  >
                    Reset to Default
                  </button>
                )}
                <button
                  type="submit"
                  className="px-3.5 py-1.5 bg-amber-400 hover:bg-amber-300 text-slate-900 font-medium rounded-lg"
                >
                  Save Brand
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* Module 2: System Appearance & Display */}
        <div className="p-5 rounded-xl bg-slate-900/80 border border-slate-800/80 space-y-4">
          <h2 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
            {isDarkMode ? <Moon className="w-4 h-4 text-amber-400" /> : <Sun className="w-4 h-4 text-amber-400" />}
            Interface Theme & Responsive Canvas
          </h2>

          <p className="text-xs text-slate-400 leading-relaxed">
            The MA’AT Cortex OS visual system utilizes Egyptian gold, obsidian, and lapis tones engineered with WCAG AA contrast.
          </p>

          <div className="flex items-center justify-between p-3 rounded-lg bg-slate-950 border border-slate-800 text-xs">
            <div>
              <span className="font-semibold text-slate-200 block">Current Theme Mode</span>
              <span className="text-slate-400 text-[11px]">
                {isDarkMode ? 'Dark Obsidian & Gold (Command Grade)' : 'Clean Light High Contrast'}
              </span>
            </div>
            <button
              onClick={toggleDarkMode}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg border border-slate-700 transition-colors"
            >
              Toggle to {isDarkMode ? 'Light' : 'Dark'}
            </button>
          </div>
        </div>

        {/* Module 3: Content Rules & Workspace Reset (Sovereign Data Deck) */}
        <div className="p-5 rounded-xl bg-slate-900/80 border border-slate-800/80 space-y-4">
          <h2 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
            <RefreshCw className="w-4 h-4 text-amber-400" />
            Data State & Sample Content Controls
          </h2>

          <p className="text-xs text-slate-400 leading-relaxed">
            In accordance with system content rules, placeholder records are not verified organizational facts. You can wipe all illustrative records to establish a clean empty slate, or reseed schema templates.
          </p>

          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between p-3 rounded-lg bg-slate-950 border border-slate-800">
              <div>
                <span className="font-semibold text-slate-200 block">Wipe to Pristine Empty State</span>
                <span className="text-slate-400 text-[11px]">
                  Clears sample tasks, projects, goals, comms, and documents for real population.
                </span>
              </div>
              <button
                onClick={() => {
                  if (confirm('Clear all sample data and establish a clean empty slate for Desmond?')) {
                    clearToEmptyState();
                  }
                }}
                className="px-3 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 rounded-lg transition-colors whitespace-nowrap"
              >
                Clear to Empty Slate
              </button>
            </div>

            <div className="flex items-center justify-between p-3 rounded-lg bg-slate-950 border border-slate-800">
              <div>
                <span className="font-semibold text-slate-200 block">Restore Schema Templates</span>
                <span className="text-slate-400 text-[11px]">
                  Reloads structural examples for testing workflows and governance.
                </span>
              </div>
              <button
                onClick={resetToSampleData}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded-lg transition-colors whitespace-nowrap"
              >
                Reload Templates
              </button>
            </div>
          </div>
        </div>

        {/* Module 4: Database Export & Persistence Strategy */}
        <div className="p-5 rounded-xl bg-slate-900/80 border border-slate-800/80 space-y-4">
          <h2 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
            <Download className="w-4 h-4 text-amber-400" />
            Persistence & Full JSON Database Export
          </h2>

          <p className="text-xs text-slate-400 leading-relaxed">
            Download the complete normalized relational database snapshot in JSON format. This backup can be imported directly into PostgreSQL / Supabase when persistent remote hosting is provisioned.
          </p>

          <button
            onClick={handleExportBackup}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium text-slate-900 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Export Complete Relational State (.JSON)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
