import { useEffect, useState } from 'react';
import { Volume2, VolumeX, SkipForward } from 'lucide-react';
import { seasonalAudio } from '../seasonalAudio';

export default function SeasonalMusicPlayer() {
  const [, setTick] = useState(0);

  useEffect(() => {
    return seasonalAudio.subscribe(() => setTick((t) => t + 1));
  }, []);

  const muted = seasonalAudio.muted;
  const volume = seasonalAudio.volume;
  const track = seasonalAudio.currentTrack;
  const monthName = seasonalAudio.monthName;

  return (
    <div
      className="flex items-center gap-1.5 h-9 px-2.5 rounded-lg border"
      style={{
        backgroundColor: !muted ? 'var(--accent-soft)' : 'var(--surface)',
        borderColor: !muted ? 'var(--accent)' : 'var(--border-hairline)',
      }}
      title={`${track.title} (${monthName})`}
      data-no-translate="true"
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          seasonalAudio.toggleMute();
        }}
        className="flex items-center gap-1.5 text-xs font-medium cursor-pointer"
        style={{ color: !muted ? 'var(--accent)' : 'var(--ink-muted)' }}
        aria-label={muted ? 'Musik einschalten' : 'Musik ausschalten'}
      >
        {muted ? <VolumeX size={15} strokeWidth={1.5} /> : <Volume2 size={15} strokeWidth={1.75} />}
        <span className="hidden md:inline max-w-[170px] truncate">
          {track.title}
        </span>
      </button>

      {!muted && (
        <>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              seasonalAudio.nextTrack();
            }}
            className="p-1 rounded hover:opacity-75 cursor-pointer"
            style={{ color: 'var(--accent)' }}
            title="Nächster Song"
            aria-label="Nächster Song"
          >
            <SkipForward size={13} strokeWidth={1.75} />
          </button>

          <input
            type="range"
            min={0.05}
            max={1}
            step={0.05}
            value={volume}
            onClick={(e) => e.stopPropagation()}
            onChange={(e) => seasonalAudio.setVolume(parseFloat(e.target.value))}
            className="hidden sm:block w-14 accent-[var(--accent)] cursor-pointer"
            aria-label="Lautstärke"
          />
        </>
      )}
    </div>
  );
}
