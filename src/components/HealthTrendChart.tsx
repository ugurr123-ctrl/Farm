import { useState } from 'react';
import { AppLanguage, FamilyMember, VitalRecord, VitalType } from '../types/famivelle';
import { getStrings } from '../utils/i18n';
import { getExtendedStrings } from '../utils/i18nExtended';

export const VITAL_META: Record<
  VitalType,
  {
    label: string;
    shortLabel: string;
    defaultUnit: string;
    placeholder: string;
    contextPlaceholder: string;
  }
> = {
  blood_pressure: {
    label: 'Blood Pressure',
    shortLabel: 'BP',
    defaultUnit: 'mmHg',
    placeholder: '122',
    contextPlaceholder: 'e.g. Morning sitting',
  },
  blood_glucose: {
    label: 'Blood Glucose',
    shortLabel: 'Glucose',
    defaultUnit: 'mg/dL',
    placeholder: '96',
    contextPlaceholder: 'e.g. Fasting, 2 hrs after meal',
  },
  heart_rate: {
    label: 'Heart Rate',
    shortLabel: 'Heart Rate',
    defaultUnit: 'bpm',
    placeholder: '68',
    contextPlaceholder: 'e.g. Resting, After walk',
  },
  weight: {
    label: 'Weight',
    shortLabel: 'Weight',
    defaultUnit: 'lbs',
    placeholder: '145.0',
    contextPlaceholder: 'e.g. Morning log',
  },
  temperature: {
    label: 'Temperature',
    shortLabel: 'Temp',
    defaultUnit: '°F',
    placeholder: '98.4',
    contextPlaceholder: 'e.g. Oral reading, Forehead scan',
  },
};

export function formatVitalValue(record: VitalRecord): string {
  if (record.type === 'blood_pressure' && record.secondaryValue !== undefined) {
    return `${record.value}/${record.secondaryValue}`;
  }
  return String(record.value);
}

function formatShortDate(iso: string, locale: string): string {
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  const parsed = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleDateString(locale, { month: 'short', day: 'numeric' });
}

interface HealthTrendChartProps {
  vitalType: VitalType;
  records: VitalRecord[];
  members: FamilyMember[];
  language?: AppLanguage;
}

