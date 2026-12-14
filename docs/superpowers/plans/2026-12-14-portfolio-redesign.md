# Portfolio redesign implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the capstone replay the first screen and restyle the whole site as a light, cool "evaluation report", without touching any data.

**Architecture:** Same React + Vite app and single `src/styles.css`. Hero and replay merge into one first-screen section; the replay's bar chart becomes an SVG line trace with fault and agent markers. Later sections swap cards for lists. The stylesheet is rewritten from the top, one section block per task.

**Tech Stack:** React 19, Vite 7, plain CSS, Google Fonts (Schibsted Grotesk, Martian Mono).

**Spec:** `docs/superpowers/specs/2026-12-14-portfolio-redesign-design.md`

## Global constraints

- `src/data/*` is read-only. Every number, title and link renders as it does today.
- No new npm dependencies.
- Colours: paper `#EEF1F4`, ink `#1B2430`, rule `#C9D2DC`, agent `#2457D6`, fault `#B8233A`, healed `#17704A`. Each signal colour means one thing only.
- Type: Schibsted Grotesk everywhere with `font-variant-numeric: tabular-nums` on figures; Martian Mono only in the event log.
- Copy: no `$`, `//`, `/path` nav labels, `kubectl`, `↗` or `→` appended to links, no all-caps labels, sentence case. Stack strings from data render as comma lists (`split(' · ').join(', ')`).
- Motion: only the replay moves on its own. No scroll reveals (`reveal_up` removed everywhere).
- Left-aligned; body text ≤ 70ch.
- The owner commits. Nothing is committed or pushed until they approve the result.

## Review focus

1. **Phone at 360px**: first screen (intro, chart, four tiles, log) has no horizontal scroll; tiles stack 2×2 then 1 column. Checked in Task 5.
2. **Reduced motion**: the episode appears whole on click and nothing auto-cycles (existing reducer behaviour must survive the markup change). Checked in Task 5.
3. **Keyboard**: every fault button and link is reachable with a visible focus ring; `aria-pressed` follows the selected episode. Checked in Task 5.
4. **Episodes with no agent action** (`f2cur` miss, `null` control): chart draws no agent marker, verdict shows with miss styling for `f2cur`. Checked in Task 2.
5. **Colour is never the only signal**: tile state and project status are also written in words. Checked in Tasks 2 and 4.

Verification is `npm run build` plus browser checks in the preview pane: this project has no test runner and a visual redesign does not justify adding one.

---

### Task 1: Foundation: tokens, fonts, nav, footer

**Files:**
- Modify: `index.html` (font link, `theme-color` → `#EEF1F4`, title/OG separators `·` → `,`)
- Modify: `src/styles.css` (replace `:root`, base, skip link, nav, footer blocks; delete `.reveal_up`, `rise_in`, `grow_x`)
- Modify: `src/components/NavBar.jsx` (labels `projects`, `results`, `contact`; brand reads `Pratyush Raj`)
- Modify: `src/components/FooterBlock.jsx` (drop the `$ curl` kicker; heading "Get in touch"; keep email large and the degree line, separators as commas)

**Interfaces:**
- Produces CSS custom properties used by every later task: `--paper --ink --ink_soft --rule --agent --fault --healed --sans_f --mono_f --gutter --measure` (`--measure: 70ch`).

- [ ] **Step 1:** `npm install` then `npm run dev`; open `http://localhost:5173` in the preview pane and screenshot the current page as the "before".
- [ ] **Step 2:** Write the new tokens and base styles; update nav and footer components.
- [ ] **Step 3:** Run `npm run build`. Expected: exits 0, no warnings about missing imports.
- [ ] **Step 4:** Screenshot nav and footer: paper background, ink text, no terminal glyphs.

### Task 2: First screen: intro + replay

