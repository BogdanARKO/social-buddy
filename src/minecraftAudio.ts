export interface MinecraftTrack {
  id: string;
  title: string;
  tempoBpm: number;
  rootMidi: number;
  chords: number[][];
  melody: number[];
}

export const MINECRAFT_TRACKS: MinecraftTrack[] = [
  {
    id: 'calm-blocks',
    title: 'Minecraft · Calm Piano I',
    tempoBpm: 58,
    rootMidi: 62, // D4
    chords: [
      [50, 57, 62, 66], // Dmaj
      [47, 54, 59, 62], // Bm
      [43, 50, 55, 59], // Gmaj
      [45, 52, 57, 61], // A
    ],
    melody: [74, 78, 81, 78, 76, 74, 71, 74, 73, 76, 78, 74],
  },
  {
    id: 'wet-hands',
    title: 'Minecraft · Morning Dew',
    tempoBpm: 62,
    rootMidi: 57, // A3
    chords: [
      [45, 52, 57, 61], // A
      [42, 49, 54, 57], // F#m
      [50, 57, 62, 66], // D
      [40, 47, 52, 56], // E
    ],
    melody: [69, 73, 76, 74, 73, 69, 68, 71, 73, 76, 81, 76],
  },
  {
    id: 'subwoofer-lullaby',
    title: 'Minecraft · Deep Sanctuary',
    tempoBpm: 54,
    rootMidi: 65, // F4
    chords: [
      [41, 48, 53, 57], // F
      [48, 55, 60, 64], // C
      [46, 53, 58, 62], // Bb
      [45, 52, 57, 60], // Am
    ],
    melody: [69, 72, 77, 76, 72, 74, 70, 69, 65, 69, 72, 76],
  },
  {
    id: 'dry-hands',
    title: 'Minecraft · Evening Light',
    tempoBpm: 60,
    rootMidi: 67, // G4
    chords: [
      [43, 50, 55, 59], // G
      [40, 47, 52, 55], // Em
      [48, 55, 60, 64], // C
      [50, 57, 62, 66], // D
    ],
    melody: [79, 78, 74, 71, 72, 76, 74, 67, 71, 74, 78, 79],
  },
];

const MUSIC_MUTED_KEY = 'social-buddy-mc-muted';
const MUSIC_VOL_KEY = 'social-buddy-mc-vol';
const MUSIC_TRACK_KEY = 'social-buddy-mc-track';

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

class MinecraftAudioController {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private delayNode: DelayNode | null = null;
  private feedbackGain: GainNode | null = null;
  private listeners = new Set<() => void>();
  private initialized = false;
  private stepTimer: number | null = null;
  private stepIndex = 0;

  public muted = false;
  public playing = false;
  public volume = 0.35;
  public trackIndex = 0;

  constructor() {
    try {
      this.muted = localStorage.getItem(MUSIC_MUTED_KEY) === 'true';
      const savedVol = parseFloat(localStorage.getItem(MUSIC_VOL_KEY) ?? '');
      if (!Number.isNaN(savedVol) && savedVol >= 0.05 && savedVol <= 1) {
        this.volume = savedVol;
      }
      const savedTrack = parseInt(localStorage.getItem(MUSIC_TRACK_KEY) ?? '0', 10);
      if (!Number.isNaN(savedTrack) && savedTrack >= 0) {
        this.trackIndex = savedTrack % MINECRAFT_TRACKS.length;
      }
    } catch {
      // ignore storage errors
    }
  }

