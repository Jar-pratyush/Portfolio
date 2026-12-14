import { useEffect, useReducer, useMemo } from 'react'
import { all_episodes, managed_svcs, scenario_info, tile_faults, auto_cycle } from '../data/capstone.js'
import { use_in_view, wants_less_motion } from '../hooks/use_in_view.js'
import LatencyTrace from './LatencyTrace.jsx'

const TICK_MS = 850
const TRACE_SLOTS = 23

const start_state = { ep_key: 'f1', tick_idx: 0, is_playing: true, user_clicked: false, rest_cnt: 0, cycle_pos: 0 }

function replay_reducer(st, act) {
  if (act.type === 'run') {
    // reduced motion people just get the whole episode at once
    const full_len = act.instant ? all_episodes[act.key].t.length : 0
    return { ...st, ep_key: act.key, tick_idx: full_len, is_playing: !act.instant, user_clicked: true, rest_cnt: 0 }
  }
  if (act.type === 'tick') {
    const n_ticks = all_episodes[st.ep_key].t.length
    if (st.is_playing) {
      if (st.tick_idx < n_ticks) return { ...st, tick_idx: st.tick_idx + 1 }
      return { ...st, is_playing: false, rest_cnt: 0 }
    }
    // auto cycle only until the visitor touches something
    if (st.user_clicked || act.no_auto) return st
    if (st.rest_cnt < 6) return { ...st, rest_cnt: st.rest_cnt + 1 }
    const nxt = (st.cycle_pos + 1) % auto_cycle.length
    return { ...st, ep_key: auto_cycle[nxt], cycle_pos: nxt, tick_idx: 0, is_playing: true, rest_cnt: 0 }
  }
  return st
}

// colours for a service tile based on what the recorded tick says
function tile_look(svc_name, svc_vals, ctx) {
  const [spec_n, ready_n, thr] = svc_vals
  let status_txt = 'healthy'
  let look_cls = 'tile_ok'
  if (spec_n === 0) { status_txt = 'scaled to zero'; look_cls = 'tile_bad' }
  else if (ready_n < spec_n) { status_txt = 'new pod starting'; look_cls = 'tile_warn' }
  else if (thr >= 0.6) { status_txt = `CPU throttled ${Math.round(thr * 100)}%`; look_cls = 'tile_warn' }
  else if (svc_name === 'productcatalogservice' && ctx.ep_key === 'f1' && ctx.cur_i >= ctx.inj_i && ctx.cur_i < ctx.rec_i) {
    // the bad deploy doesnt show in replicas or cpu, only in latency, so flag it by hand
    status_txt = 'bad deploy live'; look_cls = 'tile_bad'
  }
  if (ctx.act_now && ctx.act_now.includes(svc_name)) {
    status_txt = 'agent: ' + ctx.act_now.split(' ')[0]
    look_cls = 'tile_agent'
  }
  return { status_txt, look_cls }
}

