import { useState } from 'react';
import { Minus, Plus, Clock } from 'lucide-react';
import { RealisticMoodFace } from './RealisticIcons';
import { DayEntry } from '../types';
import { getTodayString } from '../storage';
import { useI18n } from '../i18n';
import { CORE_LOCALES } from '../locales/core';
import { detectMoodFromText, emitMoodVibe } from '../mood';

export interface DayEntryFormData {
  date: string;
  screenTimeHours: number;
  screenTimeMinutes: number;
  wellbeing: number;
  note: string;
}

interface DayEntryFormProps {
  title?: string;
  initialEntry?: DayEntry | null;
  onSave: (data: DayEntryFormData) => void;
  onCancel: () => void;
}

export default function DayEntryForm({
  title,
  initialEntry,
  onSave,
  onCancel,
}: DayEntryFormProps) {
  const { lang, t } = useI18n();
  const loc = CORE_LOCALES[lang].form;
  const todayStr = getTodayString();
  const [form, setForm] = useState<DayEntryFormData>(() => ({
    date: initialEntry?.date ?? todayStr,
    screenTimeHours: initialEntry?.screenTimeHours ?? 2,
    screenTimeMinutes: initialEntry?.screenTimeMinutes ?? 15,
    wellbeing: initialEntry?.wellbeing ?? 4,
    note: initialEntry?.note ?? '',
  }));
  const [isDragging, setIsDragging] = useState(false);
  const [isMoodDragging, setIsMoodDragging] = useState(false);

  const totalMinutes = form.screenTimeHours * 60 + form.screenTimeMinutes;
  const maxSliderMinutes = 12 * 60;
  const sliderPct = Math.min(100, Math.max(0, (totalMinutes / maxSliderMinutes) * 100));
  const moodPct = Math.min(100, Math.max(0, ((form.wellbeing - 1) / 4) * 100));

  const moodLabels = loc.moodLabels;
  const roundedMood = Math.min(5, Math.max(1, Math.round(form.wellbeing)));

  const setTotalMinutes = (mins: number) => {
    const clamped = Math.max(0, Math.min(15 * 60 + 45, mins));
    setForm((f) => ({
      ...f,
      screenTimeHours: Math.floor(clamped / 60),
      screenTimeMinutes: clamped % 60,
    }));
  };

  // Animated clock hand angles
  const minuteAngle = (form.screenTimeMinutes / 60) * 360;
  const hourAngle = ((form.screenTimeHours % 12) / 12) * 360 + (form.screenTimeMinutes / 60) * 30;

  return (
    <div className="card fade-in">
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-base font-medium" style={{ color: 'var(--ink)' }}>
          {initialEntry ? t('form.editTitle') : (title ?? t('form.newTitle'))}
        </h3>
        <button
          type="button"
          onClick={onCancel}
          className="text-xs font-medium px-2.5 py-1 rounded-md hover:bg-[#f0eee8] transition-colors"
          style={{ color: 'var(--ink-secondary)' }}
        >
          {t('form.cancel')}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {/* Interactive Animated Time Picker */}
        <div
          className="sm:col-span-2 p-4 rounded-xl border"
          style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border-hairline)' }}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              {/* Animated Analog Clock Dial */}
              <div
                className="w-14 h-14 rounded-full border flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border-strong)' }}
              >
                <svg width="44" height="44" viewBox="0 0 44 44" aria-hidden="true">
                  <circle cx="22" cy="22" r="19" fill="none" stroke="var(--border-strong)" strokeWidth="1.5" />
                  {/* Hour hand */}
                  <line
                    x1="22"
                    y1="22"
                    x2="22"
                    y2="12"
                    stroke="var(--ink)"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    style={{
                      transformOrigin: '22px 22px',
                      transform: `rotate(${hourAngle}deg)`,
                      transition: 'transform 280ms cubic-bezier(0.22, 1, 0.36, 1)',
                    }}
                  />
                  {/* Minute hand */}
                  <line
                    x1="22"
                    y1="22"
                    x2="22"
                    y2="7"
                    stroke="var(--accent)"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    style={{
                      transformOrigin: '22px 22px',
                      transform: `rotate(${minuteAngle}deg)`,
                      transition: 'transform 280ms cubic-bezier(0.22, 1, 0.36, 1)',
                    }}
                  />
                  <circle cx="22" cy="22" r="2.4" fill="var(--accent)" />
                </svg>
              </div>

              <div>
                <div className="flex items-center gap-1.5 text-xs font-medium" style={{ color: 'var(--ink-secondary)' }}>
                  <Clock size={13} strokeWidth={1.5} />
                  <span>{t('form.screenTime')}</span>
                </div>
                <div className="text-2xl font-medium tabular-nums mt-0.5" style={{ color: 'var(--ink)' }}>
                  {form.screenTimeHours}{loc.hoursSuffix} {String(form.screenTimeMinutes).padStart(2, '0')}{loc.minutesSuffix}
                </div>
              </div>
            </div>

            {/* Stepper (-15m / +15m) */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setTotalMinutes(totalMinutes - 15)}
                disabled={totalMinutes <= 0}
                className="btn-secondary px-3 h-8 tabular-nums"
                aria-label={loc.minus15Aria}
              >
                <Minus size={14} strokeWidth={1.75} />
                <span>15{loc.minutesSuffix}</span>
              </button>
              <button
                type="button"
                onClick={() => setTotalMinutes(totalMinutes + 15)}
                disabled={totalMinutes >= 15 * 60 + 45}
                className="btn-secondary px-3 h-8 tabular-nums"
                aria-label={loc.plus15Aria}
              >
                <Plus size={14} strokeWidth={1.75} />
                <span>15{loc.minutesSuffix}</span>
              </button>
            </div>
          </div>

          {/* Custom Smooth Animated Range Slider */}
          <div className="mt-4">
            <div className="relative h-6 flex items-center select-none group">
              {/* Background Track */}
              <div
                className="w-full h-2 rounded-full overflow-hidden"
                style={{ backgroundColor: 'var(--border-strong)' }}
              >
                {/* Animated Fill */}
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${sliderPct}%`,
                    backgroundColor: 'var(--accent)',
                    transition: isDragging
                      ? 'none'
                      : 'width 280ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                />
              </div>

              {/* Animated Thumb */}
              <div
                className="absolute top-1/2 w-4 h-4 rounded-full border-2 pointer-events-none"
                style={{
                  left: `${sliderPct}%`,
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--accent)',
                  transform: `translate(-50%, -50%) scale(${isDragging ? 1.18 : 1})`,
                  transition: isDragging
                    ? 'transform 120ms cubic-bezier(0.22, 1, 0.36, 1)'
                    : 'left 280ms cubic-bezier(0.22, 1, 0.36, 1), transform 150ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              />

              {/* Accessible Invisible Native Range Input */}
              <input
                type="range"
                min={0}
                max={maxSliderMinutes}
                step={15}
                value={Math.min(maxSliderMinutes, totalMinutes)}
                onPointerDown={() => setIsDragging(true)}
                onPointerUp={() => setIsDragging(false)}
                onPointerCancel={() => setIsDragging(false)}
                onBlur={() => setIsDragging(false)}
                onChange={(e) => setTotalMinutes(Number(e.target.value))}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer m-0"
                aria-label={loc.screenTimeAria}
              />
            </div>
            <div className="flex justify-between text-[11px] tabular-nums mt-1" style={{ color: 'var(--ink-muted)' }}>
              <span>0{loc.hoursSuffix}</span>
              <span>3{loc.hoursSuffix}</span>
              <span>6{loc.hoursSuffix}</span>
              <span>9{loc.hoursSuffix}</span>
              <span>12{loc.hoursSuffix}+</span>
            </div>
          </div>
        </div>

        <div>
          <label className="label">{loc.dateLabel}</label>
          <input
            type="date"
            className="input-field"
            value={form.date}
            max={todayStr}
            onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="label mb-0">{loc.wellbeingRangeLabel}</label>
            <div className="flex items-center gap-1.5 text-xs font-medium tabular-nums" style={{ color: 'var(--ink)' }}>
              <RealisticMoodFace level={roundedMood} size={16} />
              <span>{form.wellbeing.toFixed(1)} / 5</span>
              <span style={{ color: 'var(--ink-muted)' }}>· {moodLabels[roundedMood]}</span>
            </div>
          </div>

          <div
            className="p-3 rounded-lg border"
            style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border-hairline)' }}
          >
            <div className="relative h-6 flex items-center select-none">
              <div
                className="w-full h-2 rounded-full overflow-hidden"
                style={{ backgroundColor: 'var(--border-strong)' }}
              >
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${moodPct}%`,
                    backgroundColor: 'var(--warn)',
                    transition: isMoodDragging
                      ? 'none'
                      : 'width 280ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                />
              </div>

              <div
                className="absolute top-1/2 w-4 h-4 rounded-full border-2 pointer-events-none"
                style={{
                  left: `${moodPct}%`,
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--warn)',
                  transform: `translate(-50%, -50%) scale(${isMoodDragging ? 1.18 : 1})`,
                  transition: isMoodDragging
                    ? 'transform 120ms cubic-bezier(0.22, 1, 0.36, 1)'
                    : 'left 280ms cubic-bezier(0.22, 1, 0.36, 1), transform 150ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              />

              <input
                type="range"
                min={1}
                max={5}
                step={0.1}
                value={form.wellbeing}
                onPointerDown={() => setIsMoodDragging(true)}
                onPointerUp={() => setIsMoodDragging(false)}
                onPointerCancel={() => setIsMoodDragging(false)}
                onBlur={() => setIsMoodDragging(false)}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  setForm((f) => ({ ...f, wellbeing: val }));
                }}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer m-0"
                aria-label={loc.wellbeingAria}
              />
            </div>

            <div className="flex justify-between mt-1">
              {[1, 2, 3, 4, 5].map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, wellbeing: v }))}
                  className="text-[11px] tabular-nums px-1 rounded hover:bg-[#eae8e1] transition-colors"
                  style={{
                    color: Math.abs(form.wellbeing - v) < 0.05 ? 'var(--ink)' : '#727a74',
                    fontWeight: Math.abs(form.wellbeing - v) < 0.05 ? 600 : 400,
                  }}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="sm:col-span-2">
          <label className="label">{loc.noteLabel}</label>
          <input
            type="text"
            className="input-field"
            placeholder={loc.notePlaceholder}
            value={form.note}
            onChange={(e) => {
              const val = e.target.value;
              setForm((f) => ({ ...f, note: val }));
            }}
          />
        </div>
      </div>

      <div className="flex gap-2.5 mt-5 pt-4 border-t" style={{ borderColor: 'var(--border-hairline)' }}>
        <button
          type="button"
          className="btn-primary"
          onClick={() => {
            const noteVibe = detectMoodFromText(form.note);
            if (noteVibe !== 'neutral') {
              emitMoodVibe(noteVibe);
            } else if (form.wellbeing <= 2.1) {
              emitMoodVibe('bad');
            } else if (form.wellbeing >= 4.1) {
              emitMoodVibe('good');
            } else {
              emitMoodVibe('neutral');
            }
            onSave(form);
          }}
        >
          {t('form.save')}
        </button>
        <button type="button" className="btn-secondary" onClick={onCancel}>
          {t('form.cancel')}
        </button>
      </div>
    </div>
  );
}
