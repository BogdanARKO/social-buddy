import React, { useState } from 'react';
import {
  X,
  LogIn,
  UserPlus,
  ArrowLeft,
  ChevronRight,
  Mail,
  Lock,
  Phone,
  ShieldCheck,
  Sparkles,
  Eye,
  EyeOff,
} from 'lucide-react';
import {
  registerStart,
  verifyRegistrationEmail,
  saveUserNickname,
  loginStart,
  verifyLogin2FA,
} from '../auth';

interface AuthModalProps {
  onClose: () => void;
  onSuccess: (username: string, displayName?: string) => void;
}

type ModalStep =
  | 'choose'
  | 'register-form'
  | 'register-verify'
  | 'register-nickname'
  | 'login-form'
  | 'login-2fa';

export const AuthModal: React.FC<AuthModalProps> = ({ onClose, onSuccess }) => {
  const [step, setStep] = useState<ModalStep>('choose');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [nickname, setNickname] = useState('');
  const [maskedPhone, setMaskedPhone] = useState('');
  const [devPreviewCode, setDevPreviewCode] = useState<string | null>(null);
  const [sentExternally, setSentExternally] = useState(false);
  const [registeredUsername, setRegisteredUsername] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const resetMessages = () => {
    setError(null);
    setDevPreviewCode(null);
    setSentExternally(false);
  };

  const handleBack = () => {
    setError(null);
    if (step === 'register-verify') {
      setStep('register-form');
      return;
    }
    if (step === 'login-2fa') {
      setStep('login-form');
      return;
    }
    if (step === 'register-form' || step === 'login-form') {
      resetMessages();
      setStep('choose');
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await registerStart(email, password);
    setLoading(false);
    if (!res.ok) {
      setError(res.error || 'Could not start registration');
      return;
    }
    setCode('');
    setSentExternally(Boolean(res.sentExternally));
    setDevPreviewCode(res.devPreviewCode || null);
    setStep('register-verify');
  };

  const handleVerifyEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await verifyRegistrationEmail(email, code);
    setLoading(false);
    if (!res.ok || !res.user) {
      setError(res.error || 'Invalid code');
      return;
    }
    setRegisteredUsername(res.user.username);
    setDevPreviewCode(null);
    setStep('register-nickname');
  };

  const handleNicknameSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await saveUserNickname(nickname);
    setLoading(false);
    if (!res.ok || !res.user) {
      setError(res.error || 'Could not save nickname');
      return;
    }
    onSuccess(res.user.username || registeredUsername, res.user.displayName);
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await loginStart(email, password);
    setLoading(false);
    if (!res.ok) {
      setError(res.error || 'Sign in failed');
      return;
    }
    if (!res.requires2FA && res.user) {
      onSuccess(res.user.username, res.user.displayName);
      return;
    }
    setPhone('');
    setCode('');
    setMaskedPhone(res.maskedPhone || '');
    setSentExternally(Boolean(res.sentExternally));
    setDevPreviewCode(res.devPreviewCode || null);
    setStep('login-2fa');
  };

  const handleLogin2FASubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await verifyLogin2FA(email, phone, code);
    setLoading(false);
    if (!res.ok || !res.user) {
      setError(res.error || 'Verification failed');
      return;
    }
    onSuccess(res.user.username, res.user.displayName);
  };

  const headerMeta: Record<ModalStep, { title: string; subtitle: string }> = {
    choose: { title: 'Account', subtitle: 'Choose an option to continue' },
    'register-form': { title: 'Register', subtitle: 'Create your account with email and password' },
    'register-verify': { title: 'Verify Email', subtitle: `Enter the confirmation code sent to ${email}` },
    'register-nickname': {
      title: 'You are registered!',
      subtitle: 'Enter the nickname you want to see on the site',
    },
    'login-form': { title: 'Sign In', subtitle: 'Enter your verified email and password' },
    'login-2fa': {
      title: 'Confirm it is you (2FA)',
      subtitle: `Verify your phone (${maskedPhone || 'registered'}) and email code`,
    },
  };

  const inputStyle: React.CSSProperties = {
    backgroundColor: 'var(--raised)',
    color: 'var(--ink)',
    border: '1px solid var(--border-hairline)',
    boxShadow: 'inset 0 2px 4px rgba(0, 0, 0, 0.08)',
  };

  const primaryBtnStyle: React.CSSProperties = {
    background: 'linear-gradient(180deg, rgba(255,255,255,0.14) 0%, rgba(0,0,0,0.08) 100%), var(--accent)',
    border: '1px solid rgba(255, 255, 255, 0.14)',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.22)',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-md p-4">
      <div
        className="w-full max-w-md rounded-2xl p-6 transition-all"
        style={{
          backgroundColor: 'var(--surface)',
          color: 'var(--ink)',
          border: '1px solid var(--border-hairline)',
          boxShadow:
            '0 24px 64px -12px rgba(0, 0, 0, 0.42), 0 6px 20px -4px rgba(0, 0, 0, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.12)',
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            {step !== 'choose' && step !== 'register-nickname' ? (
              <button
                type="button"
                onClick={handleBack}
                className="w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer transition-all active:scale-95"
                style={{
                  backgroundColor: 'var(--raised)',
                  color: 'var(--ink-secondary)',
                  border: '1px solid var(--border-hairline)',
                  boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.08)',
                }}
                aria-label="Back"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            ) : (
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  color: 'var(--accent)',
                  border: '1px solid var(--border-hairline)',
                  boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.12)',
                }}
              >
                {step === 'register-nickname' ? <Sparkles className="w-4 h-4" /> : <LogIn className="w-4 h-4" />}
              </div>
            )}
            <div>
              <h2 className="text-base font-semibold leading-tight" style={{ color: 'var(--ink)' }}>
                {headerMeta[step].title}
              </h2>
              <p className="text-xs mt-0.5" style={{ color: 'var(--ink-secondary)' }}>
                {headerMeta[step].subtitle}
              </p>
            </div>
          </div>
          {step !== 'register-nickname' && (
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer"
              style={{ color: 'var(--ink-muted)' }}
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Step 1: Choose Sign In or Register */}
        {step === 'choose' && (
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => {
                resetMessages();
                setStep('login-form');
              }}
              className="w-full p-4 rounded-xl flex items-center justify-between text-left transition-all cursor-pointer active:scale-[0.99]"
              style={{
                background: 'linear-gradient(180deg, rgba(255,255,255,0.06) 0%, rgba(0,0,0,0.03) 100%), var(--raised)',
                border: '1px solid var(--border-hairline)',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
              }}
            >
              <div className="flex items-center gap-3.5">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: 'var(--accent-soft)',
                    color: 'var(--accent)',
                    border: '1px solid var(--border-hairline)',
                  }}
                >
                  <LogIn className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-sm font-semibold" style={{ color: 'var(--ink)' }}>
                    Sign In
                  </div>
                  <div className="text-xs mt-0.5" style={{ color: 'var(--ink-secondary)' }}>
                    Sign in with verified email and password
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 shrink-0" style={{ color: 'var(--ink-muted)' }} />
            </button>

            <button
              type="button"
              onClick={() => {
                resetMessages();
                setStep('register-form');
              }}
              className="w-full p-4 rounded-xl flex items-center justify-between text-left transition-all cursor-pointer active:scale-[0.99]"
              style={{
                background: 'linear-gradient(180deg, rgba(255,255,255,0.06) 0%, rgba(0,0,0,0.03) 100%), var(--raised)',
                border: '1px solid var(--border-hairline)',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
              }}
            >
              <div className="flex items-center gap-3.5">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: 'var(--surface)',
                    color: 'var(--ink)',
                    border: '1px solid var(--border-hairline)',
                  }}
                >
                  <UserPlus className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-sm font-semibold" style={{ color: 'var(--ink)' }}>
                    Register
                  </div>
                  <div className="text-xs mt-0.5" style={{ color: 'var(--ink-secondary)' }}>
                    Create an account with email & password
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 shrink-0" style={{ color: 'var(--ink-muted)' }} />
            </button>
          </div>
        )}

        {/* Register Step 1: Email + Password + 2FA Phone (No Google/Facebook) */}
        {step === 'register-form' && (
          <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ink-secondary)' }}>
                Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--ink-muted)' }} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  autoFocus
                  required
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl text-sm focus:outline-none"
                  style={inputStyle}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ink-secondary)' }}>
                Create Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--ink-muted)' }} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  required
                  minLength={6}
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl text-sm focus:outline-none"
                  style={inputStyle}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
                  style={{ color: 'var(--ink-muted)' }}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div
                className="text-xs font-medium rounded-xl px-3 py-2"
                style={{
                  color: '#ef4444',
                  backgroundColor: 'rgba(239, 68, 68, 0.1)',
                  border: '1px solid rgba(239, 68, 68, 0.2)',
                }}
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl text-white text-sm font-semibold transition-all cursor-pointer active:scale-[0.99] disabled:opacity-60"
              style={primaryBtnStyle}
            >
              {loading ? 'Sending verification...' : 'Create Account'}
            </button>
          </form>
        )}

        {/* Register Step 2: Email Verification Code */}
        {step === 'register-verify' && (
          <form onSubmit={handleVerifyEmailSubmit} className="space-y-4">
            {sentExternally ? (
              <div
                className="text-xs rounded-xl p-3"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  color: 'var(--ink)',
                  border: '1px solid var(--border-hairline)',
                }}
              >
                A 6-digit verification code was sent to <strong>{email}</strong>.
              </div>
            ) : (
              <div
                className="text-xs rounded-xl p-3 space-y-1"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  color: 'var(--ink)',
                  border: '1px solid var(--border-hairline)',
                }}
              >
                <div>Verification code generated for <strong>{email}</strong>:</div>
                {devPreviewCode && (
                  <div className="text-base font-bold tracking-widest" style={{ color: 'var(--accent)' }}>
                    {devPreviewCode}
                  </div>
                )}
              </div>
            )}

            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ink-secondary)' }}>
                Email Verification Code
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Enter 6-digit code"
                autoFocus
                required
                className="w-full px-3.5 py-2.5 rounded-xl text-sm tracking-widest text-center font-semibold focus:outline-none"
                style={inputStyle}
              />
            </div>

            {error && (
              <div
                className="text-xs font-medium rounded-xl px-3 py-2"
                style={{
                  color: '#ef4444',
                  backgroundColor: 'rgba(239, 68, 68, 0.1)',
                  border: '1px solid rgba(239, 68, 68, 0.2)',
                }}
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl text-white text-sm font-semibold transition-all cursor-pointer active:scale-[0.99] disabled:opacity-60"
              style={primaryBtnStyle}
            >
              {loading ? 'Verifying...' : 'Confirm Email'}
            </button>
          </form>
        )}

        {/* Register Step 3: Nickname Menu */}
        {step === 'register-nickname' && (
          <form onSubmit={handleNicknameSubmit} className="space-y-4">
            <div
              className="text-xs rounded-xl p-3.5"
              style={{
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--ink)',
                border: '1px solid var(--border-hairline)',
              }}
            >
              You are registered! Enter the nickname you want to see on the site.
            </div>

            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ink-secondary)' }}>
                Nickname
              </label>
              <input
                type="text"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="Enter your nickname"
                autoFocus
                required
                minLength={2}
                className="w-full px-3.5 py-2.5 rounded-xl text-sm focus:outline-none"
                style={inputStyle}
              />
            </div>

            {error && (
              <div
                className="text-xs font-medium rounded-xl px-3 py-2"
                style={{
                  color: '#ef4444',
                  backgroundColor: 'rgba(239, 68, 68, 0.1)',
                  border: '1px solid rgba(239, 68, 68, 0.2)',
                }}
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl text-white text-sm font-semibold transition-all cursor-pointer active:scale-[0.99] disabled:opacity-60"
              style={primaryBtnStyle}
            >
              {loading ? 'Saving...' : 'Save Nickname & Enter'}
            </button>
          </form>
        )}

        {/* Login Step 1: Email + Password */}
        {step === 'login-form' && (
          <form onSubmit={handleLoginSubmit} className="space-y-3.5">
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ink-secondary)' }}>
                Verified Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--ink-muted)' }} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  autoFocus
                  required
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl text-sm focus:outline-none"
                  style={inputStyle}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ink-secondary)' }}>
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--ink-muted)' }} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl text-sm focus:outline-none"
                  style={inputStyle}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
                  style={{ color: 'var(--ink-muted)' }}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div
                className="text-xs font-medium rounded-xl px-3 py-2"
                style={{
                  color: '#ef4444',
                  backgroundColor: 'rgba(239, 68, 68, 0.1)',
                  border: '1px solid rgba(239, 68, 68, 0.2)',
                }}
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl text-white text-sm font-semibold transition-all cursor-pointer active:scale-[0.99] disabled:opacity-60"
              style={primaryBtnStyle}
            >
              {loading ? 'Checking...' : 'Continue to 2FA'}
            </button>
          </form>
        )}

        {/* Login Step 2: 2FA Confirmation (Phone + Email Code) */}
        {step === 'login-2fa' && (
          <form onSubmit={handleLogin2FASubmit} className="space-y-3.5">
            <div
              className="text-xs rounded-xl p-3 flex items-start gap-2.5"
              style={{
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--ink)',
                border: '1px solid var(--border-hairline)',
              }}
            >
              <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--accent)' }} />
              <div>
                <div>
                  Confirm your identity by entering your phone number ({maskedPhone}) and the 6-digit code sent to{' '}
                  <strong>{email}</strong>.
                </div>
                {!sentExternally && devPreviewCode && (
                  <div className="mt-1 text-sm font-bold tracking-widest" style={{ color: 'var(--accent)' }}>
                    Code: {devPreviewCode}
                  </div>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ink-secondary)' }}>
                Phone Number (2FA)
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--ink-muted)' }} />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Enter your registered phone number"
                  autoFocus
                  required
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl text-sm focus:outline-none"
                  style={inputStyle}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ink-secondary)' }}>
                6-Digit Confirmation Code
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Enter 6-digit code"
                required
                className="w-full px-3.5 py-2.5 rounded-xl text-sm tracking-widest text-center font-semibold focus:outline-none"
                style={inputStyle}
              />
            </div>

            {error && (
              <div
                className="text-xs font-medium rounded-xl px-3 py-2"
                style={{
                  color: '#ef4444',
                  backgroundColor: 'rgba(239, 68, 68, 0.1)',
                  border: '1px solid rgba(239, 68, 68, 0.2)',
                }}
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl text-white text-sm font-semibold transition-all cursor-pointer active:scale-[0.99] disabled:opacity-60"
              style={primaryBtnStyle}
            >
              {loading ? 'Verifying...' : 'Confirm & Sign In'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default AuthModal;
