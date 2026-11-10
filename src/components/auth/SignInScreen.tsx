import React, { useState, useEffect } from 'react';
import { MaatLogo } from '../common/MaatLogo';
import { supabase } from '../../lib/supabase';
import { Mail, KeyRound, ArrowRight, RefreshCw, AlertCircle, CheckCircle2 } from 'lucide-react';

interface SignInScreenProps {
  onSignedIn: () => void;
}

export const SignInScreen: React.FC<SignInScreenProps> = ({ onSignedIn }) => {
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(0);

  // Countdown timer effect
  useEffect(() => {
    if (countdown <= 0) return;
    const interval = setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [countdown]);

  const handleSendOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!email.trim() || !supabase) return;
    if (countdown > 0) return;

    setLoading(true);
    setErrorMsg(null);
    setSuccessNotice(null);

    try {
      const { error } = await supabase.auth.signInWithOtp({
        email: email.trim(),
        options: {
          shouldCreateUser: false,
        },
      });

      if (error) {
        // Map common Supabase errors to user-friendly messages while retaining real meaning
        if (
          error.message.toLowerCase().includes('signups not allowed') ||
          error.message.toLowerCase().includes('user not found')
        ) {
          setErrorMsg('This email is not registered for Cortex. Contact the administrator.');
        } else if (
          error.message.toLowerCase().includes('rate limit') ||
          error.message.toLowerCase().includes('security purposes')
        ) {
          setErrorMsg(error.message);
          setCountdown(60);
        } else {
          setErrorMsg(error.message);
        }
      } else {
        setStep('code');
        setCountdown(60);
        setSuccessNotice(`Authentication code dispatched to ${email.trim()}`);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to request authentication code');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !code.trim() || !supabase) return;

    setLoading(true);
    setErrorMsg(null);

    try {
      const { data, error } = await supabase.auth.verifyOtp({
        email: email.trim(),
        token: code.trim(),
        type: 'email',
      });

      if (error) {
        setErrorMsg(error.message);
      } else if (data.session) {
        onSignedIn();
      } else {
        setErrorMsg('Verification completed but no active session was returned.');
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Verification failed. Please verify code.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg text-text flex flex-col justify-center items-center p-4 sm:p-6 font-sans">
      <div className="w-full max-w-md bg-surface border border-border rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6 relative overflow-hidden">
        {/* Subtle decorative glow */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-brand-violet/10 rounded-full blur-3xl pointer-events-none" />

        {/* Brand header */}
        <div className="text-center space-y-3">
          <div className="flex justify-center">
            <MaatLogo size="lg" showWordmark={true} />
          </div>
          <p className="text-xs text-text-muted">
            Organizational Operating System & Command Node
          </p>
        </div>

        {/* Error notification */}
        {errorMsg && (
          <div className="p-3.5 rounded-xl bg-danger/10 border border-danger/30 text-danger text-xs flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="leading-snug">{errorMsg}</div>
          </div>
        )}

        {/* Success notification */}
        {successNotice && (
          <div className="p-3 rounded-xl bg-success/10 border border-success/30 text-success text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successNotice}</span>
          </div>
        )}

        {/* Step 1: Email Form */}
        {step === 'email' ? (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="cortex-email" className="block text-xs font-mono text-text-muted">
                AUTHORIZED COMMANDER EMAIL
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
                <input
                  id="cortex-email"
                  type="email"
                  required
                  autoFocus
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="commander@organization.com"
                  className="w-full bg-surface-2 border border-border rounded-xl pl-9 pr-3 py-2.5 text-xs text-text placeholder-text-muted/60 focus:outline-none focus:border-primary transition-colors min-h-[44px]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !email.trim()}
              className="w-full py-2.5 px-4 bg-primary hover:bg-primary/90 text-surface-bg font-semibold rounded-xl text-xs flex items-center justify-center gap-2 transition-colors disabled:opacity-50 min-h-[44px]"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Requesting Access Code...</span>
                </>
              ) : (
                <>
                  <span>Send Code</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        ) : (
          /* Step 2: Code Form */
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div className="flex items-center justify-between text-xs">
              <span className="text-text-muted">Code sent to:</span>
              <span className="font-mono text-primary font-semibold truncate max-w-[200px]">
                {email}
              </span>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="cortex-otp" className="block text-xs font-mono text-text-muted">
                6-DIGIT VERIFICATION CODE
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
                <input
                  id="cortex-otp"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={8}
                  required
                  autoFocus
                  autoComplete="one-time-code"
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\s+/g, ''))}
                  placeholder="123456"
                  className="w-full bg-surface-2 border border-border rounded-xl pl-9 pr-3 py-2.5 text-sm font-mono tracking-widest text-text placeholder-text-muted/60 focus:outline-none focus:border-primary transition-colors min-h-[44px]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !code.trim()}
              className="w-full py-2.5 px-4 bg-primary hover:bg-primary/90 text-surface-bg font-semibold rounded-xl text-xs flex items-center justify-center gap-2 transition-colors disabled:opacity-50 min-h-[44px]"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Verifying Code...</span>
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <div className="pt-2 flex items-center justify-between text-xs text-text-muted border-t border-border">
              <button
                type="button"
                onClick={() => {
                  setStep('email');
                  setCode('');
                  setErrorMsg(null);
                }}
                className="hover:text-text transition-colors"
              >
                Change email
              </button>

              <button
                type="button"
                disabled={countdown > 0 || loading}
                onClick={() => handleSendOtp()}
                className={`font-mono text-[11px] ${
                  countdown > 0
                    ? 'text-text-muted cursor-not-allowed'
                    : 'text-primary hover:text-primary/80 font-semibold'
                }`}
              >
                {countdown > 0 ? `Resend code (${countdown}s)` : 'Resend code'}
              </button>
            </div>
          </form>
        )}

        {/* Security Doctrine notice */}
        <div className="pt-4 border-t border-border text-center">
          <p className="text-[11px] text-text-muted leading-relaxed">
            Sovereign single-owner authentication. Private session mediated through Supabase Auth OTP with zero client-side password storage.
          </p>
        </div>
      </div>
    </div>
  );
};
