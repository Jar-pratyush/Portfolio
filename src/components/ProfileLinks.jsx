import { profile_links } from '../data/content.js'

const comma_list = (s) => s.split(' · ').join(', ')

export default function ProfileLinks() {
  return (
    <section id="profiles" className="sec_block" aria-labelledby="profiles_title">
      <h2 id="profiles_title" className="sec_title">Elsewhere</h2>
      <ul className="prof_list">
        {profile_links.map((p) => (
          <li key={p.name}>
            <a href={p.url}>{p.name}</a>
            <span>{comma_list(p.text)}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
