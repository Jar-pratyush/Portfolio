# Portfolio redesign: design

## Intent

The site is for job applications to software and AI engineering roles. Its strongest asset is the capstone replay: real recorded episodes of an RL agent healing a live K3s cluster, misses included. Today it sits second, wrapped in a generic dark terminal look (near-black + acid green, Inter Tight + JetBrains Mono, `$ whoami` chrome, identical rounded cards, big-number stat hero). The redesign makes the replay the first screen and gives the page the voice of an honest evaluation report.

## Goals

- The replay is the hero. A visitor can break a service within one screen of landing.
- The look is specific to this person: an engineer who pre-registers evals and publishes the misses.
- Every number, project and link stays exactly as it is.

## Non-goals

- No change to `src/data/*` (content, capstone numbers, episodes).
- No new framework, CSS library or build step. React + Vite + one stylesheet stays.
- No deploy. Work stays on the `redesign` branch until the owner approves.

## Anti-goals

- Re-skinning into another stock look (cream + serif + terracotta, broadsheet hairlines, SaaS card kit).
- Terminal costume: `$`, `//`, `/path` nav, `kubectl` headings, `·` meta strings, `↗` on every link.
- Animation on every section.

## Approaches

1. **Restyle only**: keep all markup, rewrite `styles.css`. Cheapest, but the hero stays a stat grid and the replay stays second, so it can't meet the main goal.
2. **Restructure markup + new stylesheet (chosen)**: merge hero and replay into one first screen, turn work cards into a list, scoreboard into one chart, strip terminal chrome from copy in components. Data files untouched.
3. **Rewrite with Tailwind / a component kit**: more churn, new dependency, and kits pull toward the card look we're leaving.

Picked 2: it's the only one that reorders the page while keeping the owner's single-file content editing.

## Design tokens

Colour, each signal colour has one meaning only:

| Name | Hex | Use |
|---|---|---|
| paper | `#E4ECF5` (dark `#0F1C2E`) | page background |
| ink | `#13233D` (dark `#DCE6F2`) | text, axes |
| rule | `#BCCBDD` (dark `#243650`) | chart grid, dividers |
| agent | `#1F4FD1` (dark `#86A9FF`) | agent actions, primary links |
| fault | `#B3233F` (dark `#FF8294`) | injected faults, SLA breach |
| healed | `#176B48` (dark `#63C99B`) | recovered / healthy |

Type: Schibsted Grotesk for all text, with tabular figures for numbers. Martian Mono only inside the event log, which really is a log. Scale from 16px body on a ~1.25 ratio; headings set tight, body ≤ 70ch.

## Page

```
Pratyush Raj                          projects  results  contact
I built an RL agent       ┌ p95 latency, log scale ───────────┐
that heals a live         │        ╱╲                         │
Kubernetes cluster.       │ ______╱  ╲ ▼ RESTORE ____________ │
Break something:          └───────────────────────────────────┘
[frontend] [cartservice] [currencyservice] [productcatalog]
Recovered in 59.5 s. The scripted runbook took 79.7 s.
───────────────────────────────────────────────────────────────
How it scored     one horizontal bar chart, 5 policies, agent in blue
What it got wrong known limits at equal weight to the findings
Other projects    plain rows: name, what it does, stack, status in words
Ratings and wins  compact lines, not a stat grid
Contact           email set large
```

- Left-aligned throughout. Chart annotations sit on the trace (fault marker in crimson, agent action in blue).
- One motion moment: the replay plays on load and auto-cycles until touched. No scroll reveals elsewhere. Reduced motion shows the whole episode at once (existing behaviour).
- Quality floor: responsive to 360px, visible focus rings, colour never the only signal (status also in words), AA contrast.

## Left to the builder

Exact spacing, chart drawing details (SVG vs styled divs), copy for section headings, and how the four service tiles collapse on phones.
