import React, { useState, useEffect } from 'react';
import { MaatLogo } from '../common/MaatLogo';
import { useCortex } from '../../context/CortexStore';
import {
  supabase,
  signInWithCommanderPassword,
  requestEmailOtp,
  verifyEmailOtp,
  getRememberedCommanderEmail,
  setRememberedCommanderEmail,
  getPreferredAuthMethod,
  setPreferredAuthMethod,
} from '../../lib/supabase';
import {
  Mail,
  KeyRound,
  Lock,
  ArrowRight,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';

interface SignInScreenProps {
  onSignedIn: () => void;
}

export const SignInScreen: React.FC<SignInScreenProps> = ({ onSignedIn }) => {
  const { authReason, trustedDevice, setTrustedDevice } = useCortex();

  const [authMode, setAuthMode] = useState<'password' | 'otp'>(() => getPreferredAuthMethod());
  const [otpStep, setOtpStep] = useState<'email' | 'code'>('email');
  const [email, setEmail] = useState<string>(() => getRememberedCommanderEmail());
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(0);

  // Countdown timer effect for OTP resend cooldown
  useEffect(() => {
    if (countdown <= 0) return;
    const interval = setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [countdown]);

  const handleModeChange = (mode: 'password' | 'otp') => {
    setAuthMode(mode);
    setPreferredAuthMethod(mode);
    setErrorMsg(null);
    setSuccessNotice(null);
    setOtpStep('email');
  };

  const handleTrustedChange = (checked: boolean) => {
    setTrustedDevice(checked);
    if (!checked) {
      setRememberedCommanderEmail(null);
    }
  };

  const handlePasswordSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password || !supabase) return;

    setLoading(true);
    setErrorMsg(null);
    setSuccessNotice(null);

    try {
      setTrustedDevice(trustedDevice);
      setPreferredAuthMethod('password');
      const { session, error } = await signInWithCommanderPassword(email.trim(), password);

      if (error) {
        if (error.message.toLowerCase().includes('invalid login credentials')) {
          setErrorMsg(
            'Invalid email or password. If this commander account has not set a password yet, switch to Email Link / Code below.'
          );
        } else {
          setErrorMsg(error.message);
        }
      } else if (session) {
        if (trustedDevice) {
          setRememberedCommanderEmail(email.trim());
        }
        onSignedIn();
      } else {
        setErrorMsg('Authentication completed without an active session.');
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Sign-in failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!email.trim() || !supabase) return;
    if (countdown > 0) return;

    setLoading(true);
    setErrorMsg(null);
    setSuccessNotice(null);

    try {
      setTrustedDevice(trustedDevice);
      setPreferredAuthMethod('otp');
      const { error } = await requestEmailOtp(email.trim());

      if (error) {
        if (
          error.message.toLowerCase().includes('signups not allowed') ||
          error.message.toLowerCase().includes('user not found')
        ) {
          setErrorMsg('This email is not authorized for Cortex access.');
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
        setOtpStep('code');
        setCountdown(60);
        setSuccessNotice(
          `Sign-in link & verification code sent to ${email.trim()}. Once signed in, this trusted device stays authenticated.`
        );
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to send verification email');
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
      setTrustedDevice(trustedDevice);
      const { session, error } = await verifyEmailOtp(email.trim(), code.trim());

      if (error) {
        setErrorMsg(error.message);
      } else if (session) {
        if (trustedDevice) {
          setRememberedCommanderEmail(email.trim());
        }
        onSignedIn();
      } else {
        setErrorMsg('Verification completed but no active session was returned.');
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Verification failed. Please check the code.');
    } finally {
      setLoading(false);
    }
  };

  const reasonBanner =
    authReason === 'expired'
      ? {
          title: 'Session expired or revoked',
          detail: 'Your previous commander session is no longer valid. Reauthenticate once to resume.',
          tone: 'border-warning/30 bg-warning/10 text-warning',
        }
      : authReason === 'signed_out'
      ? {
          title: 'Commander signed out',
          detail: 'Authenticate to establish a persistent session on this device.',
          tone: 'border-border bg-surface-2 text-text-muted',
        }
      : {
          title: 'Authorize this trusted device',
          detail: 'Sign in once. Cortex automatically restores your session across refreshes and restarts.',
          tone: 'border-primary/25 bg-primary/10 text-primary',
        };

  return (
    <div className="min-h-screen bg-bg text-text flex flex-col justify-center items-center p-4 sm:p-6 font-sans">
      <div className="w-full max-w-md bg-surface border border-border rounded-2xl p-6 sm:p-8 shadow-2xl space-y-5 relative overflow-hidden">
        {/* Subtle decorative glow */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-brand-violet/10 rounded-full blur-3xl pointer-events-none" />

        {/* Brand header */}
        <div className="text-center space-y-2.5">
          <div className="flex justify-center">
            <MaatLogo size="lg" showWordmark={true} />
          </div>
          <p className="text-xs text-text-muted">
            Organizational Operating System & Command Node
          </p>
        </div>

        {/* Context banner explaining why auth is requested */}
        <div className={`p-3 rounded-xl border text-xs flex items-start gap-2.5 ${reasonBanner.tone}`}>
          <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <span className="font-semibold block">{reasonBanner.title}</span>
            <span className="text-[11px] opacity-90 block leading-snug">{reasonBanner.detail}</span>
          </div>
        </div>

        {/* Method switcher */}
        <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-surface-2 border border-border text-xs">
          <button
            type="button"
            onClick={() => handleModeChange('password')}
            className={`py-2 px-3 rounded-lg font-medium transition-colors ${
              authMode === 'password'
                ? 'bg-surface text-primary shadow-xs border border-border'
                : 'text-text-muted hover:text-text'
            }`}
          >
            Password
          </button>
          <button
            type="button"
            onClick={() => handleModeChange('otp')}
            className={`py-2 px-3 rounded-lg font-medium transition-colors ${
              authMode === 'otp'
                ? 'bg-surface text-primary shadow-xs border border-border'
                : 'text-text-muted hover:text-text'
            }`}
          >
            Email Link / Code
          </button>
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
          <div className="p-3 rounded-xl bg-success/10 border border-success/30 text-success text-xs flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span className="leading-snug">{successNotice}</span>
          </div>
        )}

        {authMode === 'password' ? (
          <form onSubmit={handlePasswordSignIn} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="cortex-email" className="block text-xs font-mono text-text-muted">
                COMMANDER EMAIL
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
                <input
                  id="cortex-email"
                  type="email"
                  required
                  autoFocus={!email}
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="commander@organization.com"
                  className="w-full bg-surface-2 border border-border rounded-xl pl-9 pr-3 py-2.5 text-xs text-text placeholder-text-muted/60 focus:outline-none focus:border-primary transition-colors min-h-[44px]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="cortex-password" className="block text-xs font-mono text-text-muted">
                PASSWORD
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
                <input
                  id="cortex-password"
                  type="password"
                  required
                  autoFocus={Boolean(email)}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter commander password"
                  className="w-full bg-surface-2 border border-border rounded-xl pl-9 pr-3 py-2.5 text-xs text-text placeholder-text-muted/60 focus:outline-none focus:border-primary transition-colors min-h-[44px]"
                />
              </div>
            </div>

            {/* Trusted Device Persistence Toggle */}
            <label className="flex items-start gap-2.5 text-xs text-text-muted cursor-pointer select-none pt-0.5">
              <input
                type="checkbox"
                checked={trustedDevice}
                onChange={(e) => handleTrustedChange(e.target.checked)}
                className="mt-0.5 rounded border-border bg-surface-2 text-primary focus:ring-primary"
              />
              <span className="leading-snug">
                <strong className="text-text font-medium">Remember this trusted device</strong>
                <span className="block text-[11px] text-text-muted">
                  Keep commander session active across refreshes and browser restarts.
                </span>
              </span>
            </label>

            <button
              type="submit"
              disabled={loading || !email.trim() || !password}
              className="w-full py-2.5 px-4 bg-primary hover:bg-primary/90 text-surface-bg font-semibold rounded-xl text-xs flex items-center justify-center gap-2 transition-colors disabled:opacity-50 min-h-[44px]"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Signing In...</span>
                </>
              ) : (
                <>
                  <span>Unlock Cortex</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        ) : otpStep === 'email' ? (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="cortex-otp-email" className="block text-xs font-mono text-text-muted">
                AUTHORIZED COMMANDER EMAIL
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
                <input
                  id="cortex-otp-email"
                  type="email"
                  required
                  autoFocus={!email}
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="commander@organization.com"
                  className="w-full bg-surface-2 border border-border rounded-xl pl-9 pr-3 py-2.5 text-xs text-text placeholder-text-muted/60 focus:outline-none focus:border-primary transition-colors min-h-[44px]"
                />
              </div>
            </div>

            <label className="flex items-start gap-2.5 text-xs text-text-muted cursor-pointer select-none pt-0.5">
              <input
                type="checkbox"
                checked={trustedDevice}
                onChange={(e) => handleTrustedChange(e.target.checked)}
                className="mt-0.5 rounded border-border bg-surface-2 text-primary focus:ring-primary"
              />
              <span className="leading-snug">
                <strong className="text-text font-medium">Remember this trusted device</strong>
                <span className="block text-[11px] text-text-muted">
                  Stay signed in across browser restarts so verification is not repeated.
                </span>
              </span>
            </label>

            <button
              type="submit"
              disabled={loading || !email.trim()}
              className="w-full py-2.5 px-4 bg-primary hover:bg-primary/90 text-surface-bg font-semibold rounded-xl text-xs flex items-center justify-center gap-2 transition-colors disabled:opacity-50 min-h-[44px]"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Sending Sign-In Email...</span>
                </>
              ) : (
                <>
                  <span>Send Sign-In Link / Code</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div className="flex items-center justify-between text-xs">
              <span className="text-text-muted">Sent to:</span>
              <span className="font-mono text-primary font-semibold truncate max-w-[200px]">
                {email}
              </span>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="cortex-otp" className="block text-xs font-mono text-text-muted">
                VERIFICATION CODE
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
                  <span>Verifying...</span>
                </>
              ) : (
                <>
                  <span>Verify & Trust Device</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <div className="pt-2 flex items-center justify-between text-xs text-text-muted border-t border-border">
              <button
                type="button"
                onClick={() => {
                  setOtpStep('email');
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
                {countdown > 0 ? `Resend (${countdown}s)` : 'Resend'}
              </button>
            </div>
          </form>
        )}

        {/* Security Doctrine notice */}
        <div className="pt-3 border-t border-border text-center">
          <p className="text-[11px] text-text-muted leading-relaxed">
            Authenticated via Supabase Auth with database-enforced Row Level Security. Only registered commander accounts can access Cortex data.
          </p>
        </div>
      </div>
    </div>
  );
};
