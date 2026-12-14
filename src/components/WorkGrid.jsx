import { work_items } from '../data/content.js'

const status_txt = {
  shipped: 'Live, code on GitHub',
  offline: 'Being rebuilt',
  local: 'Trained locally',
}

const comma_list = (s) => s.split(' · ').join(', ')

export default function WorkGrid() {
  return (
    <section id="work" className="sec_block" aria-labelledby="work_title">
      <h2 id="work_title" className="sec_title">Other projects</h2>
      <p className="sec_lead">Live projects link to their code. The ones being rebuilt go back up as each one ships.</p>
      <ul className="work_list">
        {work_items.map((item) => (
          <li key={item.name} className="work_row">
            <div className="work_head">
              <h3 className="work_name">
                {item.link ? <a href={item.link}>{item.name}</a> : item.name}
              </h3>
              <span className={'work_status status_' + item.kind}>{status_txt[item.kind]}</span>
            </div>
            <div className="work_body">
              <p className="work_blurb">{item.blurb}</p>
              <p className="work_stack">{comma_list(item.stack)}</p>
              {item.many_links && (
                <p className="multi_links">
                  {item.many_links.map((l) => <a key={l.url} href={l.url}>{l.txt}</a>)}
                </p>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
