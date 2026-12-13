import React, { useState } from 'react';
import {
  Menu,
  X,
  Moon,
  Sun,
  LayoutDashboard,
  BarChart3,
  MessageSquare,
  ClipboardCheck,
  BookOpen,
  HeartHandshake,
  Eye,
  Info,
  LogIn,
  LogOut,
  User,
} from 'lucide-react';
import { NavSection } from '../types';
import { useI18n, TranslationKey } from '../i18n';
import { CORE_LOCALES } from '../locales/core';
import LanguageSelector from './LanguageSelector';
import AudioControl from './AudioControl';

interface NavItem {
  id: NavSection;
  labelKey: TranslationKey;
  shortLabel: string;
  icon: React.ComponentType<{ size?: number; strokeWidth?: number; className?: string }>;
}

const navItems: NavItem[] = [
  { id: 'overview', labelKey: 'nav.overview', shortLabel: 'Überblick', icon: LayoutDashboard },
  { id: 'progress', labelKey: 'nav.progress', shortLabel: 'Fortschritt', icon: BarChart3 },
  { id: 'assistant', labelKey: 'nav.assistant', shortLabel: 'Assistent', icon: MessageSquare },
  { id: 'selfcheck', labelKey: 'nav.selfcheck', shortLabel: 'Check', icon: ClipboardCheck },
  { id: 'learn', labelKey: 'nav.learn', shortLabel: 'Lernen', icon: BookOpen },
  { id: 'help', labelKey: 'nav.help', shortLabel: 'Hilfe', icon: HeartHandshake },
  { id: 'eyecare', labelKey: 'nav.eyecare', shortLabel: 'Augen', icon: Eye },
  { id: 'about', labelKey: 'nav.about', shortLabel: 'Über', icon: Info },
];

function BrandMark() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect width="24" height="24" rx="6" fill="var(--accent)" />
      <path
        d="M7.5 16.5C7.5 11.5 11 7.5 16.5 7.5C16.5 13 12.5 16.5 7.5 16.5Z"
        stroke="#fafbfd"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7.5 16.5L12.5 11.5"
        stroke="#fafbfd"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

interface NavProps {
  active: NavSection;
  onNavigate: (section: NavSection) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  currentUser: string | null;
  onOpenAuth: () => void;
  onOpenAccount: () => void;
  onOpenPrivacy: () => void;
  onLogout: () => void;
}

