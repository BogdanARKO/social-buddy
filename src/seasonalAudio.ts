export type Season = 'winter' | 'spring' | 'summer' | 'autumn';

export interface VocalTrack {
  title: string;
  url: string;
}

export function getSeasonByDate(date: Date = new Date()): { season: Season; monthName: string } {
  const month = date.getMonth();
  const monthName = date.toLocaleDateString('de-DE', { month: 'long' });
  if (month === 11 || month === 0 || month === 1) return { season: 'winter', monthName };
  if (month >= 2 && month <= 4) return { season: 'spring', monthName };
  if (month >= 5 && month <= 7) return { season: 'summer', monthName };
  return { season: 'autumn', monthName };
}

export const SEASONAL_PLAYLISTS: Record<Season, VocalTrack[]> = {
  winter: [
    {
      title: 'Frank Sinatra · White Christmas',
      url: 'https://archive.org/download/ka-20-frank-sinatra-white-christmas/20.%20Frank%20Sinatra%20-%20White%20Christmas%20%28Columbia%2036756%29%201944.mp3',
    },
    {
      title: 'Bing Crosby · Christmas Song / Jingle Bells',
      url: 'https://archive.org/download/547c25f4-3572-43a9-b9ba-beea64e02396/AFRS%20V%20Disc%20Collection%20194x.xx.xx%20796b%20Bing%20Crosby%20The%20Christmas%20Song%20-%20f926d273444ba858.mp3',
    },
    {
      title: 'Frank Sinatra · Let It Snow',
      url: 'https://archive.org/download/d0bc1583-6e3f-489b-8fa9-f70dcaebc9e1/4ca6b0d2b75e6d30be265c82ef5ed8dc9cbfb4c4977cc925bced2d07a19b1207.mp3',
    },
    {
      title: 'Jingle Bells (Vocal & Guitar)',
      url: 'https://archive.org/download/jingle-bells-covered-by-me-and-my-guitar/jingle%20bells%20covered%20by%20me%20and%20my%20guitar.mp3',
    },
  ],
  spring: [
    {
      title: 'April In Paris (Vocal)',
      url: 'https://archive.org/download/jamendo-380156/01-1384752-Esmeralda%20Xha-April%20In%20Paris%20%20_%20Ella%20Fitzgerald_%20%20Cover%20-%20Voice%20Esmeralda%20Xha.mp3',
    },
    {
      title: 'Spring Is Here',
      url: 'https://archive.org/download/JV-35768-1956-Qmbkz2FfwJmgZqxhqPPVa1xzazJLjBtoiErHcVTBMtVr7Z.mp3/TS481729.mp3',
    },
  ],
  summer: [
    {
      title: 'Summertime (Vocal)',
      url: 'https://archive.org/download/jamendo-526265/01-2042541-Dmitriy%20Sadovoi-Summertime.mp3',
    },
    {
      title: 'Saunders King · Summertime',
      url: 'https://archive.org/download/78_summertime_saunders-king-saunders-king-sammy-deane-eddie-taylor-johnny-cooper-joe-h_gbia0202060a/SUMMERTIME%20-%20Saunders%20King%20-%20SAUNDERS%20KING.mp3',
    },
  ],
  autumn: [
    {
      title: 'When the Autumn Moon Is Creeping',
      url: 'https://archive.org/download/loc-jukebox-422583-when-the-autumn-moon-is-creeping-thro-the-woodlands/jukebox-422583_when-the-autumn-moon-is-creeping-thro-the-woodla.mp3',
    },
    {
      title: 'Songs in Autumn',
      url: 'https://archive.org/download/SongsInAutumn/01FiveSongsOfHenryPurcell.mp3',
    },
  ],
};

const MUSIC_MUTED_KEY = 'social-buddy-music-muted';
const MUSIC_VOL_KEY = 'social-buddy-music-vol';

// Module-level singleton so desktop & mobile controls NEVER spawn two <audio> elements
class SeasonalAudioController {
  private audio: HTMLAudioElement | null = null;
  private listeners = new Set<() => void>();
  private initialized = false;
  private errorCount = 0;

  public muted = false;
  public volume = 0.35;
  public trackIndex = 0;
  public season: Season = 'winter';
  public monthName = '';

  constructor() {
    const info = getSeasonByDate();
    this.season = info.season;
    this.monthName = info.monthName;

    try {
      this.muted = localStorage.getItem(MUSIC_MUTED_KEY) === 'true';
      const savedVol = parseFloat(localStorage.getItem(MUSIC_VOL_KEY) ?? '');
      if (!Number.isNaN(savedVol) && savedVol >= 0.05 && savedVol <= 1) {
        this.volume = savedVol;
      }
    } catch {
      // ignore
    }
  }

  public get playlist(): VocalTrack[] {
    return SEASONAL_PLAYLISTS[this.season];
  }

  public get currentTrack(): VocalTrack {
    return this.playlist[this.trackIndex % this.playlist.length];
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

  private ensureInit() {
    if (this.initialized || typeof window === 'undefined') return;
    this.initialized = true;

    const audio = new Audio(this.currentTrack.url);
    audio.preload = 'auto';
    audio.volume = this.volume;
    audio.muted = this.muted;

    audio.addEventListener('ended', () => {
      this.errorCount = 0;
      this.nextTrack();
    });

    audio.addEventListener('error', () => {
      this.errorCount += 1;
      if (this.errorCount <= this.playlist.length) {
        this.nextTrack();
      }
    });

    this.audio = audio;

    if (!this.muted) {
      audio.play().catch(() => {});
    }

    const unlock = () => {
      if (!this.muted && this.audio && this.audio.paused) {
        this.audio.play().catch(() => {});
      }
    };
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
  }

  public toggleMute() {
    this.ensureInit();
    this.muted = !this.muted;
    try {
      localStorage.setItem(MUSIC_MUTED_KEY, String(this.muted));
    } catch {
      // ignore
    }
    if (this.audio) {
      if (this.muted) {
        this.audio.muted = true;
        this.audio.pause();
      } else {
        this.audio.muted = false;
        this.audio.volume = this.volume;
        this.audio.play().catch(() => {});
      }
    }
    this.notify();
  }

  public setVolume(v: number) {
    this.ensureInit();
    this.volume = Math.max(0.05, Math.min(1, v));
    try {
      localStorage.setItem(MUSIC_VOL_KEY, String(this.volume));
    } catch {
      // ignore
    }
    if (this.audio) {
      this.audio.volume = this.volume;
    }
    this.notify();
  }

  public nextTrack() {
    this.ensureInit();
    this.trackIndex = (this.trackIndex + 1) % this.playlist.length;
    if (this.audio) {
      this.audio.src = this.currentTrack.url;
      this.audio.volume = this.volume;
      this.audio.muted = this.muted;
      if (!this.muted) {
        this.audio.play().catch(() => {});
      }
    }
    this.notify();
  }
}

export const seasonalAudio = new SeasonalAudioController();
