import { useState } from 'react';
import {
  Plus,
  Trash2,
  CheckCircle2,
  Info,
  ArrowDownRight,
  ArrowUpRight,
  Minus,
  Target,
  Pencil,
} from 'lucide-react';
import {
  RealisticClockIcon,
  RealisticMoodFace,
  RealisticCalendarIcon,
} from '../components/RealisticIcons';
import DayEntryForm, { DayEntryFormData } from '../components/DayEntryForm';
import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import { AppState, DayEntry } from '../types';
import { useI18n } from '../i18n';
import { CORE_LOCALES } from '../locales/core';
import {
  addEntry,
  saveState,
  getScreenTimeDecimal,
  getAvgWellbeing,
  getAvgScreenTime,
  getWeeklyComparison,
  formatHoursMinutes,
  toLocalDateString,
  DEFAULT_DAILY_GOAL_MINUTES,
} from '../storage';

interface ProgressProps {
  state: AppState;
  setState: (s: AppState) => void;
}

type ViewMode = 'Woche' | 'Monat' | 'Jahr';

function prepareChartData(entries: DayEntry[], mode: ViewMode, dateLocale: string) {
  const today = new Date();
  let filtered: DayEntry[];

  if (mode === 'Woche') {
    const cutoff = new Date(today);
    cutoff.setDate(cutoff.getDate() - 6);
    const cutoffStr = toLocalDateString(cutoff);
    filtered = entries.filter((e) => e.date >= cutoffStr);
  } else if (mode === 'Monat') {
    const cutoff = new Date(today);
    cutoff.setDate(cutoff.getDate() - 29);
    const cutoffStr = toLocalDateString(cutoff);
    filtered = entries.filter((e) => e.date >= cutoffStr);
  } else {
    filtered = [...entries];
  }

  return filtered.map((e) => {
    const dec = getScreenTimeDecimal(e);
    const d = new Date(e.date + 'T00:00:00');
    return {
      label:
        mode === 'Woche'
          ? d.toLocaleDateString(dateLocale, { weekday: 'short' })
          : d.toLocaleDateString(dateLocale, { day: '2-digit', month: '2-digit' }),
      fullDate: e.date,
      screenTime: parseFloat(dec.toFixed(2)),
      screenHours: e.screenTimeHours,
      screenMinutes: e.screenTimeMinutes,
      wellbeing: e.wellbeing,
      note: e.note,
    };
  });
}

const CustomTooltip = ({ active, payload, label }: any) => {
  const { lang } = useI18n();
  const loc = CORE_LOCALES[lang].progress;
  const overviewLoc = CORE_LOCALES[lang].overview;
  if (!active || !payload?.length) return null;
  const data = payload[0]?.payload;

  return (
    <div
      className="rounded-xl p-3.5 border"
      style={{
        backgroundColor: 'var(--surface)',
        borderColor: 'var(--border-strong)',
        minWidth: '200px',
      }}
    >
      <div className="font-medium text-xs mb-2 tabular-nums" style={{ color: 'var(--ink-muted)' }}>
        {label} {data?.fullDate ? `· ${data.fullDate}` : ''}
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: 'var(--accent)' }} />
            <span style={{ color: 'var(--ink-secondary)' }}>{loc.legendScreen}</span>
          </div>
          <span className="font-medium tabular-nums" style={{ color: 'var(--ink)' }}>
            {data?.screenHours}h {String(data?.screenMinutes ?? 0).padStart(2, '0')}m
          </span>
        </div>

        <div className="flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: 'var(--warn)' }} />
            <span style={{ color: 'var(--ink-secondary)' }}>{overviewLoc.wellbeingAvg}</span>
          </div>
          <span className="font-medium tabular-nums" style={{ color: 'var(--warn)' }}>
            {data?.wellbeing} / 5
          </span>
        </div>

        {data?.note && (
          <div
            className="mt-2 pt-2 border-t text-xs"
            style={{ borderColor: 'var(--border-hairline)', color: 'var(--ink-secondary)' }}
          >
            „{data.note}“
          </div>
        )}
      </div>
    </div>
  );
};

