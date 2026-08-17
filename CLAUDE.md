# Panel Intelligence Studio — project guide for Claude Code

A single-page, framework-free web app that captures statements from a live
executive panel, interprets them, and builds executive-ready operating-model
artifacts in real time. Built for PwC's Guidewire Connections 2026 session
*Beyond Go-Live: Preparing for the Agentic Future*.

**No build step. No dependencies. No framework.** Plain HTML, CSS, and vanilla
JavaScript. Open `index.html` in a browser (ideally via a local server — see
README) and it runs.

## File map

```
index.html        Static shell only: top bar, left <nav>, empty <main>, toast.
                  Everything inside nav/main is rendered by JS at runtime.
css/styles.css    All styling. PwC light theme: white, orange #FD5108, Georgia.
                  Class names here are the contract with app.js — do not rename.
js/app.js         The whole application. ~1,000 lines, organised in 7 sections
                  (see below). This is where all behaviour lives.
```

## app.js structure (sections are labelled with banner comments)

1. **Taxonomy + state** — `DIMS` (the nine operating-model dimensions) and the
   single `S` state object. All app state lives on `S`.
2. **Analysis engine** — `heuristic()` is the offline deterministic rules engine
   (keyword maps `KW`, agent hints, tension/boundary detection). `modelAnalyze()`
   optionally calls the Anthropic API and falls back to `heuristic()` on any error.
   Both return the same typed "findings" shape.
3. **Reducer** — `commit(F, u)` merges a findings set into `S`, deduped and
   evidence-linked. This is the only function that mutates derived state.
4. **Ingest pipeline** — `interpret()` is the entry point for every input.
   Transcript parsing (`parseTranscript` handles WebVTT/SRT/plain), live mic
   (Web Speech API), and meeting-audio capture (`getDisplayMedia`) all funnel
   into `interpret()`.
5. **Derived views** — pure functions computing `gaps()`, `themeList()`,
   `coverage()`, `takeaway()`, etc. from `S`.
6. **Artifact registry** — `ARTS` is an array of the ten output formats. Each has
   `ready()`, `need`, `how`, and `render()`. **This is the main extension point.**
7. **Tabs + render** — `render()` rebuilds `nav` and `main` from `S` on every
   change; `wire()` re-attaches event handlers after each render.

## How it works (data flow)

input → `interpret()` → (`modelAnalyze` or `heuristic`) → findings →
operator gate (`S.gate`) → `commit()` → `S` → `render()` → DOM.

The **operator gate** is on by default: interpretations queue in `S.pending` for
human approve/dismiss before they change the audience-facing picture.

## Conventions that matter

- **CSS classes are an API.** `app.js` renders HTML strings using class names
  defined in `styles.css`. Renaming a class in one file without the other breaks
  styling. When restyling, change values, not names.
- **Evidence gate.** Nothing renders without a source utterance. Every finding
  carries an `ev` array of utterance IDs; `evBadge()` shows the trail. Preserve
  this — it is core to the tool's credibility.
- **Separate ambition from readiness.** Dimensions track `amb` (stated ambition)
  and `rd` (demonstrated readiness) independently; the gap is the insight.
- **Deterministic fallback is mandatory.** The app must work with no network:
  keep `heuristic()` behaviourally complete so `modelAnalyze()` is optional.
- **No inline event handlers in rendered HTML.** Handlers are attached in
  `wire()` via `data-*` attributes after render.

## The model toggle

When "Model interpretation" is on, `modelAnalyze()` POSTs to
`https://api.anthropic.com/v1/messages` targeting `claude-sonnet-4-6` and expects
minified JSON matching the findings schema. On any failure it silently falls back
to the rules engine. For a real deployment this browser-side call should move
behind a server endpoint (see the build brief referenced in the handoff).

## Known issues / gotchas

- **Microphone in a sandboxed iframe** throws `not-allowed`. Run from a real
  browser tab over `http://localhost` or `file://`, not an embedded preview.
- `getDisplayMedia` and the Web Speech API need a secure context
  (`localhost` counts) and a Chromium browser (Chrome/Edge).
- All panel statements in `PRESETS` are fictional. Do not add confidential
  client data.

## Good first tasks

- Add an artifact: append one object to `ARTS` with `ready/need/how/render`.
- Add an export action (e.g. download the current artifact as HTML/PDF).
- Add a "presenting" status strip or Demo Mode indicator.
- Wire the model toggle to an approved server endpoint instead of the direct API.
