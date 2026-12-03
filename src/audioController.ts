const AUDIO_MUTED_KEY = 'social-buddy-audio-muted';
const AUDIO_VOL_KEY = 'social-buddy-audio-vol';
const AUDIO_SRC = '/audio/bg-track.mp3';

class BackgroundAudioController {
  private audio: HTMLAudioElement | null = null;
  private listeners = new Set<() => void>();
  private initialized = false;
  private fadeRafId: number | null = null;

  public muted = false;
  public playing = false;
  public volume = 0.35;

  constructor() {
    try {
      this.muted = localStorage.getItem(AUDIO_MUTED_KEY) === 'true';
      const savedVol = parseFloat(localStorage.getItem(AUDIO_VOL_KEY) ?? '');
      if (!Number.isNaN(savedVol) && savedVol >= 0.05 && savedVol <= 1) {
        this.volume = savedVol;
      }
    } catch {
      // ignore storage errors
    }
  }

  public subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    this.ensureInit();
    return () => {
      this.listeners.delete(fn);
    };
  }

  private notify() {
    this.listeners.forEach((fn) => fn());
  }

  private cancelFade() {
    if (this.fadeRafId !== null) {
      cancelAnimationFrame(this.fadeRafId);
      this.fadeRafId = null;
    }
  }

  private fadeVolumeTo(target: number, durationMs: number, onComplete?: () => void) {
    if (!this.audio) return;
    this.cancelFade();
    const audio = this.audio;
    const startVol = audio.volume;
    const startTime = performance.now();

    const step = (now: number) => {
      const progress = Math.min(1, (now - startTime) / Math.max(1, durationMs));
      const eased = 1 - Math.pow(1 - progress, 2);
      audio.volume = Math.max(0, Math.min(1, startVol + (target - startVol) * eased));
      if (progress < 1) {
        this.fadeRafId = requestAnimationFrame(step);
      } else {
        this.fadeRafId = null;
        onComplete?.();
      }
    };
    this.fadeRafId = requestAnimationFrame(step);
  }

  private ensureInit() {
    if (this.initialized || typeof window === 'undefined') return;
    this.initialized = true;

    const audio = new Audio(AUDIO_SRC);
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = 0;
    audio.muted = this.muted;
    this.audio = audio;

    if (!this.muted) {
      audio
        .play()
        .then(() => {
          this.playing = true;
          this.fadeVolumeTo(this.volume, 350);
          this.notify();
        })
        .catch(() => {
          this.playing = false;
        });
    }

    const unlock = () => {
      if (!this.muted && this.audio && this.audio.paused) {
        this.audio.muted = false;
        this.audio.volume = 0;
        this.audio
          .play()
          .then(() => {
            this.playing = true;
            this.fadeVolumeTo(this.volume, 350);
            this.notify();
          })
          .catch(() => {
            // waiting for interactive gesture
          });
      }
    };

    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
    window.addEventListener('touchstart', unlock, { passive: true });
  }

  public toggleMute() {
    this.ensureInit();
    this.muted = !this.muted;
    try {
      localStorage.setItem(AUDIO_MUTED_KEY, String(this.muted));
    } catch {
      // ignore
    }

    if (!this.audio) {
      this.notify();
      return;
    }

    if (this.muted) {
      this.playing = false;
      this.fadeVolumeTo(0, 220, () => {
        if (this.audio && this.muted) {
          this.audio.muted = true;
          this.audio.pause();
        }
      });
    } else {
      this.audio.muted = false;
      this.audio.volume = 0;
      this.audio
        .play()
        .then(() => {
          this.playing = true;
          this.fadeVolumeTo(this.volume, 350);
          this.notify();
        })
        .catch(() => {
          this.notify();
        });
    }
    this.notify();
  }

  public setVolume(v: number) {
    this.ensureInit();
    this.volume = Math.max(0.05, Math.min(1, v));
    try {
      localStorage.setItem(AUDIO_VOL_KEY, String(this.volume));
    } catch {
      // ignore
    }
    if (this.audio && !this.muted && !this.audio.paused) {
      this.cancelFade();
      this.audio.volume = this.volume;
    }
    this.notify();
  }
}

export const audioController = new BackgroundAudioController();
