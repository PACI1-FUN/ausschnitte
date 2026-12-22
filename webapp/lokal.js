// Ersatz für die Claude-Plattform, wenn die App als normale Webseite läuft:
// Artikel und Fotos liegen in IndexedDB, die Texterkennung läuft im Browser (Tesseract).
// Mit eigenem API-Schlüssel (Mehr → Erweitert) beantwortet Claude die KI-Anfragen direkt.
window.LOKAL = window.claude?.use ? null : (() => {
  const KEY = "ausschnitte.key";
  const open = new Promise((ok, no) => {
    const r = indexedDB.open("ausschnitte", 1);
    r.onupgradeneeded = () => { r.result.createObjectStore("docs"); r.result.createObjectStore("fotos"); };
    r.onsuccess = () => ok(r.result);
    r.onerror = () => no(r.error);
  });
  const tx = async (store, mode, job) => {
    const t = (await open).transaction(store, mode), out = job(t.objectStore(store));
    return new Promise((ok, no) => {
      t.oncomplete = () => ok(out?.result);
      t.onabort = t.onerror = () => no({ code: t.error?.name === "QuotaExceededError" ? "quota_exceeded" : "unavailable", message: String(t.error) });
    });
  };
  const all = async (store) => {
    let keys, vals;
    await tx(store, "readonly", (s) => { keys = s.getAllKeys(); vals = s.getAll(); });
    return keys.result.map((k, i) => [k, vals.result[i]]);
  };
  const last = (path) => path.split("/").pop();

  // ---------- Speicher ----------
  const db = {
    doc: (path) => ({
      set: (v) => tx("docs", "readwrite", (s) => s.put(v, last(path))),
      delete: () => tx("docs", "readwrite", (s) => s.delete(last(path))),
    }),
    collection: () => ({
      onSnapshot: (next, error) => {
        all("docs").then((rows) => next({ metadata: { fromCache: false }, docs: rows.map(([id, v]) => ({ id, data: () => v })) })).catch(error);
        return () => {};
      },
    }),
  };
  const urls = new Map();
  const photosReady = all("fotos").then((rows) => rows.forEach(([id, blob]) => urls.set(id, URL.createObjectURL(blob)))).catch(() => {});
  const assets = {
    upload: async (blob) => {
      const id = crypto.randomUUID();
      await tx("fotos", "readwrite", (s) => s.put(blob, id));
      urls.set(id, URL.createObjectURL(blob));
      return { id };
    },
    delete: async (id) => {
      await tx("fotos", "readwrite", (s) => s.delete(id));
      URL.revokeObjectURL(urls.get(id)); urls.delete(id);
    },
  };

  const script = (src) => new Promise((ok, no) => {
    if (document.querySelector(`script[src="${src}"]`)?.dataset.ok) return ok();
    const s = document.createElement("script");
    s.src = src; s.onload = () => { s.dataset.ok = 1; ok(); }; s.onerror = () => { s.remove(); no({ code: "upstream_error" }); };
    document.head.append(s);
  });

  // ---------- Texterkennung im Browser ----------
  async function ocr(blobs, signal) {
    await script("vendor/ocr/tesseract.min.js");
    const base = new URL("vendor/ocr/", document.baseURI).href;
    const worker = await Tesseract.createWorker("deu", 1, { workerPath: base + "worker.min.js", corePath: base, langPath: base, workerBlobURL: false });
    const stop = new Promise((_, no) => {
      const end = () => no({ code: "cancelled" });
      signal.aborted ? end() : signal.addEventListener("abort", end);
    });
    try {
      const lines = [], paras = [];
      for (const [page, blob] of blobs.entries()) {
        const { data } = await Promise.race([worker.recognize(blob, {}, { text: true, blocks: true }), stop]);
        for (const b of data.blocks || []) for (const p of b.paragraphs) {
          const ls = p.lines.map((l) => ({ page, t: l.text.trim(), hoch: l.bbox.y1 - l.bbox.y0, sicher: l.confidence })).filter((l) => l.t);
          if (!ls.length) continue;
          lines.push(...ls);
          paras.push(ls.map((l) => l.t).join("\n").replace(/(\p{L})[-¬]\n(\p{Ll})/gu, "$1$2").replace(/\n/g, " "));
        }
      }
      if (!lines.length) throw { code: "no_text" };
      // Mitten im Satz getrennte Absätze wieder zusammensetzen
      return { lines, text: paras.join("\n\n").replace(/([^.!?:\s])\n\n(?=\p{Ll})/gu, "$1 ") };
    } finally { worker.terminate(); }
  }

  // ---------- Claude mit eigenem Schlüssel ----------
  const readKey = () => { try { return localStorage.getItem(KEY) || ""; } catch { return ""; } };
  const b64 = (blob) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.split(",")[1]); r.onerror = no; r.readAsDataURL(blob); });
  function parse(text) {
    for (const t of [text, text.match(/```(?:json)?\s*([\s\S]*?)```/)?.[1], text.slice(text.search(/[[{]/), Math.max(text.lastIndexOf("}"), text.lastIndexOf("]")) + 1)]) {
      try { return JSON.parse(t); } catch { /* nächste Form versuchen */ }
    }
    throw { code: "invalid_json", text };
  }
  async function json(prompt, { images = [], signal } = {}) {
    await script("vendor/anthropic.js");
    const client = new Anthropic({ apiKey: readKey(), dangerouslyAllowBrowser: true });
    const content = [];
    for (const i of images) content.push({ type: "image", source: { type: "base64", media_type: i.type, data: await b64(i) } });
    content.push({ type: "text", text: prompt });
    let msg;
    try {
      msg = await client.beta.messages.stream({
        model: "claude-opus-5-6", max_tokens: 64000, output_config: { effort: "medium" },
        betas: ["server-side-fallback-2026-07-01"], fallbacks: "default",
        messages: [{ role: "user", content }],
      }, { signal }).finalMessage();
    } catch (e) {
      if (e instanceof Anthropic.APIUserAbortError) throw { code: "cancelled" };
      if (e instanceof Anthropic.AuthenticationError || e instanceof Anthropic.PermissionDeniedError) throw { code: "bad_key" };
      if (e instanceof Anthropic.RateLimitError) throw { code: "rate_limited" };
      if (e instanceof Anthropic.APIConnectionError) throw { code: "offline" };
      if (e instanceof Anthropic.BadRequestError) throw { code: "bad_request", message: e.message };
      throw { code: "upstream_error" };
    }
    if (msg.stop_reason === "refusal") throw { code: "refused" };
    if (msg.stop_reason === "max_tokens") throw { code: "invalid_json" };
    return parse(msg.content.filter((c) => c.type === "text").map((c) => c.text).join(""));
  }
  const sample = Object.assign(() => {}, { json, limits: async () => ({ images: { maxCount: 6 } }) });

  const caps = { db: () => db, assets: () => assets, user: () => ({ id: async () => "ich" }), sample: () => (readKey() ? sample : null) };
  return {
    use: async (name) => { if (name === "db") await photosReady; return caps[name]?.() ?? null; },
    url: (id) => urls.get(id) || "",
    ocr,
    hasKey: () => !!readKey(),
    setKey: (k) => { try { k ? localStorage.setItem(KEY, k) : localStorage.removeItem(KEY); return true; } catch { return false; } },
  };
})();
if (window.LOKAL) {
  navigator.storage?.persist?.().catch(() => {});
  if ("serviceWorker" in navigator) addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
}
