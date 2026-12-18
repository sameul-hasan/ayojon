import React, { useId } from "react";
import { TrendingUp } from "lucide-react";

export interface TrendPoint {
  label: string;
  value: number;
}

export interface SapphireTrendChartProps {
  title: string;
  subtitle?: string;
  badgeLabel?: string;
  points: TrendPoint[];
  valueFormatter?: (v: number) => string;
}

export function SapphireTrendChart({
  title,
  subtitle,
  badgeLabel,
  points,
  valueFormatter = (v) => v.toLocaleString(),
}: SapphireTrendChartProps) {
  const uid = useId().replace(/:/g, "");
  const gradId = `sapphire-area-${uid}`;
  const safePoints =
    points.length >= 2
      ? points
      : [
          { label: "Start", value: points[0]?.value ?? 0 },
          { label: "Current", value: points[0]?.value ?? 0 },
        ];

  const W = 680;
  const H = 200;
  const padX = 28;
  const padTop = 20;
  const padBottom = 28;
  const plotW = W - padX * 2;
  const plotH = H - padTop - padBottom;

  const maxVal = Math.max(1, ...safePoints.map((p) => p.value));
  const coords = safePoints.map((p, i) => {
    const x = padX + (i / (safePoints.length - 1)) * plotW;
    const y = padTop + plotH - (p.value / maxVal) * plotH;
    return { x, y, ...p };
  });

  const linePath = coords.map((c, i) => `${i === 0 ? "M" : "L"} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(" ");
  const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`;

  return (
    <div className="rounded-card border border-line bg-surface p-5 shadow-card space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          <h3 className="text-sm font-bold text-ink flex items-center gap-2">
            <TrendingUp className="size-4 text-brand-600" />
            <span>{title}</span>
          </h3>
          {subtitle && <p className="text-xs text-ink-muted">{subtitle}</p>}
        </div>
        {badgeLabel && (
          <span className="inline-flex items-center rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 tabular-nums dark:text-brand-500">
            {badgeLabel}
          </span>
        )}
      </div>

      <div className="w-full overflow-hidden">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-44 sm:h-48 overflow-visible" role="img" aria-label={title}>
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#60A5FA" stopOpacity="0.32" />
              <stop offset="65%" stopColor="#3B82F6" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#3B82F6" stopOpacity="0" />
            </linearGradient>
          </defs>

          {[0.25, 0.5, 0.75, 1].map((ratio) => {
            const y = padTop + plotH * (1 - ratio);
            return (
              <line
                key={ratio}
                x1={padX}
                y1={y}
                x2={W - padX}
                y2={y}
                stroke="var(--color-line)"
                strokeDasharray="4 4"
                strokeWidth="1"
              />
            );
          })}

          <path d={areaPath} fill={`url(#${gradId})`} />
          <path d={linePath} fill="none" stroke="#3B82F6" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

          {coords.map((c, idx) => (
            <g key={`${c.label}-${idx}`}>
              <circle cx={c.x} cy={c.y} r="4.5" fill="#3B82F6" stroke="var(--color-surface)" strokeWidth="2">
                <title>{`${c.label}: ${valueFormatter(c.value)}`}</title>
              </circle>
              <text
                x={c.x}
                y={H - 6}
                textAnchor="middle"
                fill="var(--color-ink-muted)"
                fontSize="11"
                fontFamily="var(--font-sans)"
              >
                {c.label.length > 12 ? `${c.label.slice(0, 11)}…` : c.label}
              </text>
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}