export default function Progress({ state, setState }: ProgressProps) {
  const { lang, t } = useI18n();
  const loc = CORE_LOCALES[lang].progress;
  const dateLocale = lang === 'de' ? 'de-DE' : lang === 'ru' ? 'ru-RU' : lang === 'uk' ? 'uk-UA' : lang === 'ar' ? 'ar-EG' : 'tr-TR';
  const [viewMode, setViewMode] = useState<ViewMode>('Woche');
  const [showForm, setShowForm] = useState(false);
  const [editingEntry, setEditingEntry] = useState<DayEntry | null>(null);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [scrubIdx, setScrubIdx] = useState<number | null>(null);
  const [isScrubbing, setIsScrubbing] = useState(false);

  const goalMinutes = state.dailyGoalMinutes ?? DEFAULT_DAILY_GOAL_MINUTES;
  const goalHoursDecimal = parseFloat((goalMinutes / 60).toFixed(2));

  const chartData = prepareChartData(state.entries, viewMode, dateLocale);
  const activeScrubIdx =
    chartData.length === 0
      ? 0
      : Math.min(chartData.length - 1, scrubIdx ?? chartData.length - 1);
  const activePoint = chartData[activeScrubIdx] ?? null;
  const scrubPct =
    chartData.length > 1 ? (activeScrubIdx / (chartData.length - 1)) * 100 : 100;
  const last7 = state.entries.slice(-7);
  const avgW = getAvgWellbeing(last7);
  const avgS = getAvgScreenTime(last7);
  const comparison = getWeeklyComparison(state.entries);

  const showNotice = (msg: string) => {
    setSavedMsg(msg);
    setTimeout(() => setSavedMsg(null), 3200);
  };

  const handleSave = (data: DayEntryFormData) => {
    const updated = addEntry(state, data);
    saveState(updated);
    setState(updated);
    setShowForm(false);
    setEditingEntry(null);
    showNotice(loc.savedNotice);
  };

  const handleDelete = (id: string) => {
    const updated = { ...state, entries: state.entries.filter((e) => e.id !== id) };
    saveState(updated);
    setState(updated);
    showNotice(loc.deletedNotice);
  };

  const handleGoalChange = (minutes: number) => {
    const updated = { ...state, dailyGoalMinutes: minutes };
    saveState(updated);
    setState(updated);
  };

  return (
    <div className="fade-in space-y-6 pb-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="tag mb-2">{t('progress.tag')}</div>
          <h1 className="page-title">{t('progress.title')}</h1>
          <p className="page-subtitle">
            {t('progress.subtitle')}
          </p>
        </div>
        <button
          className="btn-primary self-start sm:self-auto"
          onClick={() => {
            setEditingEntry(null);
            setShowForm(!showForm);
          }}
        >
          <Plus size={17} />
          {t('progress.addBtn')}
        </button>
      </div>

      {savedMsg && (
        <div
          className="rounded-2xl px-4 py-3.5 text-sm font-semibold fade-in flex items-center gap-2.5 border"
          style={{
            backgroundColor: 'var(--accent-soft)',
            color: 'var(--ink)',
            borderColor: 'var(--accent)',
          }}
        >
          <CheckCircle2 size={16} /> {savedMsg}
        </div>
      )}

      {/* Add / Edit Entry Form */}
      {showForm && (
        <DayEntryForm
          title={loc.newEntryTitle}
          initialEntry={editingEntry}
          onSave={handleSave}
          onCancel={() => {
            setShowForm(false);
            setEditingEntry(null);
          }}
        />
      )}

      {/* Top Statistic Cards (Asymmetric editorial proportions) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Stat 1: Avg Screen Time */}
        <div className="card lg:col-span-5">
          <div className="flex items-center justify-between mb-3">
            <span className="stat-label">{t('progress.avgScreen')}</span>
            <div className="w-10 h-10 icon-badge">
              <RealisticClockIcon size={22} />
            </div>
          </div>
          <div className="stat-number">{avgS ? formatHoursMinutes(avgS) : '–'}</div>
          <div className="text-xs mt-1 font-medium" style={{ color: 'var(--ink-secondary)' }}>
            {loc.avg7DaysSub}
          </div>
        </div>

        {/* Stat 2: Avg Wellbeing */}
        <div className="card lg:col-span-4">
          <div className="flex items-center justify-between mb-3">
            <span className="stat-label">{t('progress.avgWellbeing')}</span>
            <div className="w-10 h-10 icon-badge-orange">
              <RealisticMoodFace level={Math.round(avgW) || 4} size={22} />
            </div>
          </div>
          <div className="stat-number" style={{ color: 'var(--warn)' }}>
            {avgW ? `${avgW.toFixed(1)} / 5` : '–'}
          </div>
          <div className="text-xs mt-1 font-medium flex items-center gap-1.5" style={{ color: 'var(--ink-secondary)' }}>
            <RealisticMoodFace level={Math.round(avgW) || 4} size={15} />
            <span>{loc.scaleSub}</span>
          </div>
        </div>

        {/* Stat 3: Change to previous week */}
        <div className="card lg:col-span-3">
          <div className="flex items-center justify-between mb-3">
            <span className="stat-label">{t('progress.weekChange')}</span>
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{
                backgroundColor: comparison.isLess ? 'var(--accent-soft)' : 'var(--warn-soft)',
                color: comparison.isLess ? 'var(--ink)' : 'var(--warn)',
              }}
            >
              {comparison.isLess ? (
                <ArrowDownRight size={18} strokeWidth={2.5} />
              ) : comparison.diffHours > 0 ? (
                <ArrowUpRight size={18} strokeWidth={2.5} />
              ) : (
                <Minus size={18} />
              )}
            </div>
          </div>
          <div className="stat-number" style={{ color: comparison.isLess ? 'var(--accent)' : 'var(--warn)' }}>
            {comparison.isLess ? '-' : comparison.diffHours > 0 ? '+' : ''}
            {Math.abs(comparison.diffHours)}h
          </div>
          <div className="text-xs mt-1 font-medium" style={{ color: 'var(--ink-secondary)' }}>
            {comparison.diffHours !== 0
              ? `${comparison.diffPercent}% ${comparison.isLess ? loc.lessThanPrev : loc.moreThanPrev} (${comparison.prevAvg}h)`
              : loc.sameAsPrev}
          </div>
        </div>
      </div>

      {/* Daily Screen-Time Goal Setting */}
      <div className="card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 icon-badge flex-shrink-0">
            <Target size={20} style={{ color: 'var(--ink)' }} />
          </div>
          <div>
            <div className="text-sm font-bold" style={{ color: 'var(--ink)' }}>
              {t('progress.goalTitle')}: {formatHoursMinutes(goalMinutes / 60)}
            </div>
            <div className="text-xs" style={{ color: 'var(--ink-secondary)' }}>
              {loc.goalHint}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 sm:w-64">
          <input
            type="range"
            min={60}
            max={360}
            step={15}
            value={goalMinutes}
            onChange={(e) => handleGoalChange(Number(e.target.value))}
            className="w-full accent-[var(--accent)] cursor-pointer"
            aria-label={loc.goalAria}
          />
        </div>
      </div>

      {/* Main Chart Card */}
      <div className="card">
        {/* Chart Header & Filter Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-lg font-bold" style={{ color: 'var(--ink)' }}>
              {t('progress.chartTitle')}
            </h2>
            <p className="text-xs mt-0.5" style={{ color: 'var(--ink-secondary)' }}>
              {loc.legendScreen} · {loc.legendWellbeing}
            </p>
          </div>

          {/* Time Filter Pills */}
          <div
            className="inline-flex p-1 rounded-2xl border self-start sm:self-auto"
            style={{
              backgroundColor: 'var(--raised)',
              borderColor: 'var(--border-hairline)',
            }}
          >
            {(['Woche', 'Monat', 'Jahr'] as ViewMode[]).map((mode) => {
              const isActive = viewMode === mode;
              return (
                <button
                  key={mode}
                  onClick={() => setViewMode(mode)}
                  className="px-4 py-1.5 rounded-xl text-xs font-bold transition-all duration-200"
                  style={{
                    backgroundColor: isActive ? 'var(--surface)' : 'transparent',
                    color: isActive ? 'var(--ink)' : 'var(--ink-secondary)',
                    boxShadow: isActive ? '0 2px 8px rgba(25, 75, 53, 0.08)' : 'none',
                  }}
                >
                  {mode === 'Woche' ? loc.viewWeek : mode === 'Monat' ? loc.viewMonth : loc.viewYear}
                </button>
              );
            })}
          </div>
        </div>

        {/* Legend */}
        <div
          className="flex flex-wrap items-center gap-6 mb-5 pb-3 border-b text-xs"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
          <div className="flex items-center gap-2">
            <span
              className="w-3.5 h-3.5 rounded-md"
              style={{
                backgroundColor: 'var(--accent)',
              }}
            />
            <span className="font-semibold" style={{ color: 'var(--ink)' }}>
              {loc.legendScreen}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="w-3.5 h-1 rounded-full" style={{ backgroundColor: 'var(--warn)' }} />
            <span className="font-semibold" style={{ color: 'var(--warn)' }}>
              {loc.legendWellbeing}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="w-4 border-t-2 border-dashed" style={{ borderColor: 'var(--ink)' }} />
            <span className="font-semibold" style={{ color: 'var(--ink-secondary)' }}>
              {loc.legendGoal} ({formatHoursMinutes(goalMinutes / 60)})
            </span>
          </div>

          <div className="text-[11px] ms-auto" style={{ color: 'var(--ink-muted)' }}>
            {chartData.length} {loc.pointsShown}
          </div>
        </div>

        {/* Chart View */}
        {chartData.length > 0 ? (
          <>
          <div className="w-full" style={{ height: 350 }}>
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={chartData} margin={{ top: 15, right: 15, left: -10, bottom: 5 }}>
                <defs><linearGradient id="screenTimeGradient" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="var(--chart-teal)"/><stop offset="100%" stopColor="var(--chart-blue)"/></linearGradient></defs>
                <CartesianGrid strokeDasharray="4 4" stroke="var(--border-hairline)" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: 'var(--ink-secondary)', fontWeight: 400 }}
                  axisLine={{ stroke: 'var(--border-strong)' }}
                  tickLine={false}
                />
                <YAxis
                  yAxisId="screen"
                  orientation="left"
                  width={42}
                  domain={[0, 'dataMax + 1']}
                  tick={{ fontSize: 11, fill: 'var(--ink-secondary)', fontWeight: 500 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(val) => `${val}h`}
                />
                <YAxis
                  yAxisId="wellbeing"
                  orientation="right"
                  width={30}
                  domain={[0, 5]}
                  ticks={[1, 2, 3, 4, 5]}
                  tick={{ fontSize: 11, fill: 'var(--warn)', fontWeight: 500 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(val) => `${val}`}
                />
                <Tooltip
                  content={<CustomTooltip />}
                  cursor={{ stroke: 'var(--accent)', strokeWidth: 1.5, strokeDasharray: '4 4' }}
                />
                {activePoint && (
                  <ReferenceLine
                    yAxisId="screen"
                    x={activePoint.label}
                    stroke="var(--accent)"
                    strokeWidth={1.5}
                    strokeOpacity={0.45}
                  />
                )}
                <ReferenceLine
                  yAxisId="screen"
                  y={goalHoursDecimal}
                  stroke="var(--ink)"
                  strokeDasharray="5 5"
                  strokeOpacity={0.35}
                />
                <Bar
                  yAxisId="screen"
                  dataKey="screenTime"
                  name="Bildschirmzeit"
                  fill="url(#screenTimeGradient)"
                  radius={[6, 6, 2, 2]}
                  maxBarSize={40}
                  isAnimationActive={true}
                  animationDuration={610}
                  animationEasing="ease-out"
                />
                <Line
                  yAxisId="wellbeing"
                  type="monotone"
                  dataKey="wellbeing"
                  name="Wohlbefinden"
                  stroke="var(--warn)"
                  strokeWidth={2.5}
                  isAnimationActive={true}
                  animationDuration={900}
                  animationEasing="ease-out"
                  dot={{
                    fill: 'var(--surface)',
                    stroke: 'var(--warn)',
                    strokeWidth: 2,
                    r: 4,
                  }}
                  activeDot={{
                    fill: 'var(--warn)',
                    stroke: 'var(--surface)',
                    strokeWidth: 2,
                    r: 6,
                  }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          {/* Smooth Chart Scrubber */}
          {chartData.length > 1 && activePoint && (
            <div
              className="mt-4 p-3.5 rounded-xl border space-y-2.5"
              style={{ backgroundColor: 'var(--raised)', borderColor: 'var(--border-hairline)' }}
            >
              <div className="relative h-6 flex items-center select-none">
                <div
                  className="w-full h-2 rounded-full overflow-hidden"
                  style={{ backgroundColor: 'var(--border-strong)' }}
                >
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${scrubPct}%`,
                      backgroundColor: 'var(--accent)',
                      transition: isScrubbing
                        ? 'none'
                        : 'width 280ms cubic-bezier(0.22, 1, 0.36, 1)',
                    }}
                  />
                </div>
                <div
                  className="absolute top-1/2 w-4 h-4 rounded-full border-2 pointer-events-none"
                  style={{
                    left: `${scrubPct}%`,
                    backgroundColor: 'var(--surface)',
                    borderColor: 'var(--accent)',
                    transform: `translate(-50%, -50%) scale(${isScrubbing ? 1.18 : 1})`,
                    transition: isScrubbing
                      ? 'transform 120ms cubic-bezier(0.22, 1, 0.36, 1)'
                      : 'left 280ms cubic-bezier(0.22, 1, 0.36, 1), transform 150ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                />
                <input
                  type="range"
                  min={0}
                  max={chartData.length - 1}
                  step={1}
                  value={activeScrubIdx}
                  onPointerDown={() => setIsScrubbing(true)}
                  onPointerUp={() => setIsScrubbing(false)}
                  onPointerCancel={() => setIsScrubbing(false)}
                  onBlur={() => setIsScrubbing(false)}
                  onChange={(e) => setScrubIdx(Number(e.target.value))}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer m-0"
                  aria-label={loc.selectedDayAria}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="font-semibold" style={{ color: 'var(--ink)' }}>
                    {new Date(activePoint.fullDate).toLocaleDateString(dateLocale, { day: '2-digit', month: '2-digit', year: 'numeric' })}
                  </span>
                  <span className="tabular-nums font-medium" style={{ color: 'var(--accent)' }}>
                    {activePoint.screenHours}h {String(activePoint.screenMinutes).padStart(2, '0')}m
                  </span>
                  <span className="tabular-nums font-medium" style={{ color: 'var(--warn)' }}>
                    {activePoint.wellbeing} / 5
                  </span>
                </div>
                {activePoint.note && (
                  <span className="text-sm" style={{ color: 'var(--ink)' }}>
                    {activePoint.note}
                  </span>
                )}
              </div>
            </div>
          )}
        </>
        ) : (
          <div className="text-center py-16">
            <div className="w-12 h-12 icon-badge mx-auto mb-3">
              <RealisticCalendarIcon size={26} />
            </div>
            <h4 className="font-bold text-sm" style={{ color: 'var(--ink)' }}>
              {loc.noEntriesTitle}
            </h4>
            <p className="text-xs mt-1" style={{ color: 'var(--ink-secondary)' }}>
              {loc.noEntriesSub}
            </p>
            <button className="btn-primary mt-4 text-xs py-2 px-4" onClick={() => setShowForm(true)}>
              <Plus size={14} /> {loc.logNow}
            </button>
          </div>
        )}

        {/* Compact neutrality note */}
        <div
          className="mt-4 px-3.5 py-2.5 rounded-xl flex items-center gap-2.5 text-xs border"
          style={{ backgroundColor: 'var(--raised)', borderColor: 'var(--border-hairline)', color: 'var(--ink-secondary)' }}
        >
          <Info size={15} className="flex-shrink-0" style={{ color: 'var(--accent)' }} />
          <span>{loc.neutralNote}</span>
        </div>
      </div>

      {/* History / Entries List */}
      <div className="card">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div>
            <div className="flex items-center gap-2.5">
              <h3 className="text-base font-medium" style={{ color: 'var(--ink)' }}>
                {t('progress.historyTitle')}
              </h3>
              <span className="tag tabular-nums">
                {state.entries.length} {state.entries.length === 1 ? loc.entrySingle : loc.entryPlural}
              </span>
            </div>
            <p className="text-xs mt-0.5" style={{ color: 'var(--ink-secondary)' }}>
              {loc.historySub}
            </p>
          </div>
        </div>

        {state.entries.length > 0 ? (
          <div className="space-y-2.5">
            {[...state.entries].reverse().map((entry) => (
              <div
                key={entry.id}
                className="flex items-center justify-between gap-3 p-3.5 rounded-xl border transition-colors"
                style={{
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--border-hairline)',
                }}
              >
                <div className="flex items-center gap-3.5 flex-1 min-w-0">
                  <div className="w-10 h-10 icon-badge flex-shrink-0">
                    <RealisticMoodFace level={entry.wellbeing} size={23} />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="font-semibold text-base" style={{ color: 'var(--ink)' }}>
                        {new Date(entry.date).toLocaleDateString(dateLocale, { day: '2-digit', month: '2-digit', year: 'numeric' })}
                      </span>
                      <span
                        className="text-xs font-semibold px-2.5 py-0.5 rounded-md tabular-nums"
                        style={{
                          backgroundColor: 'var(--accent-soft)',
                          color: 'var(--ink)',
                        }}
                      >
                        {entry.screenTimeHours}h {String(entry.screenTimeMinutes).padStart(2, '0')}m
                      </span>
                      <span
                        className="text-xs font-semibold px-2.5 py-0.5 rounded-md tabular-nums"
                        style={{
                          backgroundColor: 'var(--warn-soft)',
                          color: 'var(--warn)',
                        }}
                      >
                        {entry.wellbeing} / 5
                      </span>
                    </div>

                    {entry.note && (
                      <p className="text-sm mt-1.5" style={{ color: 'var(--ink)' }}>
                        {entry.note}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1 flex-shrink-0">
                  <button
                    onClick={() => {
                      setEditingEntry(entry);
                      setShowForm(true);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="p-2 rounded-lg transition-colors hover:bg-[var(--raised)]"
                    style={{ color: 'var(--ink-secondary)' }}
                    title={loc.editAria}
                    aria-label={loc.editAria}
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    onClick={() => handleDelete(entry.id)}
                    className="p-2 rounded-lg transition-colors hover:bg-[var(--danger-soft)]"
                    style={{ color: 'var(--ink-secondary)' }}
                    title={loc.deleteAria}
                    aria-label={loc.deleteAria}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-6 text-xs" style={{ color: 'var(--ink-secondary)' }}>
            {loc.emptyHistory}
          </div>
        )}
      </div>
    </div>
  );
}