export default function Nav({
  active,
  onNavigate,
  darkMode,
  onToggleDarkMode,
  currentUser,
  onOpenAuth,
  onOpenAccount,
  onOpenPrivacy,
  onLogout,
}: NavProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { lang, t } = useI18n();
  const a11y = CORE_LOCALES[lang].a11y;

  const handleNav = (id: NavSection) => {
    onNavigate(id);
    setMobileOpen(false);
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className="hidden lg:flex flex-col fixed start-0 top-0 h-screen w-60 z-40 border-e transition-colors duration-150"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border-hairline)' }}
      >
        {/* Brand */}
        <div className="px-4 pt-5 pb-4 flex items-center gap-2.5">
          <BrandMark />
          <div>
            <div className="font-semibold text-base tracking-tight leading-none" style={{ color: 'var(--ink)' }}>
              Social Buddy
            </div>
            <div className="text-xs mt-0.5" style={{ color: 'var(--ink-muted)' }}>
              {t('app.tagline')}
            </div>
          </div>
        </div>

        {/* Navigation Section Label: 24px above, 8px below */}
        <div className="px-4 pt-6 pb-2">
          <span className="text-xs font-medium" style={{ color: 'var(--ink-muted)' }}>
            {t('nav.section')}
          </span>
        </div>

        {/* Nav Items: 40px height, 2-4px gap, aligned 20px icon column */}
        <nav className="flex-1 px-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = active === item.id;
            return (
              <button
                key={item.id} aria-current={isActive ? 'page' : undefined}
                onClick={() => handleNav(item.id)}
                className="w-full h-10 px-3 rounded-lg text-[14px] font-medium transition-[background-color,color] duration-150 flex items-center gap-3 text-start"
                style={{
                  backgroundColor: isActive ? 'var(--raised)' : 'transparent',
                  color: isActive ? 'var(--ink)' : 'var(--ink-secondary)',
                }}
              >
                <span className="w-5 h-5 flex items-center justify-center flex-shrink-0">
                  <Icon size={16} strokeWidth={1.5} />
                </span>
                <span className="truncate">{t(item.labelKey)}</span>
              </button>
            );
          })}
        </nav>

        {/* Bottom Controls */}
        <div className="p-3 space-y-2 border-t" style={{ borderColor: 'var(--border-hairline)' }}>
          <button
            type="button"
            onClick={onToggleDarkMode}
            className="w-full h-9 px-2.5 rounded-lg text-xs font-medium flex items-center justify-between transition-colors duration-150 hover:opacity-80"
            style={{ color: 'var(--ink-secondary)', backgroundColor: 'var(--raised)' }}
          >
            <span className="flex items-center gap-2.5">
              <span className="w-5 h-5 flex items-center justify-center">
                {darkMode ? <Sun size={16} strokeWidth={1.5} /> : <Moon size={16} strokeWidth={1.5} />}
              </span>
              <span>{darkMode ? t('theme.light') : t('theme.dark')}</span>
            </span>
            <span className="text-xs" style={{ color: 'var(--ink-muted)' }}>
              {darkMode ? t('theme.lightShort') : t('theme.darkShort')}
            </span>
          </button>

          {currentUser ? (
            <div
              className="w-full px-2 py-1.5 rounded-lg flex items-center justify-between gap-1.5"
              style={{ backgroundColor: 'var(--accent-soft)' }}
            >
              <button
                type="button"
                onClick={onOpenAccount}
                className="flex items-center gap-2 min-w-0 flex-1 text-start px-1 py-0.5 rounded hover:opacity-80 cursor-pointer"
                title={t('nav.myAccount')}
              >
                <User size={15} strokeWidth={1.75} style={{ color: 'var(--accent)' }} className="shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs font-semibold truncate" style={{ color: 'var(--ink)' }}>
                    {currentUser}
                  </div>
                  <div className="text-[10px] leading-tight truncate" style={{ color: 'var(--accent)' }}>
                    {t('nav.myAccount')}
                  </div>
                </div>
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="p-1.5 rounded hover:opacity-75 cursor-pointer shrink-0"
                style={{ color: 'var(--ink-secondary)' }}
                title={t('nav.signOut')}
                aria-label={t('nav.signOut')}
              >
                <LogOut size={14} strokeWidth={1.5} className="rtl:rotate-180" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="w-full h-9 px-2.5 rounded-lg text-xs font-medium flex items-center justify-between transition-colors duration-150 hover:opacity-85 border cursor-pointer"
              style={{
                color: 'var(--accent)',
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--border-hairline)',
              }}
            >
              <span className="flex items-center gap-2">
                <LogIn size={15} strokeWidth={1.5} className="rtl:rotate-180" />
                <span>{t('nav.signIn')}</span>
              </span>
            </button>
          )}

          <div className="flex items-center justify-between gap-2 px-2.5 pt-1">
            <button
              type="button"
              onClick={() => handleNav('about')}
              className="text-start transition-colors duration-150 hover:opacity-80 cursor-pointer min-w-0"
            >
              <div className="text-xs font-medium truncate" style={{ color: 'var(--ink)' }}>
                Oleh Kivshar · Kl. 10
              </div>
              <div className="text-[11px] truncate" style={{ color: 'var(--ink-muted)' }}>
                {t('nav.projectNote')}
              </div>
            </button>
            <button
              type="button"
              onClick={onOpenPrivacy}
              className="text-[11px] font-medium hover:underline cursor-pointer shrink-0"
              style={{ color: 'var(--ink-secondary)' }}
            >
              {t('nav.privacy')}
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header
        className="lg:hidden fixed top-0 left-0 right-0 z-40 px-4 h-14 flex items-center justify-between border-b"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border-hairline)' }}
      >
        <div className="flex items-center gap-2.5">
          <BrandMark />
          <span className="font-medium text-sm tracking-tight" style={{ color: 'var(--ink)' }}>
            Social Buddy
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <AudioControl />
          <LanguageSelector />
          <button
            type="button"
            onClick={onToggleDarkMode}
            className="w-9 h-9 rounded-lg flex items-center justify-center transition-colors hover:bg-[var(--raised)]"
            style={{ color: 'var(--ink-secondary)' }}
            aria-label={darkMode ? a11y.lightModeAria : a11y.darkModeAria}
          >
            {darkMode ? <Sun size={16} strokeWidth={1.5} /> : <Moon size={16} strokeWidth={1.5} />}
          </button>
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="w-9 h-9 rounded-lg flex items-center justify-center transition-colors hover:bg-[var(--raised)]"
            style={{ color: 'var(--ink)' }}
            aria-expanded={mobileOpen}
            aria-label={a11y.menuAria}
          >
            {mobileOpen ? <X size={18} strokeWidth={1.5} /> : <Menu size={18} strokeWidth={1.5} />}
          </button>
        </div>
      </header>

      {/* Mobile Dropdown Menu */}
      {mobileOpen && (
        <div
          className="mobile-sheet lg:hidden fixed inset-0 z-30 pt-14 pb-28 overflow-y-auto"
          style={{ backgroundColor: 'rgba(10, 15, 25, 0.45)' }}
          onClick={() => setMobileOpen(false)}
        >
          <div
            className="border-b p-3 space-y-1"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border-hairline)' }}
            onClick={(e) => e.stopPropagation()}
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = active === item.id;
              return (
                <button
                  key={item.id} aria-current={isActive ? 'page' : undefined}
                  onClick={() => handleNav(item.id)}
                  className="w-full h-10 px-3 rounded-lg text-sm font-medium flex items-center gap-2.5 transition-colors"
                  style={{
                    backgroundColor: isActive ? 'var(--raised)' : 'transparent',
                    color: isActive ? 'var(--ink)' : 'var(--ink-secondary)',
                  }}
                >
                  <Icon size={16} strokeWidth={1.5} />
                  <span>{t(item.labelKey)}</span>
                </button>
              );
            })}
            <div className="pt-2 mt-2 border-t flex items-center justify-between gap-2" style={{ borderColor: 'var(--border-hairline)' }}>
              {currentUser ? (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenAccount();
                  }}
                  className="btn-secondary flex-1 justify-start"
                >
                  <User size={15} strokeWidth={1.5} />
                  <span className="truncate">{currentUser}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenAuth();
                  }}
                  className="btn-primary flex-1"
                >
                  <LogIn size={15} strokeWidth={1.5} className="rtl:rotate-180" />
                  <span>{t('nav.signIn')}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenPrivacy();
                }}
                className="btn-secondary"
              >
                {t('nav.privacy')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation */}
      <nav
        className="mobile-tabs lg:hidden fixed bottom-0 left-0 right-0 z-40 border-t px-1"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border-hairline)' }}
      >
        <div className="flex justify-around items-center py-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = active === item.id;
            return (
              <button
                key={item.id} aria-current={isActive ? 'page' : undefined}
                onClick={() => handleNav(item.id)}
                aria-label={t(item.labelKey)}
                className="flex-1 min-w-0 py-1 px-0.5 flex flex-col items-center gap-1 rounded-lg transition-colors"
                style={{ color: isActive ? 'var(--accent)' : 'var(--ink-muted)' }}
              >
                <Icon size={16} strokeWidth={1.5} />
                <span className="text-[10px] font-medium truncate max-w-full">{t(item.labelKey)}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
