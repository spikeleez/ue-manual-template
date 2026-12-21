import { motion, useReducedMotion } from 'motion/react';
import { Gauge } from 'lucide-react';

export interface PerfMetricRow {
  label: string;
  /** Baseline value (e.g. default engine path) */
  baseline: number;
  /** Optimized / plugin value */
  optimized: number;
  note?: string;
}

export interface PerfChartProps {
  title: string;
  subtitle?: string;
  unit?: string;
  baselineLabel?: string;
  optimizedLabel?: string;
  /** True when lower values are better (e.g. GPU ms, VRAM MB, Draw Calls) */
  lowerIsBetter?: boolean;
  rows: PerfMetricRow[];
}

/**
 * Animated hardware benchmark comparison chart for Unreal / Unity plugins.
 * Displays Baseline vs Plugin metrics with clear improvement deltas.
 */
export default function PerfChart({
  title,
  subtitle,
  unit = 'ms',
  baselineLabel = 'Default Pipeline',
  optimizedLabel = 'Plugin Enabled',
  lowerIsBetter = true,
  rows,
}: PerfChartProps) {
  const prefersReduced = useReducedMotion();
  const maxValue = Math.max(
    1,
    ...rows.flatMap((r) => [r.baseline, r.optimized])
  );

  return (
    <div className="perf-card">
      <div className="perf-header">
        <div>
          <div className="perf-title">
            <Gauge size={16} style={{ color: 'var(--accent)' }} />
            <span>{title}</span>
          </div>
          {subtitle && <p className="perf-subtitle">{subtitle}</p>}
        </div>

        <div className="perf-legend">
          <span className="perf-legend-item">
            <span className="perf-swatch perf-swatch-base" />
            {baselineLabel}
          </span>
          <span className="perf-legend-item">
            <span className="perf-swatch perf-swatch-opt" />
            {optimizedLabel}
          </span>
        </div>
      </div>

      <div className="perf-rows">
        {rows.map((row) => {
          const basePct = Math.max(4, (row.baseline / maxValue) * 100);
          const optPct = Math.max(4, (row.optimized / maxValue) * 100);
          const delta =
            row.baseline > 0
              ? Math.round(((row.optimized - row.baseline) / row.baseline) * 100)
              : 0;
          const isImprovement = lowerIsBetter ? delta <= 0 : delta >= 0;

          return (
            <div key={row.label} className="perf-row">
              <div className="perf-row-head">
                <div>
                  <span className="perf-row-label">{row.label}</span>
                  {row.note && <span className="perf-row-note"> · {row.note}</span>}
                </div>
                <span className="perf-delta" data-good={isImprovement}>
                  {delta > 0 ? `+${delta}%` : `${delta}%`}
                </span>
              </div>

              <div className="perf-bars">
                <div className="perf-bar-line">
                  <div className="perf-track">
                    <motion.div
                      className="perf-fill perf-fill-base"
                      initial={prefersReduced ? false : { width: 0 }}
                      whileInView={{ width: `${basePct}%` }}
                      viewport={{ once: true, amount: 0.25 }}
                      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                    />
                  </div>
                  <span className="perf-val">
                    {row.baseline} {unit}
                  </span>
                </div>

                <div className="perf-bar-line">
                  <div className="perf-track">
                    <motion.div
                      className="perf-fill perf-fill-opt"
                      initial={prefersReduced ? false : { width: 0 }}
                      whileInView={{ width: `${optPct}%` }}
                      viewport={{ once: true, amount: 0.25 }}
                      transition={{ duration: 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                    />
                  </div>
                  <span className="perf-val perf-val-accent">
                    {row.optimized} {unit}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
