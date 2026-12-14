import { my_email } from '../data/content.js'
import CapstoneReplay from './CapstoneReplay.jsx'

export default function HeroBlock() {
  return (
    <section id="flagship" className="first_screen" aria-labelledby="hero_name">
      <div className="intro_col">
        <h1 id="hero_name" className="hero_name">Pratyush Raj</h1>
        <p className="hero_lead">I built a reinforcement learning agent that heals a live Kubernetes cluster. Break something and watch what it did.</p>
        <p className="hero_sub">Software engineer, AI engineer. B.Tech CSE at Vellore Institute of Technology.</p>
        <div className="btn_row">
          <a href="#results" className="btn_main">Read how it scored</a>
          <a href="https://github.com/Jar-pratyush" className="btn_plain">GitHub</a>
          <a href={`mailto:${my_email}`} className="btn_plain">Email me</a>
        </div>
      </div>
      <CapstoneReplay />
    </section>
  )
}
