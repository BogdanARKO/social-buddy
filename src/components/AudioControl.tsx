import { useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { audioController } from '../audioController';
import { useI18n } from '../i18n';
import { CORE_LOCALES } from '../locales/core';

export default function AudioControl() {
  const { lang } = useI18n();
  const a11y = CORE_LOCALES[lang].a11y;
  const [, setTick] = useState(0);

  useEffect(() => {
    return audioController.subscribe(() => setTick((t) => t + 1));
  }, []);

  const muted = audioController.muted;
  const volume = audioController.volume;

  return (
    <div
      className="toolbar-glass flex items-center gap-1.5 h-9 px-2.5 rounded-lg border transition-colors"
      style={{
        backgroundColor: !muted ? 'var(--accent-soft)' : 'var(--surface)',
        borderColor: !muted ? 'var(--accent)' : 'var(--border-hairline)',
      }}
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          audioController.toggleMute();
        }}
        className="flex items-center justify-center cursor-pointer"
        style={{ color: !muted ? 'var(--accent)' : 'var(--ink-muted)' }}
        aria-label={muted ? a11y.audioUnmuteAria : a11y.audioMuteAria}
      >
        {muted ? <VolumeX size={16} strokeWidth={1.6} /> : <Volume2 size={16} strokeWidth={1.6} />}
      </button>

      {!muted && (
        <input
          type="range"
          min={0.05}
          max={1}
          step={0.05}
          value={volume}
          onClick={(e) => e.stopPropagation()}
          onChange={(e) => audioController.setVolume(parseFloat(e.target.value))}
          className="hidden sm:block w-14 accent-[var(--accent)] cursor-pointer"
          aria-label={a11y.volumeAria}
        />
      )}
    </div>
  );
}
