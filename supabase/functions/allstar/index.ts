// Edge Function "allstar" — ponte entre o QG Stats e a API de parceiros do Allstar.
// A chave fica no segredo ALLSTAR_KEY do Supabase (nunca no site).
// Ações:
//   { action: "clips", steamIds: ["7656..."], limit?: 50 }  -> clipes de cada jogador
const API = "https://prt.allstar.gg";
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });

const pick = (c: Record<string, unknown>) => {
  const md = (c.metadata || c.additionalData || []) as { key: string; value: string }[];
  return {
    id: c._id, shareId: c.shareId, url: c.clipUrl, title: c.clipTitle, round: c.roundNumber,
    demo: c.demoUrl, matchId: c.matchId, steamid: c.steamid, len: c.clipLength, status: c.status,
    at: c.createdDate, thumb: c.clipImageThumbURL || c.clipSnapshotURL,
    md: Object.fromEntries(md.map((x) => [x.key, x.value])),
  };
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  const key = Deno.env.get("ALLSTAR_KEY");
  if (!key) return json({ error: "Falta o segredo ALLSTAR_KEY no Supabase." }, 500);
  let body: Record<string, unknown> = {};
  try { body = await req.json(); } catch { /* vazio */ }

  if (body.action === "clips") {
    const ids = ((body.steamIds as string[]) || []).map(String).filter((s) => /^\d{17}$/.test(s)).slice(0, 25);
    const limit = Math.min(100, Math.max(1, Number(body.limit) || 50));
    const out: Record<string, unknown> = {};
    await Promise.all(ids.map(async (sid) => {
      try {
        const r = await fetch(`${API}/user/clips?steamId=${sid}&limit=${limit}&sort=date`, { headers: { "X-API-Key": key } });
        const t = await r.text();
        let j: Record<string, any> = {};
        try { j = JSON.parse(t); } catch { /* texto */ }
        const clips = (j?.data?.clips || []).map(pick);
        out[sid] = { status: r.status, message: j?.message || (r.ok ? "" : t.slice(0, 200)), clips };
      } catch (e) {
        out[sid] = { status: 0, message: String(e), clips: [] };
      }
    }));
    return json({ ok: true, results: out });
  }
  return json({ error: "Ação desconhecida." }, 400);
});
