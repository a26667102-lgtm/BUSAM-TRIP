// 釜山旅行手帳的共用資料後端:把記帳、清單、設定存在 Netlify Blobs。
// 環境變數 TRIP_PIN(選填):設定後,頁面要輸入同一組密碼才能讀寫。
import { getStore } from "@netlify/blobs";

const COLS = ["expenses", "packing"];
const DOCS = ["trip/settings", "trip/flights"];
const ID_RE = /^[A-Za-z0-9_-]{1,40}$/;
const MAX_BODY = 20000;

const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });

// store 需要 list / get / setJSON / delete,所以測試時可以換成記憶體版
export async function handle(req, store, pin) {
  if (pin && req.headers.get("x-trip-pin") !== pin) return json({ error: "locked" }, 401);
  const url = new URL(req.url);
  const c = url.searchParams.get("c");
  const id = url.searchParams.get("id");
  const d = url.searchParams.get("d");

  if (req.method === "GET") {
    const out = { c: {}, d: {} };
    await Promise.all([
      ...COLS.map(async (name) => {
        const { blobs } = await store.list({ prefix: `c/${name}/` });
        const rows = await Promise.all(
          blobs.map(async (b) => ({ id: b.key.slice(`c/${name}/`.length), data: await store.get(b.key, { type: "json" }) }))
        );
        out.c[name] = rows.filter((r) => r.data);
      }),
      ...DOCS.map(async (path) => {
        const v = await store.get(`d/${path}`, { type: "json" });
        if (v) out.d[path] = v;
      }),
    ]);
    return json(out);
  }

  if (req.method === "PUT") {
    const text = await req.text();
    if (text.length > MAX_BODY) return json({ error: "too large" }, 400);
    let body;
    try { body = JSON.parse(text); } catch { return json({ error: "bad json" }, 400); }
    if (!body || typeof body !== "object" || Array.isArray(body)) return json({ error: "bad body" }, 400);
    if (c && COLS.includes(c) && id && ID_RE.test(id)) {
      await store.setJSON(`c/${c}/${id}`, body);
      return json({ ok: true });
    }
    if (d && DOCS.includes(d)) {
      await store.setJSON(`d/${d}`, body);
      return json({ ok: true });
    }
    return json({ error: "bad target" }, 400);
  }

  if (req.method === "DELETE") {
    if (c && COLS.includes(c) && id && ID_RE.test(id)) {
      await store.delete(`c/${c}/${id}`);
      return json({ ok: true });
    }
    return json({ error: "bad target" }, 400);
  }

  return json({ error: "method not allowed" }, 405);
}

export default async (req) => {
  const store = getStore({ name: "busan-trip", consistency: "strong" });
  return handle(req, store, Netlify.env.get("TRIP_PIN"));
};

export const config = { path: "/api/store" };
