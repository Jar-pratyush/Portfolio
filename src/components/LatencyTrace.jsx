// p95 latency drawn as a line, log scale so the 5 s spike and the 20 ms baseline both fit
// lines live in an svg that stretches, labels are html on top so they never squash
// scale runs 8 ms to 6 s: the quiet baseline is ~20 ms and the worst spike ~5 s
const LOG_LOW = Math.log10(8)
const LOG_TOP = Math.log10(6000)
const SLA_MS = 70
const GRID_MS = [10, 100, 1000]
// 100 ms is too close to the 70 ms sla to label both
const LABEL_MS = [10, 1000]

function y_pct(ms) {
  const frac = Math.max(0, Math.min(1, (Math.log10(Math.max(1, ms)) - LOG_LOW) / (LOG_TOP - LOG_LOW)))
  // top quarter is kept clear for the three marker labels so they never cover the spike
  return 94 - frac * 68
}

function x_pct(i, slots) {
  return ((i + 0.5) / slots) * 100
}

function fmt_ms(ms) {
  return ms >= 1000 ? `${ms / 1000} s` : `${ms} ms`
}

export default function LatencyTrace({ ticks, shown_n, inj_i, act_i, rec_i, slots }) {
  const n = Math.min(shown_n, ticks.length, slots)
  const pts = []
  for (let i = 0; i < n; i++) pts.push([x_pct(i, slots), y_pct(ticks[i][2])])
  const last = pts[pts.length - 1]
  const cur_ms = ticks[n - 1][2]

  const marks = []
  if (inj_i >= 0 && inj_i < n) marks.push({ i: inj_i, cls: 'mark_fault', txt: 'fault injected', row: 0 })
  if (act_i >= 0 && act_i < n) marks.push({ i: act_i, cls: 'mark_agent', txt: 'agent: ' + ticks[act_i][1].split(' ')[0], row: 1 })
  if (rec_i >= 0 && rec_i < n) marks.push({ i: rec_i, cls: 'mark_healed', txt: 'recovered', row: 2 })

  return (
    <div className="trace" role="img" aria-label={`p95 latency per 20 second tick, currently ${cur_ms} ms`}>
      <svg className="trace_svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {GRID_MS.map((ms) => (
          <line key={ms} className="trace_grid" x1="0" x2="100" y1={y_pct(ms)} y2={y_pct(ms)} vectorEffect="non-scaling-stroke" />
        ))}
        <line className="trace_sla" x1="0" x2="100" y1={y_pct(SLA_MS)} y2={y_pct(SLA_MS)} vectorEffect="non-scaling-stroke" />
        {marks.map((m) => (
          <line key={m.cls} className={'trace_mark ' + m.cls} x1={x_pct(m.i, slots)} x2={x_pct(m.i, slots)} y1="0" y2="100" vectorEffect="non-scaling-stroke" />
        ))}
        {pts.length > 1 && (
          <polyline className="trace_line" points={pts.map((p) => p.join(',')).join(' ')} vectorEffect="non-scaling-stroke" />
        )}
      </svg>

      <div className="trace_labels" aria-hidden="true">
        {LABEL_MS.map((ms) => (
          <span key={ms} className="axis_lbl" style={{ top: y_pct(ms) + '%' }}>{fmt_ms(ms)}</span>
        ))}
        <span className="sla_lbl" style={{ top: y_pct(SLA_MS) + '%' }}>SLA<br />70 ms</span>
        {marks.map((m) => {
          const x = x_pct(m.i, slots)
          // flip labels on the right half so they stay inside the chart
          const flip = x > 62
          return (
            <span
              key={m.cls}
              className={'mark_lbl ' + m.cls + (flip ? ' lbl_flip' : '')}
              style={{ left: x + '%', top: `calc(${m.row} * 1.5em)` }}
            >
              {m.txt}
            </span>
          )
        })}
        {last && <span className="trace_dot" style={{ left: last[0] + '%', top: last[1] + '%' }} />}
      </div>
    </div>
  )
}
