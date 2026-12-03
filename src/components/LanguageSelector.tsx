import { useState, useRef, useEffect } from 'react';
import { Globe, Check, ChevronDown, Search } from 'lucide-react';
import { LANGUAGES, useI18n } from '../i18n';

export default function LanguageSelector() {
  const { lang, setLang } = useI18n();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const wrapperRef = useRef<HTMLDivElement>(null);

  const current = LANGUAGES.find((l) => l.code === lang) ?? LANGUAGES[0];

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const filtered = LANGUAGES.filter((l) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      l.nativeName.toLowerCase().includes(q) ||
      l.name.toLowerCase().includes(q) ||
      l.code.toLowerCase().includes(q)
    );
  });

  return (
    <div ref={wrapperRef} className="relative z-50" data-no-translate="true">
      <button
        type="button"
        onClick={() => {
          setOpen((o) => !o);
          setQuery('');
        }}
        className="h-9 px-3 rounded-lg border flex items-center gap-2 text-xs font-medium transition-[background-color,border-color,transform] duration-150 active:scale-[0.98]"
        style={{
          backgroundColor: 'var(--surface)',
          borderColor: open ? 'var(--accent)' : 'var(--border-hairline)',
          color: 'var(--ink)',
        }}
        aria-label="Sprache wählen"
        aria-expanded={open}
      >
        <Globe size={15} strokeWidth={1.5} style={{ color: 'var(--accent)' }} />
        <span className="uppercase tracking-wide font-semibold">{current.code}</span>
        <span className="hidden sm:inline" style={{ color: 'var(--ink-secondary)' }}>
          {current.nativeName}
        </span>
        <ChevronDown
          size={14}
          strokeWidth={1.5}
          style={{
            color: 'var(--ink-muted)',
            transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 160ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        />
      </button>

      {open && (
        <div
          className="absolute right-0 mt-2 w-60 rounded-xl border shadow-lg overflow-hidden fade-in"
          style={{
            backgroundColor: 'var(--surface)',
            borderColor: 'var(--border-strong)',
          }}
        >
          {/* Search input */}
          <div
            className="p-2 border-b flex items-center gap-2"
            style={{ borderColor: 'var(--border-hairline)' }}
          >
            <Search size={14} strokeWidth={1.5} style={{ color: 'var(--ink-muted)' }} />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search..."
              className="w-full bg-transparent text-xs outline-none"
              style={{ color: 'var(--ink)' }}
              autoFocus
            />
          </div>

          {/* Language list */}
          <div className="max-h-64 overflow-y-auto p-1.5 space-y-0.5">
            {filtered.map((item) => {
              const isSelected = item.code === lang;
              return (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => {
                    setLang(item.code);
                    setOpen(false);
                  }}
                  className="w-full px-2.5 py-2 rounded-lg text-left text-xs flex items-center justify-between gap-2 transition-colors"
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
            {filtered.length === 0 && (
              <div className="py-4 text-center text-xs" style={{ color: 'var(--ink-muted)' }}>
                Keine Treffer
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
