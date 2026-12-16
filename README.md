# Firefox (Gecko) in WebAssembly — static site

Open `index.html` through any static host that sends COOP/COEP headers.

## Deploy
- **Cloudflare Pages / Netlify**: upload this folder. `_headers` sets the required headers. Every file is under 25 MB (the wasm is split in two parts).
- **GitHub Pages / other hosts without custom headers**: just upload. `coi-serviceworker.js` adds the headers (the page reloads once on first visit).
- **Local test**: `node serve.mjs`, then open http://localhost:8080 in Chrome/Edge.

## Browser support
Needs WebAssembly JSPI: recent Chrome/Edge. Firefox needs `javascript.options.wasm_js_promise_integration` = true in about:config.

## What was changed in gecko.js (see header patches)
- wasm memory `maximum` 65536 → 32768 pages, and heap ceiling 4 GB → 2 GB.
- pthread pool size read from `globalThis.__GECKO_POOL` (default stays 20).
