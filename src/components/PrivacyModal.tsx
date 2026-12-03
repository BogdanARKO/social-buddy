import React, { useEffect, useRef } from 'react';
import { X, Shield } from 'lucide-react';
import { animateModalEntrance } from '../utils/motion';
import { useI18n } from '../i18n';
import { CORE_LOCALES } from '../locales/core';

interface PrivacyModalProps {
  onClose: () => void;
}

export const PrivacyModal: React.FC<PrivacyModalProps> = ({ onClose }) => {
  const { lang } = useI18n();
  const loc = CORE_LOCALES[lang].modals;
  const p = loc.privacy;
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    animateModalEntrance(panelRef.current);
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-modal-title"
      onClick={onClose}
    >
      <div
        ref={panelRef}
        className="w-full max-w-lg modal-surface p-6 max-h-[85vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 icon-badge">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <h2 id="privacy-modal-title" className="text-base font-semibold" style={{ color: 'var(--ink)' }}>
                {p.title}
              </h2>
              <p className="text-xs mt-0.5" style={{ color: 'var(--ink-secondary)' }}>
                {p.subtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer"
            style={{ color: 'var(--ink-muted)' }}
            aria-label={loc.close}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4 text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
          {p.sections.map((sec, idx) => (
            <section key={idx} className="space-y-1">
              <h3 className="text-sm font-semibold" style={{ color: 'var(--ink)' }}>
                {sec.title}
              </h3>
              <p>{sec.body}</p>
            </section>
          ))}
        </div>

        <div className="mt-5 pt-4 border-t flex justify-end" style={{ borderColor: 'var(--border-hairline)' }}>
          <button type="button" onClick={onClose} className="btn-primary">
            {p.understood}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PrivacyModal;
