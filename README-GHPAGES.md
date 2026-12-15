# Deploying to GitHub Pages

1. Put the contents of this folder at the root of a repo (or in /docs), including `.nojekyll`.
2. Settings -> Pages -> deploy from that branch/folder.
3. Host a WISP server somewhere that supports websockets (Fly.io, Render, Railway, a VPS...).
   Easiest: run `server.mjs` from the earlier firefox-wasm-site.zip (`npm install && npm start`);
   its /wisp/ endpoint is the WISP server.
4. Edit `WISP_URL` near the top of index.html to e.g. "wss://your-host.example.com/wisp/".
   (Visitors can also paste one under Advanced options.)

First visit: the page installs a service worker and reloads once; this adds the COOP/COEP headers.
Use a Chromium-based browser (JSPI required).
