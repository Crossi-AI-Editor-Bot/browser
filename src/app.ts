import { Gecko } from "./gecko.js";
import { prepareChromeFs, PROFILE_OPFS_PATH } from "./chrome-fs";

const $ = (id: string) => document.getElementById(id)!;
const W = WebAssembly as any;
const hasJspi = typeof W.Suspending === "function" && typeof W.promising === "function";
const caps: [string, boolean, string][] = [
  ["Cross-origin isolated", self.crossOriginIsolated, "needed for threads"],
  ["SharedArrayBuffer", typeof SharedArrayBuffer === "function", "needed for threads"],
  ["JSPI", hasJspi, "optional: enables GPU mode"],
  ["OPFS", !!(navigator.storage && (navigator.storage as any).getDirectory), "keeps your profile"],
  ["WebCodecs", "VideoDecoder" in self, "optional: video"],
];
$("caps").innerHTML = caps.map(([n, ok, why]) =>
  `<li class="${ok ? "ok" : "no"}"><b>${ok ? "✓" : "✕"}</b> ${n}<small>${why}</small></li>`).join("");
$("mode").textContent = hasJspi
  ? "JSPI detected. Full mode available (GPU optional)."
  : "No JSPI. Running in compatibility mode (software rendering).";

const gpu = $("opt-gpu") as HTMLInputElement, jit = $("opt-jit") as HTMLInputElement;
const wisp = $("opt-wisp") as HTMLInputElement;
const saved = JSON.parse(localStorage.getItem("ffw-opts") || "{}");
gpu.checked = hasJspi && (saved.gpu ?? true);
gpu.disabled = !hasJspi;
jit.checked = !!saved.jit;
wisp.value = saved.wisp || (window as any).SITE_CONFIG?.wisp || "";

const btn = $("start") as HTMLButtonElement;
const bar = $("bar"), status = $("status");
function setProgress(p: { message: string; percent?: number }) {
  status.textContent = p.message;
  if (p.percent != null) (bar as HTMLElement).style.width = Math.round(p.percent * 100) + "%";
}

const missing = !self.crossOriginIsolated || typeof SharedArrayBuffer !== "function";
if (missing) {
  status.textContent = "Cross-origin isolation is not active yet. Reload the page once.";
} else {
  btn.disabled = true;
  var fsReady = prepareChromeFs(setProgress).then((fs) => { btn.disabled = false; btn.textContent = "Launch Firefox"; setProgress({ message: "Ready", percent: 1 }); return fs; })
    .catch((e) => { status.textContent = "Failed to load assets: " + e.message; throw e; });
}

btn.addEventListener("click", async () => {
  if (missing) return location.reload();
  btn.disabled = true;
  const o = { gpu: gpu.checked, jit: jit.checked, wisp: wisp.value.trim() };
  localStorage.setItem("ffw-opts", JSON.stringify(o));
  const env: Record<string, string> = { GECKO_CHROME: "1" };
  if (o.gpu) Object.assign(env, { GECKO_GPU: "1", GECKO_GL_PASSTHROUGH: "1", GECKO_WR_DIRECT: "1", GECKO_APZ: "1" });
  if (!o.jit) env.GECKO_NOWASMJIT = "1";
  setProgress({ message: "Starting Gecko… (this can take a while)", percent: 1 });
  const canvas = $("screen") as HTMLCanvasElement;
  const gecko = new Gecko({
    canvas, width: innerWidth, height: innerHeight,
    wasm: { url: new URL("gecko.wasm.zst", location.href).href, compressed: true },
    env, fs: await fsReady, profile: PROFILE_OPFS_PATH,
    wispUrl: o.wisp || undefined,
    print: (s) => console.log("[gecko]", s), printErr: (s) => console.warn("[gecko]", s),
  });
  try {
    await gecko.init();
    await gecko.load("chrome://browser/content/browser.xhtml");
    await gecko.evalChrome(`openTrustedLinkIn('https://duckduckgo.com/', 'current'); 'ok'`).catch(() => {});
    document.body.classList.add("running");
    canvas.focus();
    await gecko.resize(innerWidth, innerHeight);
    let t: number;
    addEventListener("resize", () => { clearTimeout(t); t = setTimeout(() => gecko.resize(innerWidth, innerHeight), 200) as any; });
  } catch (e: any) {
    status.textContent = "Launch failed: " + (e?.message || e);
    btn.disabled = false;
  }
});
