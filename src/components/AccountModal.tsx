import React, { useEffect, useState } from 'react';
import { X, User, ShieldCheck, ShieldAlert, Phone, LogOut } from 'lucide-react';
import { AuthUser, disableTwoFactor, enableTwoFactor, fetchCurrentUser } from '../auth';

interface AccountModalProps {
  displayName: string;
  onClose: () => void;
  onLogout: () => void;
}

interface CountryOption {
  code: string;
  name: string;
  dial: string;
  flag: string;
}

const COUNTRIES: CountryOption[] = [
  { code: 'DE', name: 'Germany', dial: '+49', flag: '🇩🇪' },
  { code: 'UA', name: 'Ukraine', dial: '+380', flag: '🇺🇦' },
  { code: 'PL', name: 'Poland', dial: '+48', flag: '🇵🇱' },
  { code: 'AT', name: 'Austria', dial: '+43', flag: '🇦🇹' },
  { code: 'CH', name: 'Switzerland', dial: '+41', flag: '🇨🇭' },
  { code: 'US', name: 'United States', dial: '+1', flag: '🇺🇸' },
  { code: 'GB', name: 'United Kingdom', dial: '+44', flag: '🇬🇧' },
  { code: 'FR', name: 'France', dial: '+33', flag: '🇫🇷' },
  { code: 'ES', name: 'Spain', dial: '+34', flag: '🇪🇸' },
  { code: 'IT', name: 'Italy', dial: '+39', flag: '🇮🇹' },
  { code: 'NL', name: 'Netherlands', dial: '+31', flag: '🇳🇱' },
];

export const AccountModal: React.FC<AccountModalProps> = ({ displayName, onClose, onLogout }) => {
  const [account, setAccount] = useState<AuthUser | null>(null);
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

  const activeCountry = COUNTRIES.find((c) => c.code === selectedCountry) || null;

  const handleEnable2FA = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCountry) {
      setError('Please select your country on the left first.');
      return;
    }
    setError(null);
    setSuccessMsg(null);
    setLoading(true);
    const res = await enableTwoFactor(activeCountry.dial, phone);
    setLoading(false);
    if (!res.ok || !res.user) {
      setError(res.error || 'Failed to enable 2FA');
      return;
    }
    setAccount(res.user);
    setPhone('');
    setSuccessMsg('Two-factor authentication is now enabled.');
  };

  const handleDisable2FA = async () => {
    setError(null);
    setSuccessMsg(null);
    setLoading(true);
    const res = await disableTwoFactor();
    setLoading(false);
    if (!res.ok || !res.user) {
      setError(res.error || 'Failed to disable 2FA');
      return;
    }
    setAccount(res.user);
    setSuccessMsg('Two-factor authentication disabled.');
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
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--accent)',
                border: '1px solid var(--border-hairline)',
                boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.12)',
              }}
            >
              <User className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold leading-tight" style={{ color: 'var(--ink)' }}>
                My Account
              </h2>
              <p className="text-xs mt-0.5" style={{ color: 'var(--ink-secondary)' }}>
                Account settings & two-factor authentication
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer"
            style={{ color: 'var(--ink-muted)' }}
            aria-label="Close"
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
                  <span>2FA Active</span>
                </>
              ) : (
                <>
                  <ShieldAlert className="w-3.5 h-3.5" />
                  <span>2FA Off</span>
                </>
              )}
            </span>
          </div>
          {account?.twoFactorEnabled && account.maskedPhone && (
            <div className="text-xs" style={{ color: 'var(--ink-secondary)' }}>
              Verified phone: <strong>{account.maskedPhone}</strong>
            </div>
          )}
        </div>

        {/* 2FA Setup Form */}
        <form onSubmit={handleEnable2FA} className="space-y-3.5">
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--ink-secondary)' }}>
              Two-Factor Authentication (Phone Number)
            </label>
            <p className="text-[11px] mb-2.5" style={{ color: 'var(--ink-muted)' }}>
              Select your country on the left first to unlock the phone number field.
            </p>

            <div className="flex gap-2">
              {/* Country Selector on the Left */}
              <select
                value={selectedCountry}
                onChange={(e) => {
                  setSelectedCountry(e.target.value);
                  setError(null);
                }}
                className="w-40 shrink-0 px-2.5 py-2.5 rounded-xl text-xs font-medium focus:outline-none cursor-pointer"
                style={{
                  backgroundColor: 'var(--raised)',
                  color: 'var(--ink)',
                  border: '1px solid var(--border-hairline)',
                }}
                aria-label="Select country"
              >
                <option value="">Select country...</option>
                {COUNTRIES.map((c) => (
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
                  placeholder={activeCountry ? `${activeCountry.dial} ...` : 'Select country first'}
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
              className="flex-1 py-2.5 rounded-xl text-white text-sm font-semibold transition-all cursor-pointer active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                background:
                  'linear-gradient(180deg, rgba(255,255,255,0.14) 0%, rgba(0,0,0,0.08) 100%), var(--accent)',
                border: '1px solid rgba(255, 255, 255, 0.14)',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.22)',
              }}
            >
              {loading ? 'Saving...' : account?.twoFactorEnabled ? 'Update 2FA Phone' : 'Enable 2FA'}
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
                Disable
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
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default AccountModal;