  public get currentTrack(): MinecraftTrack {
    return MINECRAFT_TRACKS[this.trackIndex % MINECRAFT_TRACKS.length];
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

  private ensureAudioContext(): boolean {
    if (typeof window === 'undefined') return false;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return false;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);

      // Warm ambient hall delay for authentic calm Minecraft piano tail
      this.delayNode = this.ctx.createDelay(1.5);
      this.delayNode.delayTime.setValueAtTime(0.38, this.ctx.currentTime);
      this.feedbackGain = this.ctx.createGain();
      this.feedbackGain.gain.setValueAtTime(0.32, this.ctx.currentTime);

      const dampFilter = this.ctx.createBiquadFilter();
      dampFilter.type = 'lowpass';
      dampFilter.frequency.setValueAtTime(1650, this.ctx.currentTime);

      this.masterGain.connect(this.ctx.destination);
      this.masterGain.connect(this.delayNode);
      this.delayNode.connect(dampFilter);
      dampFilter.connect(this.feedbackGain);
      this.feedbackGain.connect(this.delayNode);
      dampFilter.connect(this.ctx.destination);
    }
    return true;
  }

  private ensureInit() {
    if (this.initialized || typeof window === 'undefined') return;
    this.initialized = true;

    const unlock = () => {
      if (!this.muted && !this.playing) {
        void this.startPlayback();
      }
    };

    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
  }

  private playFeltPianoNote(midi: number, durationSec: number, gainAmount: number) {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const freq = midiToFreq(midi);

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    osc1.type = 'triangle';
    osc2.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);
    osc2.frequency.setValueAtTime(freq * 2, now); // subtle octave shimmer

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1250, now);
    filter.frequency.exponentialRampToValueAtTime(420, now + durationSec);

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(gainAmount, now + 0.035);
    env.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    const osc2Gain = this.ctx.createGain();
    osc2Gain.gain.setValueAtTime(0.18, now);

    osc1.connect(filter);
    osc2.connect(osc2Gain);
    osc2Gain.connect(filter);
    filter.connect(env);
    env.connect(this.masterGain);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + durationSec + 0.08);
    osc2.stop(now + durationSec + 0.08);
  }

  private scheduleNextStep() {
    if (!this.playing || this.muted) return;
    const track = this.currentTrack;
    const stepMs = Math.round((60 / track.tempoBpm) * 1000);

    const chordIdx = Math.floor(this.stepIndex / 4) % track.chords.length;
    const beatInBar = this.stepIndex % 4;
    const chord = track.chords[chordIdx];

    // Play warm chord root/pad on downbeat
    if (beatInBar === 0) {
      chord.forEach((note, idx) => {
        window.setTimeout(() => {
          if (this.playing && !this.muted) {
            this.playFeltPianoNote(note, 3.6, 0.09);
          }
        }, idx * 45);
      });
    } else if (beatInBar === 2) {
      // Gentle midrange harmonic pulse
      this.playFeltPianoNote(chord[1], 2.4, 0.06);
    }

    // Sparse, meditative Minecraft melody note
    if (beatInBar === 0 || beatInBar === 2 || (this.stepIndex % 6 === 3)) {
      const melNote = track.melody[this.stepIndex % track.melody.length];
      this.playFeltPianoNote(melNote, 2.8, 0.11);
    }

    this.stepIndex += 1;
    this.stepTimer = window.setTimeout(() => this.scheduleNextStep(), stepMs);
  }

  public async startPlayback() {
    if (!this.ensureAudioContext() || !this.ctx || !this.masterGain) return;
    if (this.ctx.state === 'suspended') {
      try {
        await this.ctx.resume();
      } catch {
        return;
      }
    }

    this.playing = true;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
    // Smooth 350ms fade-in
    this.masterGain.gain.linearRampToValueAtTime(this.volume, now + 0.35);

    if (this.stepTimer !== null) {
      window.clearTimeout(this.stepTimer);
      this.stepTimer = null;
    }
    this.scheduleNextStep();
    this.notify();
  }

  private fadeOutAndPause() {
    if (this.stepTimer !== null) {
      window.clearTimeout(this.stepTimer);
      this.stepTimer = null;
    }
    this.playing = false;
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      // Smooth 240ms fade-out
      this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.24);
    }
    this.notify();
  }

  public toggleMute() {
    this.ensureInit();
    this.muted = !this.muted;
    try {
      localStorage.setItem(MUSIC_MUTED_KEY, String(this.muted));
    } catch {
      // ignore
    }

    if (this.muted) {
      this.fadeOutAndPause();
    } else {
      void this.startPlayback();
    }
  }

  public setVolume(v: number) {
    this.ensureInit();
    this.volume = Math.max(0.05, Math.min(1, v));
    try {
      localStorage.setItem(MUSIC_VOL_KEY, String(this.volume));
    } catch {
      // ignore
    }
    if (this.ctx && this.masterGain && !this.muted && this.playing) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.linearRampToValueAtTime(this.volume, now + 0.08);
    }
    this.notify();
  }

  public nextTrack() {
    this.ensureInit();
    this.trackIndex = (this.trackIndex + 1) % MINECRAFT_TRACKS.length;
    this.stepIndex = 0;
    try {
      localStorage.setItem(MUSIC_TRACK_KEY, String(this.trackIndex));
    } catch {
      // ignore
    }

    if (this.stepTimer !== null) {
      window.clearTimeout(this.stepTimer);
      this.stepTimer = null;
    }

    if (!this.muted) {
      if (this.ctx && this.masterGain) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(0.0001, now);
        this.masterGain.gain.linearRampToValueAtTime(this.volume, now + 0.35);
      }
      void this.startPlayback();
    } else {
      this.notify();
    }
  }
}

export const minecraftAudio = new MinecraftAudioController();
