import React, { useEffect, useRef, useState } from 'react';
import { X, User, ShieldCheck, ShieldAlert, Phone, LogOut } from 'lucide-react';
import { AuthUser, disableTwoFactor, enableTwoFactor, fetchCurrentUser } from '../auth';
import { animateModalEntrance } from '../utils/motion';
import { useI18n } from '../i18n';
import { CORE_LOCALES } from '../locales/core';

interface AccountModalProps {
  displayName: string;
  onClose: () => void;
  onLogout: () => void;
}

const COUNTRY_FLAGS: Record<string, string> = {
  DE: '🇩🇪',
  UA: '🇺🇦',
  PL: '🇵🇱',
  AT: '🇦🇹',
  CH: '🇨🇭',
  US: '🇺🇸',
  GB: '🇬🇧',
  FR: '🇫🇷',
  ES: '🇪🇸',
  IT: '🇮🇹',
  NL: '🇳🇱',
};

export const AccountModal: React.FC<AccountModalProps> = ({ displayName, onClose, onLogout }) => {
  const { lang } = useI18n();
  const modals = CORE_LOCALES[lang].modals;
  const loc = modals.account;
  const serverErrFallback = CORE_LOCALES[lang].assistant.serverError;
  const countries = loc.countries.map((c) => ({ ...c, flag: COUNTRY_FLAGS[c.code] || '' }));

  const panelRef = useRef<HTMLDivElement>(null);
  const [account, setAccount] = useState<AuthUser | null>(null);

  useEffect(() => {
    animateModalEntrance(panelRef.current);
  }, []);
  const [selectedCountry, setSelectedCountry] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchCurrentUser().then((u) => {
      if (active && u) {
        setAccount(u);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const activeCountry = countries.find((c) => c.code === selectedCountry) || null;

  const mapServerError = (err?: string) => {
    if (!err || err === 'Server unreachable. Please try again.') return serverErrFallback;
    return err;
  };

  const handleEnable2FA = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCountry) {
      setError(loc.selectCountryError);
      return;
    }
    setError(null);
    setSuccessMsg(null);
    setLoading(true);
    const res = await enableTwoFactor(activeCountry.dial, phone);
    setLoading(false);
    if (!res.ok || !res.user) {
      setError(mapServerError(res.error));
      return;
    }
    setAccount(res.user);
    setPhone('');
    setSuccessMsg(loc.enabledMsg);
  };

  const handleDisable2FA = async () => {
    setError(null);
    setSuccessMsg(null);
    setLoading(true);
    const res = await disableTwoFactor();
    setLoading(false);
    if (!res.ok || !res.user) {
      setError(mapServerError(res.error));
      return;
    }
    setAccount(res.user);
    setSuccessMsg(loc.disabledMsg);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="account-modal-title"
    >
      <div ref={panelRef} className="w-full max-w-md modal-surface p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-lg flex items-center justify-center"
              style={{
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--accent)',
                border: '1px solid var(--border-hairline)',
              }}
            >
              <User className="w-4 h-4" />
            </div>
            <div>
              <h2 id="account-modal-title" className="text-base font-semibold leading-tight" style={{ color: 'var(--ink)' }}>
                {loc.title}
              </h2>
              <p className="text-xs mt-0.5" style={{ color: 'var(--ink-secondary)' }}>
                {loc.subtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer hover:bg-[var(--raised)]"
            style={{ color: 'var(--ink-muted)' }}
            aria-label={modals.close}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Profile Summary */}
        <div
          className="rounded-xl p-4 mb-4 space-y-2"
          style={{
            backgroundColor: 'var(--raised)',
            border: '1px solid var(--border-hairline)',
          }}
        >
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold" style={{ color: 'var(--ink)' }}>
                {account?.displayName || displayName}
              </div>
              {account?.email && (
                <div className="text-xs mt-0.5" style={{ color: 'var(--ink-secondary)' }}>
                  {account.email}
                </div>
              )}
            </div>
            <span
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold"
              style={{
                backgroundColor: account?.twoFactorEnabled ? 'var(--accent-soft)' : 'var(--surface)',
                color: account?.twoFactorEnabled ? 'var(--accent)' : 'var(--ink-muted)',
                border: '1px solid var(--border-hairline)',
              }}
            >
              {account?.twoFactorEnabled ? (
                <>
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>{loc.active2fa}</span>
                </>
              ) : (
                <>
                  <ShieldAlert className="w-3.5 h-3.5" />
                  <span>{loc.off2fa}</span>
                </>
              )}
            </span>
          </div>
          {account?.twoFactorEnabled && account.maskedPhone && (
            <div className="text-xs" style={{ color: 'var(--ink-secondary)' }}>
              {loc.verifiedPhone} <strong>{account.maskedPhone}</strong>
            </div>
          )}
        </div>

        {/* 2FA Setup Form */}
        <form onSubmit={handleEnable2FA} className="space-y-3.5">
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ink-secondary)' }}>
              {loc.twoFaTitle}
            </label>
            <p className="text-[11px] mb-2.5" style={{ color: 'var(--ink-muted)' }}>
              {loc.twoFaHint}
            </p>

            <div className="flex flex-col sm:flex-row gap-2">
              {/* Country Selector on the Left */}
              <select
                value={selectedCountry}
                onChange={(e) => {
                  setSelectedCountry(e.target.value);
                  setError(null);
                }}
                className="w-full sm:w-40 shrink-0 px-2.5 py-2.5 rounded-xl text-xs font-medium focus:outline-none cursor-pointer"
                style={{
                  backgroundColor: 'var(--raised)',
                  color: 'var(--ink)',
                  border: '1px solid var(--border-hairline)',
                }}
                aria-label={loc.selectCountryPlaceholder}
              >
                <option value="">{loc.selectCountryPlaceholder}</option>
                {countries.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.flag} {c.name} ({c.dial})
                  </option>
                ))}
              </select>

              {/* Phone Input (disabled until country is chosen) */}
              <div className="relative flex-1">
                <Phone
                  className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2"
                  style={{ color: 'var(--ink-muted)' }}
                />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  disabled={!activeCountry}
                  placeholder={activeCountry ? `${activeCountry.dial} ...` : loc.selectCountryFirst}
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl text-sm focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{
                    backgroundColor: 'var(--raised)',
                    color: 'var(--ink)',
                    border: '1px solid var(--border-hairline)',
                    boxShadow: 'inset 0 2px 4px rgba(0, 0, 0, 0.08)',
                  }}
                />
              </div>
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

          {successMsg && (
            <div
              className="text-xs font-medium rounded-xl px-3 py-2"
              style={{
                color: 'var(--accent)',
                backgroundColor: 'var(--accent-soft)',
                border: '1px solid var(--border-hairline)',
              }}
            >
              {successMsg}
            </div>
          )}

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={loading || !activeCountry}
              className="btn-primary flex-1 h-10"
            >
              {loading ? loc.saving : account?.twoFactorEnabled ? loc.updateBtn : loc.enableBtn}
            </button>

            {account?.twoFactorEnabled && (
              <button
                type="button"
                onClick={handleDisable2FA}
                disabled={loading}
                className="px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer"
                style={{
                  backgroundColor: 'var(--raised)',
                  color: 'var(--ink-secondary)',
                  border: '1px solid var(--border-hairline)',
                }}
              >
                {loc.disableBtn}
              </button>
            )}
          </div>
        </form>

        {/* Footer Sign Out */}
        <div className="mt-5 pt-4 border-t flex justify-end" style={{ borderColor: 'var(--border-hairline)' }}>
          <button
            type="button"
            onClick={() => {
              onLogout();
              onClose();
            }}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
            style={{
              backgroundColor: 'var(--raised)',
              color: 'var(--ink-secondary)',
              border: '1px solid var(--border-hairline)',
            }}
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{loc.signOut}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default AccountModal;
