import React, { useEffect, useRef } from 'react';
import { X, Shield } from 'lucide-react';
import { animateModalEntrance } from '../utils/motion';

interface PrivacyModalProps {
  onClose: () => void;
}

export const PrivacyModal: React.FC<PrivacyModalProps> = ({ onClose }) => {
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
                Datenschutz & Datenverarbeitung
              </h2>
              <p className="text-xs mt-0.5" style={{ color: 'var(--ink-secondary)' }}>
                Transparenz zu Kontodaten, Cookies und lokalen Einträgen
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer"
            style={{ color: 'var(--ink-muted)' }}
            aria-label="Schließen"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4 text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
          <section className="space-y-1">
            <h3 className="text-sm font-semibold" style={{ color: 'var(--ink)' }}>
              1. Konto und Sitzungs-Cookies
            </h3>
            <p>
              Bei der Registrierung speichert Social Buddy deine E-Mail-Adresse, einen gesalzenen
              PBKDF2-Passworthash, deinen gewählten Anzeigenamen sowie optional eine Telefonnummer für
              die Zwei-Faktor-Anmeldung. Die Sitzung wird über ein signiertes HttpOnly-Cookie verwaltet.
            </p>
          </section>

          <section className="space-y-1">
            <h3 className="text-sm font-semibold" style={{ color: 'var(--ink)' }}>
              2. Tagebuch- und Fortschrittsdaten
            </h3>
            <p>
              Solange du abgemeldet bist, werden keine persönlichen Einträge dauerhaft abgelegt. Im
              angemeldeten Zustand werden deine Tagesberichte, Ziele, Selbstcheck-Ergebnisse und
              Lernfortschritte getrennt pro Konto im Browser sowie über den Endpunkt /api/state gespeichert.
            </p>
          </section>

          <section className="space-y-1">
            <h3 className="text-sm font-semibold" style={{ color: 'var(--ink)' }}>
              3. KI-Assistent und Übersetzer
            </h3>
            <p>
              Nachrichten im KI-Assistenten werden nur auf deine Anfrage hin an /api/chat gesendet.
              Deine 7-Tage-Statistik wird dabei nur einbezogen, wenn du den Kontext-Schalter aktivierst.
              Es werden keine Werbe-Tracker oder Drittanbieter-Analyse-Cookies eingesetzt.
            </p>
          </section>

          <section className="space-y-1">
            <h3 className="text-sm font-semibold" style={{ color: 'var(--ink)' }}>
              4. Kontrolle und Löschung
            </h3>
            <p>
              Du kannst jederzeit einzelne Tagesberichte löschen, die Zwei-Faktor-Authentifizierung in
              den Kontoeinstellungen deaktivieren oder dich vollständig abmelden.
            </p>
          </section>
        </div>

        <div className="mt-5 pt-4 border-t flex justify-end" style={{ borderColor: 'var(--border-hairline)' }}>
          <button type="button" onClick={onClose} className="btn-primary">
            Verstanden
          </button>
        </div>
      </div>
    </div>
  );
};

export default PrivacyModal;
