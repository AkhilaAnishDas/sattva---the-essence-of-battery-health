import React, { useMemo, useState } from 'react';

export interface LineSeries {
  id: string;
  label: string;
  color: string;
  dashed?: boolean;
  data: Array<{ x: number; y: number }>;
}

export const InteractiveLineChart: React.FC<{
  series: LineSeries[];
  xLabel: string;
  yLabel: string;
  xMin?: number;
  xMax?: number;
  yMin?: number;
  yMax?: number;
  highlightX?: number;
  height?: number;
}> = ({
  series,
  xLabel,
  yLabel,
  xMin = 0,
  xMax = 1000,
  yMin = 45,
  yMax = 102,
  highlightX,
  height = 320,
}) => {
  const [hoverX, setHoverX] = useState<number | null>(null);
  const width = 760;
  const pad = { top: 20, right: 24, bottom: 44, left: 54 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const toSvgX = (x: number) => pad.left + ((x - xMin) / (xMax - xMin || 1)) * plotW;
  const toSvgY = (y: number) => pad.top + ((yMax - y) / (yMax - yMin || 1)) * plotH;

  const yTicks = useMemo(() => {
    const step = (yMax - yMin) / 5;
    return Array.from({ length: 6 }, (_, i) => Math.round((yMin + i * step) * 10) / 10);
  }, [yMin, yMax]);

  const xTicks = useMemo(() => {
    const step = (xMax - xMin) / 5;
    return Array.from({ length: 6 }, (_, i) => Math.round(xMin + i * step));
  }, [xMin, xMax]);

  const activeX = hoverX ?? highlightX ?? null;

  const closestPoints = useMemo(() => {
    if (activeX === null) return [];
    return series.map((s) => {
      let best = s.data[0];
      let bestDist = Infinity;
      for (const pt of s.data) {
        const d = Math.abs(pt.x - activeX);
        if (d < bestDist) {
          bestDist = d;
          best = pt;
        }
      }
      return { id: s.id, label: s.label, color: s.color, point: best };
    });
  }, [activeX, series]);

  return (
    <div className="w-full">
      <div className="relative w-full">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto cursor-crosshair select-none"
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const relX = ((e.clientX - rect.left) / rect.width) * width;
            const dataX = xMin + ((relX - pad.left) / plotW) * (xMax - xMin);
            if (dataX >= xMin && dataX <= xMax) {
              setHoverX(Math.round(dataX));
            }
          }}
          onMouseLeave={() => setHoverX(null)}
        >
          {/* Horizontal grid lines */}
          {yTicks.map((tick) => {
            const y = toSvgY(tick);
            return (
              <g key={tick}>
                <line
                  x1={pad.left}
                  y1={y}
                  x2={width - pad.right}
                  y2={y}
                  stroke="currentColor"
                  strokeOpacity="0.12"
                  strokeDasharray="3 3"
                />
                <text
                  x={pad.left - 10}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-[var(--sattva-text-muted)] text-[11px] font-mono"
                >
                  {tick.toFixed(0)}%
                </text>
              </g>
            );
          })}

          {/* Vertical grid lines */}
          {xTicks.map((tick) => {
            const x = toSvgX(tick);
            return (
              <g key={tick}>
                <line
                  x1={x}
                  y1={pad.top}
                  x2={x}
                  y2={height - pad.bottom}
                  stroke="currentColor"
                  strokeOpacity="0.1"
                />
                <text
                  x={x}
                  y={height - pad.bottom + 18}
                  textAnchor="middle"
                  className="fill-[var(--sattva-text-muted)] text-[11px] font-mono"
                >
                  {tick}
                </text>
              </g>
            );
          })}

          {/* Axes titles */}
          <text
            x={pad.left + plotW / 2}
            y={height - 6}
            textAnchor="middle"
            className="fill-[var(--sattva-text-muted)] text-[11px] font-medium"
          >
            {xLabel}
          </text>
          <text
            x={14}
            y={pad.top + plotH / 2}
            textAnchor="middle"
            transform={`rotate(-90 14 ${pad.top + plotH / 2})`}
            className="fill-[var(--sattva-text-muted)] text-[11px] font-medium"
          >
            {yLabel}
          </text>

          {/* Highlighted vertical line for active / selected cycle */}
          {activeX !== null && (
            <line
              x1={toSvgX(activeX)}
              y1={pad.top}
              x2={toSvgX(activeX)}
              y2={height - pad.bottom}
              stroke="#D5B66F"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />
          )}

          {/* Lines */}
          {series.map((s) => {
            if (s.data.length === 0) return null;
            const pathD = s.data
              .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${toSvgX(pt.x).toFixed(2)} ${toSvgY(pt.y).toFixed(2)}`)
              .join(' ');
            return (
              <path
                key={s.id}
                d={pathD}
                fill="none"
                stroke={s.color}
                strokeWidth="2.6"
                strokeDasharray={s.dashed ? '6 4' : undefined}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            );
          })}

          {/* Markers on active crosshair */}
          {closestPoints.map(
            (item) =>
              item.point && (
                <circle
                  key={item.id}
                  cx={toSvgX(item.point.x)}
                  cy={toSvgY(item.point.y)}
                  r="5"
                  fill={item.color}
                  stroke="#FFFFFF"
                  strokeWidth="2"
                />
              )
          )}
        </svg>

        {/* Floating crosshair readout */}
        {closestPoints.length > 0 && closestPoints[0]?.point && (
          <div className="mt-2 flex flex-wrap items-center justify-between gap-3 px-3 py-2 rounded-lg bg-[var(--sattva-surface-alt)] border border-[var(--sattva-border)] text-xs">
            <span className="font-mono font-semibold text-[var(--sattva-primary)]">
              Cycle {closestPoints[0].point.x}
            </span>
            <div className="flex flex-wrap items-center gap-4">
              {closestPoints.map((item) => (
                <span key={item.id} className="flex items-center gap-1.5 font-mono tabular-nums">
                  <span
                    className="inline-block w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-[var(--sattva-text-muted)]">{item.label}:</span>
                  <span className="font-semibold text-[var(--sattva-text)]">
                    {item.point?.y.toFixed(2)}%
                  </span>
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export const ScatterPlotChart: React.FC<{
  points: Array<{ x: number; y: number; label?: string; color?: string }>;
  xLabel: string;
  yLabel: string;
  xMin?: number;
  xMax?: number;
  yMin?: number;
  yMax?: number;
  showDiagonal?: boolean;
  zeroLineY?: boolean;
  height?: number;
}> = ({
  points,
  xLabel,
  yLabel,
  xMin: customXMin,
  xMax: customXMax,
  yMin: customYMin,
  yMax: customYMax,
  showDiagonal = false,
  zeroLineY = false,
  height = 290,
}) => {
  const [hovered, setHovered] = useState<{ x: number; y: number; label?: string } | null>(null);
  const width = 640;
  const pad = { top: 18, right: 20, bottom: 42, left: 52 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const { xMin, xMax, yMin, yMax } = useMemo(() => {
    const xs = points.map((p) => p.x);
    const ys = points.map((p) => p.y);
    return {
      xMin: customXMin ?? (xs.length ? Math.floor(Math.min(...xs)) : 0),
      xMax: customXMax ?? (xs.length ? Math.ceil(Math.max(...xs)) : 100),
      yMin: customYMin ?? (ys.length ? Math.floor(Math.min(...ys)) : 0),
      yMax: customYMax ?? (ys.length ? Math.ceil(Math.max(...ys)) : 100),
    };
  }, [points, customXMin, customXMax, customYMin, customYMax]);

  const toX = (x: number) => pad.left + ((x - xMin) / (xMax - xMin || 1)) * plotW;
  const toY = (y: number) => pad.top + ((yMax - y) / (yMax - yMin || 1)) * plotH;

  const yTicks = Array.from({ length: 5 }, (_, i) => yMin + (i * (yMax - yMin)) / 4);
  const xTicks = Array.from({ length: 5 }, (_, i) => xMin + (i * (xMax - xMin)) / 4);

  return (
    <div className="w-full">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto select-none">
        {yTicks.map((t, idx) => (
          <g key={idx}>
            <line
              x1={pad.left}
              y1={toY(t)}
              x2={width - pad.right}
              y2={toY(t)}
              stroke="currentColor"
              strokeOpacity="0.1"
              strokeDasharray="3 3"
            />
            <text
              x={pad.left - 8}
              y={toY(t) + 4}
              textAnchor="end"
              className="fill-[var(--sattva-text-muted)] text-[10px] font-mono"
            >
              {t.toFixed(1)}
            </text>
          </g>
        ))}

        {xTicks.map((t, idx) => (
          <g key={idx}>
            <line
              x1={toX(t)}
              y1={pad.top}
              x2={toX(t)}
              y2={height - pad.bottom}
              stroke="currentColor"
              strokeOpacity="0.08"
            />
            <text
              x={toX(t)}
              y={height - pad.bottom + 16}
              textAnchor="middle"
              className="fill-[var(--sattva-text-muted)] text-[10px] font-mono"
            >
              {t.toFixed(0)}
            </text>
          </g>
        ))}

        {zeroLineY && (
          <line
            x1={pad.left}
            y1={toY(0)}
            x2={width - pad.right}
            y2={toY(0)}
            stroke="#D5B66F"
            strokeWidth="1.6"
            strokeDasharray="5 4"
          />
        )}

        {showDiagonal && (
          <line
            x1={toX(Math.max(xMin, yMin))}
            y1={toY(Math.max(xMin, yMin))}
            x2={toX(Math.min(xMax, yMax))}
            y2={toY(Math.min(xMax, yMax))}
            stroke="#D5B66F"
            strokeWidth="1.8"
            strokeDasharray="5 4"
          />
        )}

        {points.map((pt, i) => (
          <circle
            key={i}
            cx={toX(pt.x)}
            cy={toY(pt.y)}
            r="3.6"
            fill={pt.color ?? '#176B52'}
            fillOpacity="0.65"
            stroke="#FFFFFF"
            strokeOpacity="0.4"
            strokeWidth="0.6"
            className="cursor-pointer transition-opacity hover:fill-opacity-100"
            onMouseEnter={() => setHovered(pt)}
            onMouseLeave={() => setHovered(null)}
          />
        ))}

        <text
          x={pad.left + plotW / 2}
          y={height - 6}
          textAnchor="middle"
          className="fill-[var(--sattva-text-muted)] text-[11px]"
        >
          {xLabel}
        </text>
        <text
          x={14}
          y={pad.top + plotH / 2}
          textAnchor="middle"
          transform={`rotate(-90 14 ${pad.top + plotH / 2})`}
          className="fill-[var(--sattva-text-muted)] text-[11px]"
        >
          {yLabel}
        </text>
      </svg>

      {hovered && (
        <div className="mt-1 text-xs font-mono text-[var(--sattva-text-muted)] flex items-center gap-3">
          <span>
            {xLabel}: <strong className="text-[var(--sattva-text)]">{hovered.x.toFixed(1)}</strong>
          </span>
          <span>·</span>
          <span>
            {yLabel}: <strong className="text-[var(--sattva-text)]">{hovered.y.toFixed(2)}</strong>
          </span>
          {hovered.label && (
            <>
              <span>·</span>
              <span>{hovered.label}</span>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export const HistogramChart: React.FC<{
  values: number[];
  bins?: number;
  xLabel: string;
  barColor?: string;
  height?: number;
}> = ({ values, bins = 14, xLabel, barColor = '#176B52', height = 250 }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const width = 600;
  const pad = { top: 16, right: 16, bottom: 40, left: 44 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const histogram = useMemo(() => {
    if (!values.length) return [];
    const min = Math.min(...values);
    const max = Math.max(...values);
    const span = max - min || 1;
    const step = span / bins;
    const counts = new Array(bins).fill(0);
    for (const v of values) {
      const idx = Math.min(bins - 1, Math.floor((v - min) / step));
      counts[idx]++;
    }
    return counts.map((count, i) => ({
      start: min + i * step,
      end: min + (i + 1) * step,
      count,
    }));
  }, [values, bins]);

  const maxCount = Math.max(1, ...histogram.map((b) => b.count));
  const barW = histogram.length ? plotW / histogram.length : 10;

  return (
    <div className="w-full">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto select-none">
        {[0, 0.25, 0.5, 0.75, 1].map((frac, idx) => {
          const val = Math.round(maxCount * frac);
          const y = pad.top + plotH * (1 - frac);
          return (
            <g key={idx}>
              <line
                x1={pad.left}
                y1={y}
                x2={width - pad.right}
                y2={y}
                stroke="currentColor"
                strokeOpacity="0.1"
              />
              <text
                x={pad.left - 8}
                y={y + 4}
                textAnchor="end"
                className="fill-[var(--sattva-text-muted)] text-[10px] font-mono"
              >
                {val}
              </text>
            </g>
          );
        })}

        {histogram.map((bin, i) => {
          const h = (bin.count / maxCount) * plotH;
          const x = pad.left + i * barW + 2;
          const y = pad.top + plotH - h;
          return (
            <g key={i}>
              <rect
                x={x}
                y={y}
                width={Math.max(4, barW - 4)}
                height={h}
                rx="3"
                fill={hoveredIdx === i ? '#D5B66F' : barColor}
                fillOpacity={hoveredIdx === i ? 0.95 : 0.85}
                onMouseEnter={() => setHoveredIdx(i)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="cursor-pointer transition-colors"
              />
              {i % 2 === 0 && (
                <text
                  x={x + barW / 2}
                  y={height - pad.bottom + 15}
                  textAnchor="middle"
                  className="fill-[var(--sattva-text-muted)] text-[9.5px] font-mono"
                >
                  {bin.start.toFixed(0)}
                </text>
              )}
            </g>
          );
        })}

        <text
          x={pad.left + plotW / 2}
          y={height - 6}
          textAnchor="middle"
          className="fill-[var(--sattva-text-muted)] text-[11px]"
        >
          {xLabel}
        </text>
      </svg>

      {hoveredIdx !== null && histogram[hoveredIdx] && (
        <div className="mt-1 text-xs font-mono text-[var(--sattva-text-muted)]">
          Bin [{histogram[hoveredIdx].start.toFixed(1)} – {histogram[hoveredIdx].end.toFixed(1)}]:{' '}
          <strong className="text-[var(--sattva-text)]">{histogram[hoveredIdx].count} records</strong>
        </div>
      )}
    </div>
  );
};

export const CorrelationHeatmap: React.FC<{
  matrix: number[][];
  labels: string[];
}> = ({ matrix, labels }) => (
  <div className="overflow-x-auto">
    <table className="w-full border-collapse text-xs font-mono">
      <thead>
        <tr>
          <th className="p-2 text-left text-[var(--sattva-text-muted)] font-normal">Feature</th>
          {labels.map((l) => (
            <th key={l} className="p-2 text-center text-[var(--sattva-text-muted)] font-medium">
              {l}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {labels.map((rowLabel, i) => (
          <tr key={rowLabel}>
            <td className="p-2 font-medium text-[var(--sattva-text)] whitespace-nowrap">{rowLabel}</td>
            {labels.map((_colLabel, j) => {
              const val = matrix[i]?.[j] ?? 0;
              const abs = Math.min(1, Math.abs(val));
              const bg =
                val >= 0
                  ? `rgba(23, 107, 82, ${0.12 + abs * 0.72})`
                  : `rgba(185, 154, 87, ${0.12 + abs * 0.65})`;
              const textLight = abs > 0.52;
              return (
                <td
                  key={j}
                  className="p-2.5 text-center border border-[var(--sattva-border)] tabular-nums"
                  style={{
                    backgroundColor: bg,
                    color: textLight ? '#FFFFFF' : 'var(--sattva-text)',
                  }}
                >
                  {val.toFixed(2)}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);
