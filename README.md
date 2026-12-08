# Relay — interaction prototype

A responsive, dependency-free product design prototype inspired by Aura Harness's warm visual language.

## Run

```sh
node server.mjs
```

Open http://localhost:4173.

## Prototype flows

- Today, People, and Waiting views
- Thought capture, two-way commitment extraction, editable review and local saving
- Person history, search, completed commitments
- Responsive mobile navigation, semantic buttons, native accessible dialogs and keyboard shortcuts

Capture uses illustrative rule-based extraction, not a live AI model. Microphone access is not yet connected. Data is stored in this browser only. No backend or network sync is included.

## Verify

```sh
node smoke.cjs
```

The smoke test covers initialization, capture and persistence, person details, and mobile overflow. It uses the locally installed Chrome and Playwright.
