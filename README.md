# Panel Intelligence Studio

A live executive-synthesis tool for PwC's Guidewire Connections 2026 session,
*Beyond Go-Live: Preparing for the Agentic Future*. It captures statements from a
panel of P&C insurance executives, interprets them, and builds executive-ready
operating-model artifacts on screen as the conversation unfolds.

Built as plain **HTML + CSS + vanilla JavaScript** — no framework, no build step,
no dependencies.

## Project structure

```
panel-intelligence-studio/
├── index.html          Page shell (top bar, nav, main, toast)
├── css/
│   └── styles.css      All styling — PwC light theme (white / #FD5108 / Georgia)
├── js/
│   └── app.js          The entire application (state, engine, artifacts, render)
├── CLAUDE.md           Architecture guide for use with Claude Code
├── README.md           This file
├── package.json        Optional convenience scripts (no dependencies required)
└── .vscode/            Recommended VS Code extensions
```

## Open in VS Code

1. Unzip the folder and open it in VS Code (`File → Open Folder…`).
2. VS Code will offer to install the recommended **Live Server** extension —
   accept it.
3. Right-click `index.html` → **Open with Live Server**. The app opens at
   `http://localhost:5500` (or similar).

Running over a local server (rather than double-clicking the file) is recommended
because the live-microphone and meeting-capture features need a secure context,
which `localhost` provides.

## Run without VS Code

Any static server works. From the project folder:

```bash
# Python (built in on most machines)
python3 -m http.server 8000
# then open http://localhost:8000

# or Node, no install needed
npx --yes serve .
```

Or simply open `index.html` directly in **Chrome or Edge** — everything works
except that the microphone must be granted permission, and browser tab-audio
capture still needs a Chromium browser.

## Use it with Claude Code

From the project folder:

```bash
claude
```

`CLAUDE.md` gives Claude Code the architecture, conventions, and extension points
(especially the `ARTS` artifact registry and the reducer), so it can make changes
without breaking the CSS-class contract between `styles.css` and `app.js`.

## Notes

- **Model toggle.** With "Model interpretation" on, the app calls Anthropic's
  Claude (`claude-sonnet-4-6`) for interpretation and falls back silently to a
  built-in deterministic rules engine if the call fails, so it still runs with no
  connectivity. The ten artifacts are rendered by the app's own JavaScript.
- **Browser support.** Chrome or Edge recommended (Web Speech API and tab-audio
  capture are Chromium features).
- **Data.** All sample panel statements are fictional. No confidential client
  information is included.
