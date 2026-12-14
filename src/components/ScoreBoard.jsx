import { policy_rows, key_findings, known_limits } from '../data/capstone.js'

export default function ScoreBoard() {
  return (
    <section id="results" className="sec_block" aria-labelledby="results_title">
      <h2 id="results_title" className="sec_title">How it scored</h2>
      <p className="sec_lead">Pre-registered main evaluation on the live cluster: five policies, the same 50 scheduled episodes each (10 per fault type plus 10 with no fault), interleaved. A fault counts as recovered after 3 consecutive healthy ticks with the fault cured; anything slower than 18 ticks is censored at 360 s.</p>

      <div className="table_wrap">
        <table className="score_table">
          <caption className="visually_hidden">Main evaluation results by policy</caption>
          <thead>
            <tr>
              <th scope="col">Policy</th>
              <th scope="col">Faults recovered, of 40</th>
              <th scope="col" className="num_col">Median MTTR</th>
              <th scope="col" className="num_col">False alarms</th>
            </tr>
          </thead>
          <tbody>
            {policy_rows.map((p) => (
              <tr key={p.label} className={p.mine ? 'row_mine' : undefined}>
                <th scope="row">{p.label}</th>
                <td>
                  <span className="rec_cell">
                    <span className="rec_track" aria-hidden="true">
                      <span className="rec_fill" style={{ width: (p.rec / 40) * 100 + '%' }} />
                    </span>
                    <span className="num">{p.rec}</span>
                  </span>
                </td>
                <td className="num num_col">{p.mttr}</td>
                <td className="num num_col">{p.false_alarms}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="fine_print">Unrecovered episodes count as 360 s, so Kubernetes' median is 360 s. False alarms are fault-free episodes (of 10) where the policy acted anyway.</p>

      <div className="two_col">
        <div>
          <h3 className="col_title">What worked</h3>
          <ul className="plain_list">
            {key_findings.map((f) => (
              <li key={f.big}><strong>{f.big}.</strong> {f.small}</li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="col_title">What it got wrong</h3>
          <ul className="plain_list">
            {known_limits.map((l) => <li key={l}>{l}</li>)}
          </ul>
        </div>
      </div>
    </section>
  )
}
