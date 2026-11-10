import React from 'react';
import { ShieldAlert } from 'lucide-react';
import { missingSupabaseEnvVars } from '../../lib/supabase';

export const SupabaseNotConfigured: React.FC = () => {
  return (
    <div className="min-h-screen bg-bg text-text flex items-center justify-center p-6 font-sans">
      <div className="max-w-md w-full bg-surface border border-danger/40 rounded-2xl p-6 md:p-8 space-y-5 text-center shadow-2xl">
        <div className="w-14 h-14 mx-auto rounded-xl bg-danger/10 border border-danger/30 flex items-center justify-center text-danger">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h1 className="text-xl font-bold tracking-tight text-text">
            Supabase is not configured
          </h1>
          <p className="text-xs text-text-muted leading-relaxed">
            MA'AT Cortex OS requires a configured Supabase project with Row-Level Security enabled.
            The following environment variable{missingSupabaseEnvVars.length > 1 ? 's are' : ' is'} missing:
          </p>
        </div>

        <div className="space-y-2 font-mono text-xs text-left">
          {missingSupabaseEnvVars.map((v) => (
            <div
              key={v}
              className="px-3 py-2 rounded-lg bg-surface-2 border border-danger/30 text-danger flex items-center justify-between"
            >
              <span>{v}</span>
              <span className="text-[10px] uppercase font-semibold text-danger/80">Missing</span>
            </div>
          ))}
        </div>

        <p className="text-[11px] text-text-muted leading-relaxed">
          Please define these variables in your deployment environment or <code className="text-primary font-mono">.env</code> file, then restart the application.
        </p>
      </div>
    </div>
  );
};
