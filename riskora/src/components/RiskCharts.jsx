import { ASSESSMENT_ITEMS } from '../data/assessmentData';

export function RiskCharts({
  scoreResult,
  onSelectCategoryInInspector,
}) {
  const { overallScore, grade, categoryStats, counts, priorityCounts, actionItems } = scoreResult;
  const totalItems = ASSESSMENT_ITEMS.length;

  // Donut segments for Assessment Results
  const donutRadius = 46;
  const donutCircumference = 2 * Math.PI * donutRadius;
  const resultSegments = [
    { id: 'safe', label: 'Safe', count: counts.safe, color: 'var(--risk-low)' },
    { id: 'attention', label: 'Needs Attention', count: counts.attention, color: 'var(--risk-moderate)' },
    { id: 'risk', label: 'High Risk', count: counts.risk, color: 'var(--risk-critical)' },
    { id: 'na', label: 'N/A', count: counts.na, color: 'var(--border-strong)' },
  ];

  let cumulativeOffset = 0;
  const donutArcs = resultSegments.map((seg) => {
    const fraction = totalItems > 0 ? seg.count / totalItems : 0;
    const dashLength = fraction * donutCircumference;
    const arc = {
      ...seg,
      pct: Math.round(fraction * 100),
      dashArray: `${dashLength} ${donutCircumference - dashLength}`,
      dashOffset: -cumulativeOffset,
    };
    cumulativeOffset += dashLength;
    return arc;
  });

  // Priority hazard breakdown
  const openHazardsTotal = priorityCounts.high + priorityCounts.medium + priorityCounts.low;
  const priorityBars = [
    {
      id: 'high',
      label: 'High Priority',
      count: priorityCounts.high,
      color: 'var(--risk-critical)',
      pts: Math.round(
        actionItems
          .filter((i) => !i.mitigated && i.priorityTier === 'high')
          .reduce((s, i) => s + i.potentialGain, 0)
      ),
    },
    {
      id: 'medium',
      label: 'Medium Priority',
      count: priorityCounts.medium,
      color: 'var(--risk-moderate)',
      pts: Math.round(
        actionItems
          .filter((i) => !i.mitigated && i.priorityTier === 'medium')
          .reduce((s, i) => s + i.potentialGain, 0)
      ),
    },
    {
      id: 'low',
      label: 'Low Priority',
      count: priorityCounts.low,
      color: 'var(--text-muted)',
      pts: Math.round(
        actionItems
          .filter((i) => !i.mitigated && i.priorityTier === 'low')
          .reduce((s, i) => s + i.potentialGain, 0)
      ),
    },
  ];

  return (
    <section className="charts-grid" aria-label="Risk Analysis Charts">
      {/* Chart 1: Assessment Results Donut */}
      <article className="card card-pad chart-card">
        <div className="dash-section-head" style={{ marginBottom: '0.5rem' }}>
          <div>
            <h2 className="dash-section-title">Assessment Results</h2>
            <p className="dash-section-sub">Distribution across {totalItems} inspection checks.</p>
          </div>
          <span className="grade-pill" style={{ background: grade.bgToken, color: grade.colorToken }}>
            {overallScore}/100
          </span>
        </div>

        <div className="donut-layout">
          <svg
            viewBox="0 0 128 128"
            className="donut-svg"
            role="img"
            aria-label={`Assessment results: ${counts.safe} safe, ${counts.attention} needs attention, ${counts.risk} high risk, ${counts.na} not applicable`}
          >
            <circle
              cx="64"
              cy="64"
              r={donutRadius}
              fill="none"
              stroke="var(--bg-surface-muted)"
              strokeWidth="16"
            />
            {donutArcs.map(
              (arc) =>
                arc.count > 0 && (
                  <circle
                    key={arc.id}
                    cx="64"
                    cy="64"
                    r={donutRadius}
                    fill="none"
                    stroke={arc.color}
                    strokeWidth="16"
                    strokeDasharray={arc.dashArray}
                    strokeDashoffset={arc.dashOffset}
                    transform="rotate(-90 64 64)"
                    style={{ transition: 'stroke-dasharray 300ms ease' }}
                  />
                )
            )}
            <text x="64" y="60" textAnchor="middle" dominantBaseline="central" className="gauge-score" style={{ fontSize: '1.5rem' }}>
              {totalItems}
            </text>
            <text x="64" y="80" textAnchor="middle" className="gauge-label" style={{ fontSize: '0.58rem' }}>
              Checks
            </text>
          </svg>

          <ul className="chart-legend">
            {donutArcs.map((arc) => (
              <li key={arc.id} className="chart-legend-row">
                <span className="legend-dot" style={{ backgroundColor: arc.color }} />
                <span className="legend-label">{arc.label}</span>
                <span className="mono legend-val">
                  {arc.count} ({arc.pct}%)
                </span>
              </li>
            ))}
          </ul>
        </div>
      </article>

      {/* Chart 2: Safety Scores Bar Chart */}
      <article className="card card-pad chart-card">
        <div className="dash-section-head" style={{ marginBottom: '0.5rem' }}>
          <div>
            <h2 className="dash-section-title">Safety Scores by Zone</h2>
            <p className="dash-section-sub">Click a bar to inspect that zone.</p>
          </div>
        </div>

        <svg
          viewBox="0 0 360 185"
          className="bar-chart-svg"
          role="img"
          aria-label="Safety scores bar chart by home zone"
        >
          {/* Reference grid lines */}
          {[100, 75, 50, 25].map((tick) => {
            const y = 20 + ((100 - tick) / 100) * 120;
            return (
              <g key={tick}>
                <line
                  x1="32"
                  x2="348"
                  y1={y}
                  y2={y}
                  stroke="var(--border-subtle)"
                  strokeDasharray={tick === 75 ? '3 3' : undefined}
                />
                <text
                  x="26"
                  y={y + 3}
                  textAnchor="end"
                  fontSize="9"
                  fill="var(--text-muted)"
                  className="mono"
                >
                  {tick}
                </text>
              </g>
            );
          })}

          {categoryStats.map((cat, idx) => {
            const barWidth = 36;
            const gap = 26;
            const x = 44 + idx * (barWidth + gap);
            const barHeight = Math.max(4, (cat.score / 100) * 120);
            const y = 140 - barHeight;
            const fill =
              cat.score >= 85
                ? 'var(--risk-low)'
                : cat.score >= 65
                ? 'var(--risk-moderate)'
                : 'var(--risk-critical)';

            return (
              <g
                key={cat.id}
                onClick={() => onSelectCategoryInInspector(cat.id)}
                style={{ cursor: 'pointer' }}
              >
                <title>{`${cat.name}: ${cat.score}%`}</title>
                <rect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={barHeight}
                  rx="6"
                  fill={fill}
                  style={{ transition: 'height 300ms ease, y 300ms ease' }}
                />
                <text
                  x={x + barWidth / 2}
                  y={y - 6}
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="700"
                  fill="var(--text-primary)"
                  className="mono"
                >
                  {cat.score}%
                </text>
                <text
                  x={x + barWidth / 2}
                  y="160"
                  textAnchor="middle"
                  fontSize="10"
                  fill="var(--text-secondary)"
                >
                  {cat.shortName}
                </text>
              </g>
            );
          })}
        </svg>
      </article>

      {/* Chart 3: Identified Hazards by Priority */}
      <article className="card card-pad chart-card">
        <div className="dash-section-head" style={{ marginBottom: '0.5rem' }}>
          <div>
            <h2 className="dash-section-title">Identified Hazards</h2>
            <p className="dash-section-sub">
              {openHazardsTotal} open hazard{openHazardsTotal === 1 ? '' : 's'} grouped by priority.
            </p>
          </div>
        </div>

        <div className="hazard-bars-stack">
          {priorityBars.map((bar) => {
            const widthPct =
              openHazardsTotal > 0 ? Math.round((bar.count / openHazardsTotal) * 100) : 0;

            return (
              <div key={bar.id} className="hazard-bar-item">
                <div className="cat-bar-head">
                  <span style={{ fontWeight: 600 }}>{bar.label}</span>
                  <span className="mono" style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    {bar.count} ({widthPct}%) · +{bar.pts} pts
                  </span>
                </div>
                <div className="progress-track" style={{ height: '12px' }}>
                  <div
                    className="progress-fill"
                    style={{
                      width: `${widthPct}%`,
                      backgroundColor: bar.color,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="hazard-zone-chips">
          {categoryStats.map((cat) => {
            const open = cat.riskCount + cat.attentionCount;
            return (
              <div key={cat.id} className="hazard-zone-mini">
                <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>{cat.shortName}</span>
                <span
                  className="mono"
                  style={{
                    fontWeight: 700,
                    fontSize: '0.85rem',
                    color: open > 0 ? 'var(--risk-high)' : 'var(--risk-low)',
                  }}
                >
                  {open} open
                </span>
              </div>
            );
          })}
        </div>
      </article>
    </section>
  );
}
