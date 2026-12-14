import { capstone_stack, team_repo } from '../data/content.js'

export default function CapstoneNotes() {
  return (
    <section className="sec_block" aria-labelledby="notes_title">
      <h2 id="notes_title" className="sec_title">About the capstone</h2>
      <p className="sec_lead">Self-healing cloud infrastructure using reinforcement learning. B.Tech capstone, team of four, evaluated on the live cluster in October 2026.</p>
      <div className="two_col">
        <div>
          <h3 className="col_title">How it works</h3>
          <p className="body_txt">Locust drives steady load against Google's Online Boutique on K3s, and four fault types hit it: a bad deploy that slows the product catalog, a Chaos Mesh CPU stress on one pod, a service scaled to zero, and a 2.5–3× traffic surge. Every 20 seconds, Prometheus telemetry becomes a 36-value observation in a Gymnasium environment; the agent never sees which fault was injected. A masked Soft Actor-Critic agent with Prioritized Experience Replay, warm-started from runbook transitions, picks one of 12 actions: restart, scale or restore one of four services, or do nothing. It runs as a two-node lab: cluster on one machine, load and agent on another.</p>
        </div>
        <div>
          <h3 className="col_title">My role</h3>
          <p className="body_txt">Principal architect. Set the system architecture and non-negotiable design constraints across the RL, infrastructure, observability and testing workstreams; led integration of the cluster-to-agent bridge.</p>
          <p className="body_txt stack_txt">Built with {capstone_stack.join(', ')}.</p>
          <a href={team_repo} className="text_link">Team repo on GitHub</a>
        </div>
      </div>
    </section>
  )
}
