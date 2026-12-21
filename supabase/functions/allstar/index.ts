// Edge Function "allstar" — ponte entre o QG Stats e a API de parceiros do Allstar.
// A chave fica no segredo ALLSTAR_KEY do Supabase (nunca no site).
// Ações:
//   { action: "clips", steamIds: ["7656..."], limit?: 50 }      -> clipes de cada jogador (pedidos pela nossa conta)
//   { action: "byDemo", demoUrl }                                -> clipes (prontos e em produção) de uma partida
//   { action: "request", team, matchId, demoUrl, players: [{steamId, username}] }
//        -> pede ao Allstar a melhor jogada de cada jogador (só admin do time; gasta créditos)
const API = "https://prt.allstar.gg";
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });

const DEMO = /^https?:\/\/replay\d+\.valve\.net\/730\/\d+_\d+\.dem(\.bz2)?$/;

// Confere, com o login de quem chamou, se a pessoa administra o time.
async function canAdmin(req: Request, team: string): Promise<boolean> {
  const url = Deno.env.get("SUPABASE_URL"), anon = Deno.env.get("SUPABASE_ANON_KEY");
  const auth = req.headers.get("Authorization") || "";
  if (!url || !anon || !auth) return false;
  const r = await fetch(`${url}/rest/v1/rpc/can_admin`, {
    method: "POST",
    headers: { apikey: anon, Authorization: auth, "Content-Type": "application/json" },
    body: JSON.stringify({ p_team: team }),
  });
  if (!r.ok) return false;
  return (await r.json()) === true;
}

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
  if (body.action === "byDemo") {
    const demo = String(body.demoUrl || "");
    if (!DEMO.test(demo)) return json({ error: "Link da demo inválido." }, 400);
    const r = await fetch(`${API}/cs/clips?demoUrl=${encodeURIComponent(demo)}&inProgress=1&limit=50&sort=score`, { headers: { "X-API-Key": key } });
    const t = await r.text();
    let j: Record<string, any> = {};
    try { j = JSON.parse(t); } catch { /* texto */ }
    return json({ ok: r.ok || r.status === 404, status: r.status, clips: (j?.data?.clips || []).map(pick) });
  }

  if (body.action === "request") {
    const team = String(body.team || ""), demo = String(body.demoUrl || "");
    if (!DEMO.test(demo)) return json({ error: "Link da demo inválido. Use o do Leetify: ⋮ > Copy Download Link." }, 400);
    if (!(await canAdmin(req, team))) return json({ error: "Só admins do time podem pedir clipes." }, 403);
    const players = ((body.players as { steamId: string; username: string }[]) || [])
      .filter((p) => /^\d{17}$/.test(String(p.steamId))).slice(0, 10)
      .map((p) => ({ steamId: String(p.steamId), username: String(p.username || "").slice(0, 40) }));
    if (!players.length) return json({ error: "Nenhum jogador com Steam64 nesta partida." }, 400);
    const r = await fetch(`${API}/cs/clip/bp`, {
      method: "POST",
      headers: { "X-API-Key": key, "Content-Type": "application/json" },
      body: JSON.stringify({
        demoUrl: demo, users: players,
        metadata: [{ key: "qg_match", value: String(body.matchId || "") }, { key: "qg_team", value: team }],
      }),
    });
    const t = await r.text();
    let j: Record<string, any> = {};
    try { j = JSON.parse(t); } catch { /* texto */ }
    return json({ ok: r.ok, status: r.status, message: j?.message || t.slice(0, 300), requestId: j?.requestId, result: j?.result });
  }

  return json({ error: "Ação desconhecida." }, 400);
});