export default function CapstoneReplay() {
  const [sec_ref, in_view] = use_in_view('-80px')
  const [st, dispatch] = useReducer(replay_reducer, start_state)
  const less_motion = useMemo(() => wants_less_motion(), [])

  useEffect(() => {
    if (less_motion) dispatch({ type: 'run', key: start_state.ep_key, instant: true })
  }, [less_motion])

  // only tick when the section is on screen and the tab is open
  useEffect(() => {
    if (!in_view) return
    const t_id = setInterval(() => {
      if (document.hidden) return
      dispatch({ type: 'tick', no_auto: less_motion })
    }, TICK_MS)
    return () => clearInterval(t_id)
  }, [in_view, less_motion])

  const run_ep = (key) => dispatch({ type: 'run', key, instant: less_motion })

  const ep = all_episodes[st.ep_key]
  const sc = scenario_info[st.ep_key]
  const ticks = ep.t
  const shown_n = Math.max(1, st.tick_idx)
  const cur_i = shown_n - 1
  const cur = ticks[cur_i]
  const is_done = !st.is_playing && st.tick_idx >= ticks.length

  // where the fault lands and where the agent acted
  let inj_i = -1
  let act_i = -1
  ticks.forEach((tk, i) => {
    if (inj_i < 0 && (tk[6] === 1 || (st.ep_key === 'null' && tk[0] === 'f'))) inj_i = i
    if (act_i < 0 && tk[1]) act_i = i
  })

  // event stream, built from the ticks played so far
  let log_lines = []
  let breached = false
  for (let x = 0; x < st.tick_idx && x < ticks.length; x++) {
    const r = ticks[x]
    const ts = `t=${(x + 1) * 20}s`
    if (x === 0) log_lines.push({ ts, src: 'locust', msg: `30 users, ${r[4]} req/s baseline` })
    if (x === inj_i && sc.inject_msg) log_lines.push({ ts, src: 'chaos', msg: sc.inject_msg })
    if (x === inj_i && st.ep_key === 'null') log_lines.push({ ts, src: 'chaos', msg: 'control: nothing injected' })
    if (inj_i >= 0 && x >= inj_i && !r[5] && !breached) {
      breached = true
      log_lines.push({ ts, src: 'prom', msg: `SLA breach, p95 ${r[2].toLocaleString('en-US')} ms, ${Math.round(r[3] * 100)}% failed` })
    }
    if (x === inj_i + 1 && st.ep_key === 'f2cur') log_lines.push({ ts, src: 'prom', msg: `throttle 100%, p95 ${r[2]} ms, under the SLA` })
    if (r[1]) log_lines.push({ ts, src: 'agent', msg: r[1] })
    if (x === sc.rec_tick) log_lines.push({ ts, src: 'healthy', msg: `3 healthy ticks, recovered in ${ep.mttr} s` })
  }
  if (is_done && st.ep_key === 'f2cur') log_lines.push({ ts: 't=460s', src: 'eval', msg: 'no action in 18 ticks, censored at 360 s' })
  if (is_done && st.ep_key === 'null') log_lines.push({ ts: 't=220s', src: 'agent', msg: 'no action taken, correct' })
  log_lines = log_lines.slice(-7)

  // what stage of the loop we're in right now
  let stage_n = -1
  let chip_txt = 'Steady state'
  let chip_cls = 'chip_ok'
  if (inj_i >= 0 && cur_i >= inj_i) {
    if (st.ep_key === 'null') { chip_txt = 'No fault, agent watching' }
    else if (sc.rec_tick >= 0 && cur_i >= sc.rec_tick) { stage_n = 4; chip_txt = 'Recovered'; chip_cls = 'chip_healed' }
    else if (act_i >= 0 && cur_i === act_i) { stage_n = 2; chip_txt = 'Agent acting'; chip_cls = 'chip_agent' }
    else if (act_i >= 0 && cur_i > act_i) { stage_n = 3; chip_txt = 'Recovering'; chip_cls = 'chip_agent' }
    else if (cur_i === inj_i) { stage_n = 0; chip_txt = 'Fault injected'; chip_cls = 'chip_fault' }
    else if (!cur[5]) { stage_n = 1; chip_txt = 'SLA breached'; chip_cls = 'chip_fault' }
    else { stage_n = 1; chip_txt = sc.is_miss ? 'Fault active, not noticed' : 'Degrading'; chip_cls = 'chip_fault' }
  }
  const stage_names = ['Fault injected', 'Telemetry degrades', 'Agent decides', 'Kubernetes patch', 'Recovered']
  const stage_cls = ['stage_fault', 'stage_fault', 'stage_agent', 'stage_agent', 'stage_healed']

  const tile_ctx = { ep_key: st.ep_key, cur_i, inj_i, rec_i: sc.rec_tick, act_now: cur[1] }

  return (
    <div ref={sec_ref} id="replay" className="replay">
      <div className="replay_head">
        <span className="replay_title">Recorded on the live cluster: {sc.title.split(' · ').join(', ')}</span>
        <span className={'phase_chip ' + chip_cls} aria-live={st.user_clicked ? 'polite' : 'off'}>{chip_txt}</span>
      </div>

      <LatencyTrace ticks={ticks} shown_n={shown_n} inj_i={st.ep_key === 'null' ? -1 : inj_i} act_i={act_i} rec_i={sc.rec_tick} slots={TRACE_SLOTS} />

      <dl className="read_row">
        <div><dt>p95 latency</dt><dd>{cur[2].toLocaleString('en-US')} ms</dd></div>
        <div><dt>Failed requests</dt><dd>{Math.round(cur[3] * 1000) / 10}%</dd></div>
        <div><dt>Requests per second</dt><dd>{cur[4]}</dd></div>
        <div><dt>Time</dt><dd>{shown_n * 20} s</dd></div>
      </dl>

      <p className="break_prompt">Pick a fault to replay what the trained agent did when it hit the real cluster.</p>
      <div className="tile_grid">
        {managed_svcs.map((svc_name, j) => {
          const svc_vals = cur[7][j]
          const { status_txt, look_cls } = tile_look(svc_name, svc_vals, tile_ctx)
          const thr_pct = Math.round(svc_vals[2] * 100)
          return (
            <div key={svc_name} className={'svc_tile ' + look_cls}>
              <div className="tile_name">{svc_name.replace(/service$/, '')}<wbr />{svc_name.endsWith('service') ? 'service' : ''}</div>
              <div className="tile_meta">{svc_vals[1]} of {svc_vals[0]} ready</div>
              <div className="tile_status">{status_txt}</div>
              <div className="cpu_track" aria-hidden="true">
                <div className="cpu_fill" style={{ width: thr_pct + '%' }} />
              </div>
              <div className="fault_btns">
                {tile_faults[svc_name].map(([f_key, f_label]) => (
                  <button
                    key={f_key}
                    type="button"
                    className="fault_btn"
                    aria-label={`${f_label} on ${svc_name}`}
                    aria-pressed={f_key === st.ep_key}
                    onClick={() => run_ep(f_key)}
                  >
                    {f_label}
                  </button>
                ))}
              </div>
            </div>
          )
        })}
      </div>
      <div className="other_svcs">
        <span>Checkout, payment, shipping, email, recommendation and ad keep running but aren&rsquo;t managed by the agent.</span>
        <button type="button" className="fault_btn" aria-pressed={st.ep_key === 'null'} onClick={() => run_ep('null')}>
          Control run: inject nothing
        </button>
      </div>

      <div className="replay_body">
        <div className="log_list">
          {log_lines.map((ln, i) => (
            <div key={st.ep_key + i} className="log_line">
              <span className="log_ts">{ln.ts}</span>
              <span className={'log_src src_' + ln.src}>{ln.src}</span>
              <span className="log_msg">{ln.msg}</span>
            </div>
          ))}
        </div>
        <div className="replay_side">
          <ol className="stage_strip" aria-label="Recovery loop">
            {stage_names.map((nm, q) => {
              const lit = q === stage_n || (stage_n === 2 && q === 3)
              return (
                <li key={nm} className={lit ? 'stage_cell stage_lit ' + stage_cls[q] : 'stage_cell'} aria-current={lit ? 'step' : undefined}>{nm}</li>
              )
            })}
          </ol>
          {is_done && <p className={sc.is_miss ? 'verdict verdict_miss' : 'verdict'}>{sc.verdict}</p>}
        </div>
      </div>
      <p className="fine_print">Every number here is a recorded 20-second tick from the main evaluation on the live testbed, replayed faster, not a simulation. The full simulator is coming soon.</p>
    </div>
  )
}