export function HealthTrendChart({
  vitalType,
  records,
  members,
  language = 'en',
}: HealthTrendChartProps) {
  const strings = getStrings(language);
  const ext = getExtendedStrings(language);
  const vitalLabel = strings.vitals[vitalType];

  // Sort chronologically (oldest -> newest), keep latest 10 points for clean mobile legibility
  const points = [...records]
    .filter((r) => r.type === vitalType)
    .sort((a, b) => a.date.localeCompare(b.date) || a.timeLabel.localeCompare(b.timeLabel))
    .slice(-10);

  const [selectedId, setSelectedId] = useState<string | null>(null);

  if (points.length === 0) {
    return (
      <div className="p-5 rounded-[22px] bg-[#FFF7F2] dark:bg-[#1B1517] border border-[#302629]/8 dark:border-white/10 text-center">
        <p className="text-xs font-medium text-[#6A5B60] dark:text-[#D2C0C5]">
          {ext.noChartEntries(vitalLabel)}
        </p>
      </div>
    );
  }

  const activePoint =
    points.find((p) => p.id === selectedId) ?? points[points.length - 1];
  const activeMember = members.find((m) => m.id === activePoint.memberId);
  const isBP = vitalType === 'blood_pressure';

  const allValues = points.flatMap((p) =>
    isBP && p.secondaryValue !== undefined
      ? [p.value, p.secondaryValue]
      : [p.value]
  );

  const rawMin = Math.min(...allValues);
  const rawMax = Math.max(...allValues);
  const span = Math.max(rawMax - rawMin, isBP ? 20 : vitalType === 'temperature' ? 1.5 : 8);
  const yMin = rawMin - span * 0.2;
  const yMax = rawMax + span * 0.2;
  const yRange = Math.max(yMax - yMin, 1);

  const width = 340;
  const height = 148;
  const padLeft = 34;
  const padRight = 16;
  const padTop = 16;
  const padBottom = 26;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const getX = (index: number) => {
    if (points.length === 1) return padLeft + plotW / 2;
    return padLeft + (index / (points.length - 1)) * plotW;
  };

  const getY = (val: number) =>
    padTop + plotH - ((val - yMin) / yRange) * plotH;

  const primaryLine = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(p.value).toFixed(1)}`)
    .join(' ');

  const secondaryLine = isBP
    ? points
        .map((p, i) =>
          `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(
            p.secondaryValue ?? p.value
          ).toFixed(1)}`
        )
        .join(' ')
    : '';

  const areaPath =
    points.length > 1
      ? `${primaryLine} L ${getX(points.length - 1).toFixed(1)} ${(
          padTop + plotH
        ).toFixed(1)} L ${getX(0).toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`
      : '';

  const gridTicks = [rawMax, (rawMax + rawMin) / 2, rawMin];

  return (
    <div className="p-4 rounded-[22px] bg-[#FFF7F2] dark:bg-[#1B1517] border border-[#302629]/8 dark:border-white/10">
      {/* Selected Point Summary Header */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold text-[#6A5B60] dark:text-[#D2C0C5]">
            {activeMember?.name ?? strings.tabs.family} ·{' '}
            {formatShortDate(activePoint.date, strings.locale)} ·{' '}
            {activePoint.timeLabel}
          </p>
          <p className="font-display text-2xl font-semibold text-[#302629] dark:text-[#FFF6F1] tabular-nums leading-tight mt-0.5">
            {formatVitalValue(activePoint)}{' '}
            <span className="text-xs font-sans font-medium text-[#6A5B60] dark:text-[#D2C0C5]">
              {activePoint.unit}
            </span>
          </p>
          {activePoint.context && (
            <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] mt-0.5 truncate">
              {activePoint.context}
            </p>
          )}
        </div>

        {isBP && (
          <div className="flex flex-col items-end gap-1 text-[11px] text-[#6A5B60] dark:text-[#D2C0C5] shrink-0">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-0.5 rounded-full bg-[#D95765]" />
              {ext.systolic}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-0.5 rounded-full bg-[#F28B83]" />
              {ext.diastolic}
            </span>
          </div>
        )}
      </div>

      {/* Responsive SVG Chart */}
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-36 overflow-visible select-none"
        role="img"
        aria-label={vitalLabel}
      >
        <defs>
          <linearGradient id={`grad-${vitalType}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#D95765" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#D95765" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {/* Horizontal Gridlines & Labels */}
        {gridTicks.map((tick, idx) => {
          const y = getY(tick);
          return (
            <g key={idx}>
              <line
                x1={padLeft}
                x2={width - padRight}
                y1={y}
                y2={y}
                stroke="currentColor"
                className="text-[#302629]/10 dark:text-white/12"
                strokeDasharray="3 3"
              />
              <text
                x={padLeft - 6}
                y={y + 3.5}
                textAnchor="end"
                className="fill-[#6A5B60] dark:fill-[#D2C0C5] text-[9px] tabular-nums"
              >
                {vitalType === 'temperature' || vitalType === 'weight'
                  ? tick.toFixed(1)
                  : Math.round(tick)}
              </text>
            </g>
          );
        })}

        {/* Soft Area Fill */}
        {areaPath && (
          <path d={areaPath} fill={`url(#grad-${vitalType})`} />
        )}

        {/* Secondary Line (Diastolic) */}
        {isBP && points.length > 1 && (
          <path
            d={secondaryLine}
            fill="none"
            stroke="#F28B83"
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="4 3"
          />
        )}

        {/* Primary Line */}
        {points.length > 1 && (
          <path
            d={primaryLine}
            fill="none"
            stroke="#D95765"
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* Interactive Data Points */}
        {points.map((point, idx) => {
          const cx = getX(idx);
          const cy = getY(point.value);
          const isSelected = point.id === activePoint.id;
          const showDateLabel =
            points.length <= 5 ||
            idx === 0 ||
            idx === points.length - 1 ||
            idx === Math.floor(points.length / 2);

          return (
            <g
              key={point.id}
              onClick={() => setSelectedId(point.id)}
              className="cursor-pointer"
            >
              {/* Invisible generous touch target */}
              <circle cx={cx} cy={cy} r={16} fill="transparent" />

              {isBP && point.secondaryValue !== undefined && (
                <circle
                  cx={cx}
                  cy={getY(point.secondaryValue)}
                  r={isSelected ? 4.5 : 3.2}
                  fill="#F28B83"
                  stroke="white"
                  strokeWidth={1.5}
                />
              )}

              <circle
                cx={cx}
                cy={cy}
                r={isSelected ? 5.5 : 3.8}
                fill={isSelected ? '#D95765' : '#FFF7F2'}
                stroke="#D95765"
                strokeWidth={2.2}
              />

              {showDateLabel && (
                <text
                  x={cx}
                  y={height - 6}
                  textAnchor="middle"
                  className="fill-[#6A5B60] dark:fill-[#D2C0C5] text-[9px] tabular-nums"
                >
                  {formatShortDate(point.date, strings.locale)}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      <p className="text-[11px] text-[#6A5B60] dark:text-[#D2C0C5] mt-1">
        {ext.chartTapHint}
      </p>
    </div>
  );
}
