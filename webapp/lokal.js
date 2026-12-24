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
  const photosReady = Promise.all([all("fotos"), all("docs")]).then(([rows, docs]) => {
    const used = new Set(docs.flatMap(([, v]) => v.photos || []));
    // Gelöschte Fotos, deren «Rückgängig»-Frist beim Schliessen der App noch lief
    const old = rows.filter(([id]) => !used.has(id)).map(([id]) => id);
    if (old.length) tx("fotos", "readwrite", (s) => old.forEach((id) => s.delete(id))).catch(() => {});
    rows.forEach(([id, blob]) => used.has(id) && urls.set(id, URL.createObjectURL(blob)));
  }).catch(() => {});
  const assets = {
    put: async (id, blob) => {
      await tx("fotos", "readwrite", (s) => s.put(blob, id));
      urls.set(id, URL.createObjectURL(blob));
    },
    upload: async (blob) => {
      const id = crypto.randomUUID();
      await assets.put(id, blob);
      return { id };
    },
    delete: async (id) => {
      await tx("fotos", "readwrite", (s) => s.delete(id));
      URL.revokeObjectURL(urls.get(id)); urls.delete(id);
    },
  };

  // ---------- Sicherung ----------
  async function photoBlobs(ids) {
    const want = new Set(ids);
    return new Map((await all("fotos")).filter(([id]) => want.has(id)));
  }
  // Erst die Fotos, dann alle Artikel auf einmal. Klappt etwas nicht, bleibt alles beim Alten.
  async function restore(photos, docs) {
    const added = [];
    try {
      for (const [id, part] of photos) {
        if (urls.has(id)) continue;
        const blob = new Blob([await part.arrayBuffer()], { type: part.type });
        await assets.put(id, blob);
        added.push(id);
      }
      await tx("docs", "readwrite", (s) => docs.forEach(([id, v]) => s.put(v, id)));
    } catch (e) {
      for (const id of added) await assets.delete(id).catch(() => {});
      throw e;
    }
  }

  const script = (src) => new Promise((ok, no) => {
    if (document.querySelector(`script[src="${src}"]`)?.dataset.ok) return ok();
    const s = document.createElement("script");
    s.src = src; s.onload = () => { s.dataset.ok = 1; ok(); }; s.onerror = () => { s.remove(); no({ code: "upstream_error" }); };
    document.head.append(s);
  });

  // ---------- Texterkennung im Browser ----------
  const canvas = (w, h) => Object.assign(document.createElement("canvas"), { width: Math.max(1, Math.round(w)), height: Math.max(1, Math.round(h)) });
  async function load(blob, max) {
    const url = URL.createObjectURL(blob);
    try {
      const img = new Image(); img.src = url; await img.decode();
      const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
      const c = canvas(img.naturalWidth * k, img.naturalHeight * k);
      c.getContext("2d", { willReadFrequently: true }).drawImage(img, 0, 0, c.width, c.height);
      return c;
    } finally { URL.revokeObjectURL(url); }
  }
  // Macht das Papier überall gleich hell: Schatten und vergilbtes Papier verschwinden, die Schrift bleibt
  function flatten(c) {
    const x = c.getContext("2d"), w = c.width, h = c.height, img = x.getImageData(0, 0, w, h), px = img.data;
    const grey = new Uint8Array(w * h);
    for (let i = 0, j = 0; j < grey.length; i += 4, j++) grey[j] = (px[i] * 77 + px[i + 1] * 150 + px[i + 2] * 29) >> 8;
    const f = Math.max(8, Math.round(Math.max(w, h) / 150)), bw = Math.ceil(w / f), bh = Math.ceil(h / f);
    const raw = new Float32Array(bw * bh), paper = new Float32Array(bw * bh);
    for (let by = 0; by < bh; by++) for (let bx = 0; bx < bw; bx++) {
      const hist = new Uint16Array(256); let n = 0, sum = 0, v = 255;
      for (let y = by * f; y < Math.min(h, by * f + f); y += 2) for (let q = bx * f; q < Math.min(w, bx * f + f); q += 2) { hist[grey[y * w + q]]++; n++; }
      for (; v > 0; v--) { sum += hist[v]; if (sum >= n * 0.15) break; }
      raw[by * bw + bx] = v;
    }
    const floor = Math.max(40, Math.max(...raw) * 0.3);
    for (let y = 0; y < bh; y++) for (let q = 0; q < bw; q++) {
      let m = 0, n = 0;
      for (let v = Math.max(0, y - 2); v <= Math.min(bh - 1, y + 2); v++) for (let u = Math.max(0, q - 2); u <= Math.min(bw - 1, q + 2); u++) { m += raw[v * bw + u]; n++; }
      paper[y * bw + q] = Math.max(floor, m / n);
    }
    for (let y = 0; y < h; y++) {
      const v = Math.min(bh - 1, Math.max(0, y / f - 0.5)), y0 = v | 0, y1 = Math.min(bh - 1, y0 + 1), fy = v - y0;
      for (let q = 0; q < w; q++) {
        const u = Math.min(bw - 1, Math.max(0, q / f - 0.5)), x0 = u | 0, x1 = Math.min(bw - 1, x0 + 1), fx = u - x0;
        const p = (paper[y0 * bw + x0] * (1 - fx) + paper[y0 * bw + x1] * fx) * (1 - fy) + (paper[y1 * bw + x0] * (1 - fx) + paper[y1 * bw + x1] * fx) * fy;
        const o = (y * w + q) * 4;
        px[o] = px[o + 1] = px[o + 2] = (grey[y * w + q] / p) * 255;
      }
    }
    x.putImageData(img, 0, 0);
    return c;
  }
  // Schieflage in Grad: Beim richtigen Winkel fallen die Textzeilen in möglichst scharfe Streifen
  function skew(c) {
    const k = Math.min(1, 1000 / Math.max(c.width, c.height)), s = canvas(c.width * k, c.height * k), x = s.getContext("2d", { willReadFrequently: true });
    x.drawImage(c, 0, 0, s.width, s.height);
    const { data } = x.getImageData(0, 0, s.width, s.height), pts = [];
    for (let y = 0; y < s.height; y++) for (let q = 0; q < s.width; q++) if (data[(y * s.width + q) * 4] < 165) pts.push(q, y);
    const skip = Math.max(1, Math.floor(pts.length / 160000)) * 2;
    const sharp = (deg) => {
      const sin = Math.sin((deg * Math.PI) / 180), cos = Math.cos((deg * Math.PI) / 180), off = s.width, rows = new Float32Array(s.width * 2 + s.height + 4);
      for (let i = 0; i < pts.length; i += skip) rows[(pts[i + 1] * cos - pts[i] * sin + off) | 0]++;
      let e = 0; for (let i = 1; i < rows.length; i++) e += (rows[i] - rows[i - 1]) ** 2;
      return e;
    };
    let best = 0, top = sharp(0) * 1.02;
    const look = (from, to, step) => { for (let d = from; d <= to; d += step) { const e = sharp(d); if (e > top) { top = e; best = d; } } };
    look(-15, 15, 0.5); look(best - 0.4, best + 0.4, 0.1);
    return best;
  }
  function turn(c, deg) {
    if (Math.abs(deg) < 0.15) return c;
    const r = (deg * Math.PI) / 180, sin = Math.abs(Math.sin(r)), cos = Math.abs(Math.cos(r));
    const out = canvas(c.width * cos + c.height * sin, c.width * sin + c.height * cos), x = out.getContext("2d");
    x.fillStyle = "#fff"; x.fillRect(0, 0, out.width, out.height);
    x.translate(out.width / 2, out.height / 2); x.rotate(r); x.drawImage(c, -c.width / 2, -c.height / 2);
    return out;
  }
  // Leerraum rundum weglassen und kleine Schrift vergrössern
  function enlarge(c) {
    const x = c.getContext("2d"), f = 16, bw = Math.floor(c.width / f), bh = Math.floor(c.height / f), { data } = x.getImageData(0, 0, c.width, c.height);
    const cols = new Uint16Array(bw), rows = new Uint16Array(bh);
    for (let y = 0; y < bh; y++) for (let q = 0; q < bw; q++) {
      let n = 0;
      for (let v = 0; v < f; v += 2) for (let u = 0; u < f; u += 2) if (data[((y * f + v) * c.width + q * f + u) * 4] < 130) n++;
      if (n > 5) { cols[q]++; rows[y]++; }
    }
    const span = (a, min) => { let i = 0, j = a.length - 1; while (i < j && a[i] < min) i++; while (j > i && a[j] < min) j--; return [Math.max(0, i - 3) * f, (j + 4) * f]; };
    const [x0, x1] = span(cols, bh * 0.02), [y0, y1] = span(rows, bw * 0.02), w = Math.min(c.width, x1) - x0, h = Math.min(c.height, y1) - y0;
    const k = Math.min(2, 3600 / Math.max(w, h));
    if (w * h < c.width * c.height * 0.04 || k < 1.15) return c;
    const out = canvas(w * k, h * k), o = out.getContext("2d");
    o.imageSmoothingQuality = "high"; o.drawImage(c, x0, y0, w, h, 0, 0, out.width, out.height);
    return out;
  }
  async function ocr(blobs, signal) {
    await script("vendor/ocr/tesseract.min.js");
    const base = new URL("vendor/ocr/", document.baseURI).href;
    const worker = await Tesseract.createWorker("deu", 1, { workerPath: base + "worker.min.js", corePath: base, langPath: base, workerBlobURL: false });
    const stop = new Promise((_, no) => {
      const end = () => no({ code: "cancelled" });
      signal.aborted ? end() : signal.addEventListener("abort", end);
    });
    stop.catch(() => {});
    const read = async (c, page) => {
      const png = await new Promise((ok) => c.toBlob(ok, "image/png"));
      const { data } = await Promise.race([worker.recognize(png, {}, { text: true, blocks: true }), stop]);
      const paras = [];
      for (const b of data.blocks || []) for (const p of b.paragraphs) {
        const ls = p.lines.map((l) => ({ page, t: l.text.trim(), hoch: l.bbox.y1 - l.bbox.y0, sicher: l.confidence })).filter((l) => l.t);
        const len = ls.reduce((n, l) => n + l.t.length, 0), sure = ls.reduce((n, l) => n + l.sicher * l.t.length, 0) / (len || 1);
        // Bildränder und Fotos ergeben Buchstabensalat, den das Programm selbst als unsicher meldet
        if (len && sure >= 40 && /\p{L}{2}/u.test(ls.map((l) => l.t).join(" "))) paras.push({ ls, len, sure, box: p.bbox });
      }
      // Titel über mehreren Spalten gehört an den Anfang
      const first = paras[0]?.box.y0, above = paras.filter((p) => p.box.y1 <= first);
      if (above.length) paras.splice(0, paras.length, ...above, ...paras.filter((p) => !above.includes(p)));
      const len = paras.reduce((n, p) => n + p.len, 0);
      return { paras, len, sure: paras.reduce((n, p) => n + p.sure * p.len, 0) / (len || 1) };
    };
    const good = (r) => r.len > 30 && r.sure >= 65;
    try {
      const lines = [], paras = [];
      let len = 0, sure = 0;
      // Seitenaufbau automatisch erkennen, damit Spalten nacheinander gelesen werden
      await worker.setParameters({ tessedit_pageseg_mode: "3" });
      for (const [page, blob] of blobs.entries()) {
        const flat = flatten(await load(blob, 3600));
        let best = await read(enlarge(turn(flat, -skew(flat))), page);
        // Quer oder kopfüber fotografiert
        for (const deg of [90, 270, 180]) {
          if (good(best)) break;
          const c = turn(flat, deg), r = await read(enlarge(turn(c, -skew(c))), page);
          if (r.len * r.sure > best.len * best.sure) best = r;
        }
        len += best.len; sure += best.sure * best.len;
        for (const { ls } of best.paras) {
          lines.push(...ls);
          paras.push(ls.map((l) => l.t).join("\n").replace(/(\p{L})[-¬]\n(\p{Ll})/gu, "$1$2").replace(/\n/g, " "));
        }
      }
      if (!lines.length) throw { code: "no_text" };
      // Mitten im Satz getrennte Absätze wieder zusammensetzen
      return { lines, sure: sure / len, text: paras.join("\n\n").replace(/(\p{L})[-¬]\n\n(?=\p{Ll})/gu, "$1").replace(/([^.!?:\s])\n\n(?=\p{Ll})/gu, "$1 ") };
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
    ocr, photoBlobs, restore,
    hasKey: () => !!readKey(),
    setKey: (k) => { try { k ? localStorage.setItem(KEY, k) : localStorage.removeItem(KEY); return true; } catch { return false; } },
  };
})();
if (window.LOKAL) {
  navigator.storage?.persist?.().catch(() => {});
  if ("serviceWorker" in navigator) addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
}
