import React, { useEffect, useRef, useState } from 'react';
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
  UserCheck,
  Eye,
  EyeOff,
} from 'lucide-react';
import { animateModalEntrance } from '../utils/motion';
import {
  registerStart,
  verifyRegistrationEmail,
  saveUserNickname,
  loginStart,
  verifyLogin2FA,
} from '../auth';
import { useI18n } from '../i18n';
import { CORE_LOCALES } from '../locales/core';

interface AuthModalProps {
  onClose: () => void;
  onSuccess: (username: string, displayName?: string) => void;
  onOpenPrivacy?: () => void;
}

type ModalStep =
  | 'choose'
  | 'register-form'
  | 'register-verify'
  | 'register-nickname'
  | 'login-form'
  | 'login-2fa';

export const AuthModal: React.FC<AuthModalProps> = ({ onClose, onSuccess, onOpenPrivacy }) => {
  const { lang } = useI18n();
  const modals = CORE_LOCALES[lang].modals;
  const loc = modals.auth;
  const serverErrFallback = CORE_LOCALES[lang].assistant.serverError;
  const mapAuthError = (err?: string) => {
    if (!err || err === 'Server unreachable. Please try again.') return serverErrFallback;
    return err;
  };

  const panelRef = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState<ModalStep>('choose');

  useEffect(() => {
    animateModalEntrance(panelRef.current);
  }, []);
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
      setError(mapAuthError(res.error));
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
      setError(mapAuthError(res.error));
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
      setError(mapAuthError(res.error));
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
      setError(mapAuthError(res.error));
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
      setError(mapAuthError(res.error));
      return;
    }
    onSuccess(res.user.username, res.user.displayName);
  };

  const headerMeta: Record<ModalStep, { title: string; subtitle: string }> = {
    choose: { title: loc.accountTitle, subtitle: loc.accountSub },
    'register-form': { title: loc.registerTitle, subtitle: loc.registerSub },
    'register-verify': { title: loc.verifyTitle, subtitle: `${loc.verifySub} ${email}` },
    'register-nickname': {
      title: loc.nicknameTitle,
      subtitle: loc.nicknameSub,
    },
    'login-form': { title: loc.loginTitle, subtitle: loc.loginSub },
    'login-2fa': {
      title: loc.twoFactorTitle,
      subtitle: maskedPhone ? `${loc.twoFactorSub} (${maskedPhone})` : loc.twoFactorSub,
    },
  };

  const inputStyle: React.CSSProperties = {
    backgroundColor: 'var(--raised)',
    color: 'var(--ink)',
    border: '1px solid var(--border-hairline)',
  };

  const primaryBtnStyle: React.CSSProperties = {
    backgroundColor: 'var(--accent)',
    color: '#fafbfd',
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div ref={panelRef} className="w-full max-w-md modal-surface p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            {step !== 'choose' && step !== 'register-nickname' ? (
              <button
                type="button"
                onClick={handleBack}
                className="w-9 h-9 icon-badge cursor-pointer transition-colors"
                aria-label={modals.back}
              >
                <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
              </button>
            ) : (
              <div
                className="w-9 h-9 rounded-lg flex items-center justify-center"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  color: 'var(--accent)',
                  border: '1px solid var(--border-hairline)',
                }}
              >
                {step === 'register-nickname' ? <UserCheck className="w-4 h-4" /> : <LogIn className="w-4 h-4" />}
              </div>
            )}
            <div>
              <h2 id="auth-modal-title" className="text-base font-semibold leading-tight" style={{ color: 'var(--ink)' }}>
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
              className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer hover:bg-[var(--raised)]"
              style={{ color: 'var(--ink-muted)' }}
              aria-label={modals.close}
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
              className="w-full p-4 rounded-xl flex items-center justify-between text-start transition-colors cursor-pointer"
              style={{
                backgroundColor: 'var(--raised)',
                border: '1px solid var(--border-hairline)',
              }}
            >
              <div className="flex items-center gap-3.5">
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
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
                    {loc.signInBtn}
                  </div>
                  <div className="text-xs mt-0.5" style={{ color: 'var(--ink-secondary)' }}>
                    {loc.signInSub}
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 shrink-0 rtl:rotate-180" style={{ color: 'var(--ink-muted)' }} />
            </button>

            <button
              type="button"
              onClick={() => {
                resetMessages();
                setStep('register-form');
              }}
              className="w-full p-4 rounded-xl flex items-center justify-between text-start transition-colors cursor-pointer"
              style={{
                backgroundColor: 'var(--raised)',
                border: '1px solid var(--border-hairline)',
              }}
            >
              <div className="flex items-center gap-3.5">
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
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
                    {loc.registerBtn}
                  </div>
                  <div className="text-xs mt-0.5" style={{ color: 'var(--ink-secondary)' }}>
                    {loc.registerSubBtn}
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 shrink-0 rtl:rotate-180" style={{ color: 'var(--ink-muted)' }} />
            </button>

            {onOpenPrivacy && (
              <div className="pt-2 text-center">
                <button
                  type="button"
                  onClick={onOpenPrivacy}
                  className="text-xs hover:underline cursor-pointer"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  {loc.privacyLink}
                </button>
              </div>
            )}
          </div>
        )}

        {/* Register Step 1: Email + Password + 2FA Phone (No Google/Facebook) */}
        {step === 'register-form' && (
          <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ink-secondary)' }}>
                {loc.emailLabel}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--ink-muted)' }} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={loc.emailPlaceholder}
                  autoFocus
                  required
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl text-sm focus:outline-none"
                  style={inputStyle}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ink-secondary)' }}>
                {loc.createPasswordLabel}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--ink-muted)' }} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={loc.passwordPlaceholderMin}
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
                  aria-label={loc.togglePassAria}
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
              {loading ? loc.sending : loc.createAccountBtn}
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
                {loc.sentToEmail} <strong>{email}</strong>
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
                <div>{loc.previewCodeFor} <strong>{email}</strong></div>
                {devPreviewCode && (
                  <div className="text-base font-bold tracking-widest" style={{ color: 'var(--accent)' }}>
                    {devPreviewCode}
                  </div>
                )}
              </div>
            )}

            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ink-secondary)' }}>
                {loc.codeLabel}
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder={loc.codePlaceholder}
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
              {loading ? loc.verifying : loc.confirmEmailBtn}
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
              {loc.nicknameNotice}
            </div>

            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ink-secondary)' }}>
                {loc.nicknameLabel}
              </label>
              <input
                type="text"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder={loc.nicknamePlaceholder}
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
              {loading ? loc.saving : loc.saveNicknameBtn}
            </button>
          </form>
        )}

        {/* Login Step 1: Email + Password */}
        {step === 'login-form' && (
          <form onSubmit={handleLoginSubmit} className="space-y-3.5">
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ink-secondary)' }}>
                {loc.verifiedEmailLabel}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--ink-muted)' }} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={loc.emailPlaceholder}
                  autoFocus
                  required
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl text-sm focus:outline-none"
                  style={inputStyle}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ink-secondary)' }}>
                {loc.passwordLabel}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--ink-muted)' }} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={loc.passwordPlaceholder}
                  required
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl text-sm focus:outline-none"
                  style={inputStyle}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
                  style={{ color: 'var(--ink-muted)' }}
                  aria-label={loc.togglePassAria}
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
              {loading ? loc.checking : loc.continueTo2faBtn}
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
                  {loc.twoFactorPrompt} ({maskedPhone}) · <strong>{email}</strong>
                </div>
                {!sentExternally && devPreviewCode && (
                  <div className="mt-1 text-sm font-bold tracking-widest" style={{ color: 'var(--accent)' }}>
                    {loc.codeLabelPrefix} {devPreviewCode}
                  </div>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ink-secondary)' }}>
                {loc.phoneLabel}
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--ink-muted)' }} />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder={loc.phonePlaceholder}
                  autoFocus
                  required
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl text-sm focus:outline-none"
                  style={inputStyle}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ink-secondary)' }}>
                {loc.sixDigitLabel}
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder={loc.codePlaceholder}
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
              {loading ? loc.verifying : loc.confirmSignInBtn}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default AuthModal;
