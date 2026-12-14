import React from 'react';
import type { BatteryCondition } from '../ml/types.ts';
import { getConditionMeta } from '../utils/formatters.ts';

export const SattvaLogoMark: React.FC<{ size?: number; className?: string }> = ({
  size = 40,
  className = '',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-label="SATTVA Logo"
  >
    {/* Deep Forest Shield / Battery Frame */}
    <rect
      x="14"
      y="10"
      width="36"
      height="46"
      rx="8"
      fill="#102D27"
      stroke="#D5B66F"
      strokeWidth="2.2"
    />
    {/* Battery Terminal Cap */}
    <rect x="25" y="5" width="14" height="5" rx="2" fill="#D5B66F" />
    {/* Inner Emerald Core */}
    <rect
      x="19"
      y="15"
      width="26"
      height="36"
      rx="4.5"
      fill="#176B52"
      fillOpacity="0.35"
    />
    {/* Botanical Leaf + Intelligent Circuit Stem */}
    <path
      d="M32 45C32 34 39 26 42 22C33 23 24 29 24 38C24 41.5 27.5 44.5 32 45Z"
      fill="#218565"
      stroke="#D5B66F"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <path
      d="M32 45L32 29"
      stroke="#FAF9F4"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <circle cx="32" cy="24" r="2.2" fill="#D5B66F" />
    <circle cx="26" cy="34" r="1.4" fill="#B8D6C3" />
    <circle cx="37.5" cy="31" r="1.4" fill="#B8D6C3" />
  </svg>
);

export const BatteryHealthGauge: React.FC<{
  percentage: number;
  condition: BatteryCondition;
}> = ({ percentage, condition }) => {
  const clamped = Math.min(100, Math.max(0, percentage));
  const meta = getConditionMeta(condition);
  const radius = 78;
  const circumference = Math.PI * radius; // Semi-circle gauge
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-52 h-32 flex items-end justify-center">
        <svg viewBox="0 0 200 115" className="w-full h-full overflow-visible">
          {/* Background Arc */}
          <path
            d="M 22 100 A 78 78 0 0 1 178 100"
            fill="none"
            stroke="currentColor"
            strokeWidth="14"
            strokeLinecap="round"
            className="text-[#DCE9DF] dark:text-[#1E493F]"
          />
          {/* Progress Arc */}
          <path
            d="M 22 100 A 78 78 0 0 1 178 100"
            fill="none"
            stroke={meta.accentHex}
            strokeWidth="14"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 0.55s cubic-bezier(0.16, 1, 0.3, 1)' }}
          />
          {/* Gold Threshold Ticks at 70%, 80%, 90% */}
          {[70, 80, 90].map((tick) => {
            const angle = Math.PI - (tick / 100) * Math.PI;
            const x1 = 100 + 66 * Math.cos(angle);
            const y1 = 100 - 66 * Math.sin(angle);
            const x2 = 100 + 90 * Math.cos(angle);
            const y2 = 100 - 90 * Math.sin(angle);
            return (
              <line
                key={tick}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="#D5B66F"
                strokeWidth="1.5"
                strokeOpacity="0.8"
              />
            );
          })}
        </svg>
        <div className="absolute bottom-1 flex flex-col items-center text-center">
          <span className="font-mono text-4xl font-bold tracking-tight text-[var(--sattva-primary)] tabular-nums">
            {clamped.toFixed(1)}%
          </span>
          <span className={`text-xs font-semibold tracking-wide uppercase mt-0.5 ${meta.textClass}`}>
            {meta.label} · {meta.rangeLabel}
          </span>
        </div>
      </div>

      {/* Horizontal Battery Cell Visual Indicator */}
      <div className="mt-4 flex items-center gap-1.5">
        <div className="w-44 h-7 rounded-lg border border-[var(--sattva-border)] p-1 bg-[var(--sattva-surface-alt)] flex items-center">
          <div
            className="h-full rounded-sm transition-all duration-500"
            style={{
              width: `${clamped}%`,
              backgroundColor: meta.accentHex,
            }}
          />
        </div>
        <div className="w-1.5 h-3.5 rounded-r-sm bg-[#D5B66F]" />
      </div>
    </div>
  );
};
