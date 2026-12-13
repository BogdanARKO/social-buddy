import { useState, useRef, useEffect } from 'react';
import { Globe, Check, ChevronDown } from 'lucide-react';
import { LANGUAGES, useI18n } from '../i18n';
import { CORE_LOCALES } from '../locales/core';

export default function LanguageSelector() {
  const { lang, setLang } = useI18n();
  const a11y = CORE_LOCALES[lang].a11y;
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const currentLang = LANGUAGES.find((l) => l.code === lang) ?? LANGUAGES[0];

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div ref={dropdownRef} className="relative" data-no-translate="true">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="toolbar-glass flex items-center gap-1.5 h-9 px-2.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer"
        style={{
          backgroundColor: 'var(--surface)',
          borderColor: 'var(--border-hairline)',
          color: 'var(--ink)',
        }}
        aria-label={a11y.languageSelectAria}
        aria-expanded={open}
        aria-haspopup="listbox"
      >
        <Globe size={15} strokeWidth={1.5} style={{ color: 'var(--accent)' }} />
        <span className="uppercase font-semibold">{currentLang.code}</span>
        <span className="hidden sm:inline truncate max-w-[85px]" style={{ color: 'var(--ink-secondary)' }}>
          {currentLang.nativeName}
        </span>
        <ChevronDown
          size={13}
          strokeWidth={1.5}
          className={`transition-transform duration-150 ${open ? 'rotate-180' : ''}`}
          style={{ color: 'var(--ink-muted)' }}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={a11y.languageSelectAria}
          className="absolute end-0 mt-2 w-48 modal-surface overflow-hidden z-50 fade-in p-1.5 space-y-0.5"
        >
          {LANGUAGES.map((item) => {
            const isSelected = item.code === lang;
            return (
              <button
                key={item.code}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  setLang(item.code);
                  setOpen(false);
                }}
                className="w-full px-2.5 py-2 rounded-lg text-start text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer hover:bg-[var(--raised)]"
                style={{
                  backgroundColor: isSelected ? 'var(--accent-soft)' : 'transparent',
                  color: isSelected ? 'var(--accent)' : 'var(--ink)',
                }}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="text-[11px] font-semibold uppercase w-6 flex-shrink-0"
                    style={{ color: isSelected ? 'var(--accent)' : 'var(--ink-muted)' }}
                  >
                    {item.code}
                  </span>
                  <span className="font-medium truncate">{item.nativeName}</span>
                </div>
                {isSelected && <Check size={14} strokeWidth={2} />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