**Files:**
- Modify: `src/components/HeroBlock.jsx` (becomes the first-screen section: intro column + `<CapstoneReplay />`; remove the stat card)
- Modify: `src/components/CapstoneReplay.jsx` (render only the console; replace the bar chart with `LatencyTrace`; strip pills, glyph chips and `0N` stage numbers' leading zero)
- Create: `src/components/LatencyTrace.jsx`
- Create: `src/components/CapstoneNotes.jsx` (the "how it works" / "my role" columns moved out of the replay, headings without `//`)
- Modify: `src/App.jsx` (order: NavBar, HeroBlock, CapstoneNotes, ScoreBoard, WorkGrid, WinsAndStack, ProfileLinks, FooterBlock; skip link targets `#flagship`)
- Modify: `src/styles.css` (hero, console, tiles, trace, log, verdict, stage strip, notes)

**Interfaces:**
- `LatencyTrace({ ticks, shown_n, inj_i, act_i, slots })`, where `ticks` is `ep.t`, `shown_n` the ticks played, `inj_i`/`act_i` indexes or `-1`, `slots = 23`. Renders an SVG `viewBox="0 0 460 200"`, log-scale y with the existing `LOG_TOP = Math.log10(6000)` mapping, a dashed SLA line at 70 ms labelled "SLA 70 ms", a crimson vertical marker at `inj_i` labelled "fault", a blue marker at `act_i` labelled with the action verb (`ticks[act_i][1].split(' ')[0]`), and the polyline up to `shown_n`. `role="img"` with the existing aria-label text.
- `CapstoneReplay` keeps `replay_reducer`, `tile_look`, timing and the event-log builder unchanged.

Intro copy (exact):
- h1: `Pratyush Raj`
- lead: `I built a reinforcement learning agent that heals a live Kubernetes cluster. Break something and watch what it did.`
- line under lead: `Software engineer, AI engineer. B.Tech CSE at Vellore Institute of Technology.`
- links: `Read how it scored` (→ `#results`), `GitHub`, `Email me`

Layout: ≥ 1000px, intro column ~34% and console ~66% side by side; trace full console width, tiles in a 4-column row under it, log and verdict under the tiles. Below 1000px everything stacks.

- [ ] **Step 1:** Build `LatencyTrace` and swap it in; run `npm run dev`.
- [ ] **Step 2:** In the browser, play `f1`: trace rises at the fault marker, blue `RESTORE` marker appears, line returns under the SLA, verdict appears.
- [ ] **Step 3:** Play `f2cur` and the control run: no blue marker drawn; `f2cur` verdict uses miss styling; tile text says `CPU throttled 100%` in words.
- [ ] **Step 4:** Run `npm run build`. Expected: exits 0.

### Task 3: Results

**Files:**
- Modify: `src/components/ScoreBoard.jsx`
- Modify: `src/styles.css` (results block)

Section heading `How it scored`, lead unchanged. Policy table stays a real table (`<table>` with `<th scope>`), bars drawn in ink, the agent row in agent blue. Below it two equal columns: `What worked` (key findings as a list: bold `big`, plain `small`) and `What it got wrong` (known limits). No cards, no dashed box.

- [ ] **Step 1:** Implement; check in browser that the agent row is the only blue bar and both columns align at the top.
- [ ] **Step 2:** Run `npm run build`. Expected: exits 0.

### Task 4: Projects, ratings and wins, profiles

**Files:**
- Modify: `src/components/WorkGrid.jsx`, `src/components/WinsAndStack.jsx`, `src/components/ProfileLinks.jsx`
- Modify: `src/styles.css` (projects, wins, stack, profiles)

- Projects: heading `Other projects`; one row per item: name (link if `item.link`), blurb, stack as comma list, status in words: shipped `Live, code on GitHub`, offline `Being rebuilt`, local `Trained locally`. Multi-link item lists its three repos inline.
- Ratings and wins: heading `Ratings and wins`; first a compact definition list from `hero_stats` (`big` + `extra` as value, `small` as label); then `wins_list` rows. Stack groups follow as label + text rows, sentence case labels.
- Profiles: heading `Elsewhere`; one line per profile: name as link, text after it. No `↗`.

- [ ] **Step 1:** Implement; check in browser that status reads correctly for each of the three kinds and the multi-link item.
- [ ] **Step 2:** Run `npm run build`. Expected: exits 0.

### Task 5: Critique and verify

- [ ] **Step 1:** Screenshot at 1280×800 and 375×812. Critique against the spec's anti-goals; remove one decorative thing that isn't earning its place.
- [ ] **Step 2:** 360px width: `document.documentElement.scrollWidth <= 360` in the console.
- [ ] **Step 3:** Tab through the first screen: focus ring visible on every fault button; `aria-pressed="true"` only on the playing episode.
- [ ] **Step 4:** Emulate reduced motion, reload: clicking a fault shows the whole episode at once; nothing auto-cycles.
- [ ] **Step 5:** Contrast: ink, agent, fault and healed on paper each ≥ 4.5:1.
- [ ] **Step 6:** `npm run build`, `npm run preview`, and a final screenshot. Show the owner; ask before any commit.
