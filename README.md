# Firefox in your browser (GitHub Pages)

## Deploy
1. Push everything in this folder (not the wisp-server folder, optional) to a repo, enable Pages on the branch root.
2. Large files: `gecko.wasm.zst` (34 MB) and `chrome-assets.tar.zst` (18 MB) are under GitHub's 100 MB limit.
3. Edit `config.js` and set `wisp` to your WISP server, or type it in Advanced options.
4. First visit reloads once: `coi-sw.js` adds the COOP/COEP headers GitHub Pages can't send.

## WISP server (needed to browse websites)
GitHub Pages is static, so it can't proxy traffic. Run `wisp-server/` on any host that supports WebSockets
(`npm i && npm start`), put it behind TLS, and use `wss://your-host/`.

## JSPI
Detected at runtime. Without it the site runs in software-rendering mode via a shim (see below).
