import { hero_stats, wins_list, stack_groups } from '../data/content.js'

const comma_list = (s) => s.split(' · ').join(', ')
// display names for the stack labels in content.js
const stack_label = {
  'reinforcement learning': 'Reinforcement learning',
  'agentic ai & llms': 'Agentic AI and LLMs',
  'backend & systems': 'Backend and systems',
  'infra & devops': 'Infrastructure and DevOps',
  languages: 'Languages',
}
const sentence_case = (s) => stack_label[s] || s.charAt(0).toUpperCase() + s.slice(1)

export default function WinsAndStack() {
  return (
    <section className="sec_block" aria-labelledby="wins_title">
      <h2 id="wins_title" className="sec_title">Ratings and wins</h2>
      <dl className="rating_list">
        {hero_stats.map((st) => (
          <div key={st.small} className="rating_row">
            <dt>{comma_list(st.small)}</dt>
            <dd>{st.big}{st.extra && <> {st.extra}</>}</dd>
          </div>
        ))}
      </dl>

      <div className="two_col">
        <div>
          <h3 className="col_title">Leadership and recognition</h3>
          <ul className="plain_list">
            {wins_list.map((w) => (
              <li key={w.title}>
                <strong>{comma_list(w.title)}</strong>
                {w.when && <span className="win_when">{w.when}</span>}
                <span className="win_txt">
                  {w.text}
                  {w.link && <> <a href={w.link}>{w.link_txt}</a></>}
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="col_title">Stack</h3>
          <dl className="stack_list">
            {stack_groups.map((g) => (
              <div key={g.label}>
                <dt>{sentence_case(g.label)}</dt>
                <dd>{g.items}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}
