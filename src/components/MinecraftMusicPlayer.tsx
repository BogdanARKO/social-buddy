import { useEffect, useState } from 'react';
import { Volume2, VolumeX, SkipForward, Play, Pause } from 'lucide-react';
import { minecraftAudio } from '../minecraftAudio';

export default function MinecraftMusicPlayer() {
  const [, setTick] = useState(0);

  useEffect(() => {
    return minecraftAudio.subscribe(() => setTick((t) => t + 1));
  }, []);

  const muted = minecraftAudio.muted;
  const playing = minecraftAudio.playing;
  const volume = minecraftAudio.volume;
  const track = minecraftAudio.currentTrack;

  return (
    <div
      className="flex items-center gap-1.5 h-9 px-2.5 rounded-lg border transition-colors"
      style={{
        backgroundColor: !muted ? 'var(--accent-soft)' : 'var(--surface)',
        borderColor: !muted ? 'var(--accent)' : 'var(--border-hairline)',
      }}
      title={track.title}
      data-no-translate="true"
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          minecraftAudio.toggleMute();
        }}
        className="flex items-center gap-1.5 text-xs font-medium cursor-pointer"
        style={{ color: !muted ? 'var(--accent)' : 'var(--ink-muted)' }}
        aria-label={muted ? 'Minecraft-Musik einschalten' : 'Minecraft-Musik pausieren'}
      >
        {muted ? (
          <VolumeX size={15} strokeWidth={1.5} />
        ) : playing ? (
          <Pause size={14} strokeWidth={1.75} />
        ) : (
          <Play size={14} strokeWidth={1.75} />
        )}
        <span className="hidden md:inline max-w-[175px] truncate">{track.title}</span>
      </button>

      {!muted && (
        <>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              minecraftAudio.nextTrack();
            }}
            className="p-1 rounded hover:opacity-75 cursor-pointer"
            style={{ color: 'var(--accent)' }}
            title="Nächster Minecraft-Track"
            aria-label="Nächster Minecraft-Track"
          >
            <SkipForward size={13} strokeWidth={1.75} />
          </button>

          <div className="hidden sm:flex items-center gap-1">
            <Volume2 size={13} style={{ color: 'var(--accent)' }} />
            <input
              type="range"
              min={0.05}
              max={1}
              step={0.05}
              value={volume}
              onClick={(e) => e.stopPropagation()}
              onChange={(e) => minecraftAudio.setVolume(parseFloat(e.target.value))}
              className="w-14 accent-[var(--accent)] cursor-pointer"
              aria-label="Lautstärke"
            />
          </div>
        </>
      )}
    </div>
  );
}
