"""Robô dos replays 2D do QG Stats.

Roda no GitHub Actions a cada 30 minutos:
  1. lê no Supabase as partidas que têm link da demo (data.demo) e ainda não têm replay;
  2. baixa a demo da Valve, extrai posições, mortes, granadas e bomba de cada round;
  3. salva um JSON pequeno no Storage (bucket "replays") e marca a partida com data.replay.
"""
import bz2, gzip, json, os, re, shutil, sys, tempfile, time, traceback
import requests
from demoparser2 import DemoParser

URL = os.environ["SUPABASE_URL"].rstrip("/")
KEY = os.environ["SUPABASE_SERVICE_KEY"]
H = {"apikey": KEY, "Authorization": f"Bearer {KEY}"}
MAX_PER_RUN = 3
STEP = 24          # 64 ticks/s -> ~2,7 quadros por segundo (o site interpola)
DEMO_RE = re.compile(r"^https?://replay\d+\.valve\.net/730/\d+_\d+\.dem(\.bz2)?$")


def log(*a):
    print(*a, flush=True)


def pending():
    r = requests.get(f"{URL}/rest/v1/docs", headers=H,
                     params={"col": "eq.team_matches", "select": "id,data"}, timeout=60)
    r.raise_for_status()
    out = []
    for row in r.json():
        d = row.get("data") or {}
        rp = d.get("replay") or {}
        if not DEMO_RE.match(str(d.get("demo") or "")):
            continue
        if rp.get("path") and rp.get("demo") == d.get("demo"):
            continue
        if rp.get("err") and rp.get("demo") == d.get("demo") and rp.get("tries", 0) >= 3:
            continue
        out.append(row)
    out.sort(key=lambda x: str((x["data"] or {}).get("date") or ""), reverse=True)
    return out[:MAX_PER_RUN]


def download(url, folder):
    raw = os.path.join(folder, "demo" + (".dem.bz2" if url.endswith(".bz2") else ".dem"))
    with requests.get(url, stream=True, timeout=120) as r:
        r.raise_for_status()
        with open(raw, "wb") as f:
            for chunk in r.iter_content(1 << 20):
                f.write(chunk)
    if raw.endswith(".bz2"):
        dem = os.path.join(folder, "demo.dem")
        with bz2.open(raw, "rb") as src, open(dem, "wb") as dst:
            shutil.copyfileobj(src, dst, 1 << 20)
        os.remove(raw)
        return dem
    return raw


def ev(parser, name, other=None):
    try:
        df = parser.parse_event(name, other=other or [])
        return df if df is not None and len(df) else None
    except Exception:
        return None


def ticks_of(df):
    return [] if df is None else sorted(int(t) for t in df["tick"].tolist())


def build(path):
    p = DemoParser(path)
    header = p.parse_header()
    mapname = str(header.get("map_name", "")).replace("de_", "")
    start = ticks_of(ev(p, "round_announce_match_start"))
    t0 = start[-1] if start else 0
    fe = [t for t in ticks_of(ev(p, "round_freeze_end")) if t >= t0]
    rend_df = ev(p, "round_end")
    rends = [] if rend_df is None else sorted(
        [(int(r["tick"]), r.get("winner"), r.get("reason")) for _, r in rend_df.iterrows()], key=lambda x: x[0])
    rounds = []
    for i, a in enumerate(fe):
        nxt = fe[i + 1] if i + 1 < len(fe) else 10 ** 12
        e = next((x for x in rends if a < x[0] <= nxt), None)
        if not e or e[0] - a < 64 * 5:
            continue
        rounds.append({"a": a, "b": e[0], "w": e[1], "r": e[2]})
    if not rounds:
        raise RuntimeError("nenhum round encontrado na demo")

    want = []
    for r in rounds:
        want.extend(range(r["a"], r["b"] + 64 * 3, STEP))
    df = p.parse_ticks(["X", "Y", "yaw", "health", "team_num", "armor_value", "has_helmet", "has_defuser", "balance", "active_weapon_name"], ticks=want)
    df = df[df["steamid"].notna()]
    df["steamid"] = df["steamid"].astype(str)
    players, idx = [], {}
    for sid, grp in df.groupby("steamid"):
        if sid in ("0", "None", ""):
            continue
        idx[sid] = len(players)
        players.append({"sid": sid, "name": str(grp["name"].iloc[-1])})
    n = len(players)
    by_tick = {t: g for t, g in df.groupby("tick")}

    def pos_at(sid, tick):
        g = by_tick.get(tick)
        if g is None:
            return None
        row = g[g["steamid"] == sid]
        if not len(row):
            return None
        return int(row["X"].iloc[0]), int(row["Y"].iloc[0])

    deaths = ev(p, "player_death", ["X", "Y"])
    smokes, smokes_end = ev(p, "smokegrenade_detonate"), ev(p, "smokegrenade_expired")
    mollys, mollys_end = ev(p, "inferno_startburn"), ev(p, "inferno_expire")
    flashes, hes = ev(p, "flashbang_detonate"), ev(p, "hegrenade_detonate")
    plants, defuses, explodes = ev(p, "bomb_planted"), ev(p, "bomb_defused"), ev(p, "bomb_exploded")

    def end_tick(df_end, eid, tick, default_s):
        if df_end is not None and "entityid" in df_end:
            m = df_end[(df_end["entityid"] == eid) & (df_end["tick"] >= tick)]
            if len(m):
                return int(m["tick"].min())
        return tick + int(default_s * 64)

    out_rounds, weapons, widx = [], [], {}
    for k, r in enumerate(rounds):
        a, b = r["a"], r["b"]
        sec = lambda t: round((t - a) / 64, 2)
        frames, team, money, kit = [], [0] * n, [None] * n, [0] * n
        for t in range(a, b + 64 * 3, STEP):
            g = by_tick.get(t)
            if g is None:
                continue
            row = [None] * n
            for _, x in g.iterrows():
                i = idx.get(str(x["steamid"]))
                if i is None:
                    continue
                hp = int(x["health"]) if x["health"] == x["health"] else 0
                arm = int(x["armor_value"]) if x["armor_value"] == x["armor_value"] else 0
                wn = str(x["active_weapon_name"] or "") if x["active_weapon_name"] == x["active_weapon_name"] else ""
                if wn not in widx:
                    widx[wn] = len(weapons)
                    weapons.append(wn)
                row[i] = [int(x["X"]), int(x["Y"]), int(x["yaw"]) if x["yaw"] == x["yaw"] else 0, hp, arm, widx[wn]]
                if not team[i] and x["team_num"] == x["team_num"]:
                    team[i] = int(x["team_num"])
                if money[i] is None and x["balance"] == x["balance"]:
                    money[i] = int(x["balance"])
                if not kit[i]:
                    kit[i] = (1 if x["has_helmet"] == True else 0) + (2 if x["has_defuser"] == True else 0)
            frames.append([sec(t), row])
        evs = []
        inr = lambda d: [] if d is None else [x for _, x in d.iterrows() if a <= int(x["tick"]) <= b + 64 * 3]
        for x in inr(deaths):
            vi = idx.get(str(x.get("user_steamid")))
            ai = idx.get(str(x.get("attacker_steamid")))
            if vi is None:
                continue
            si = idx.get(str(x.get("assister_steamid")))
            evs.append([sec(int(x["tick"])), "k", ai, vi, str(x.get("weapon") or ""), bool(x.get("headshot")), si])
        for x in inr(smokes):
            t = int(x["tick"])
            evs.append([sec(t), "s", int(x["x"]), int(x["y"]), round((end_tick(smokes_end, x.get("entityid"), t, 18) - t) / 64, 1)])
        for x in inr(mollys):
            t = int(x["tick"])
            evs.append([sec(t), "m", int(x["x"]), int(x["y"]), round((end_tick(mollys_end, x.get("entityid"), t, 7) - t) / 64, 1)])
        for x in inr(flashes):
            evs.append([sec(int(x["tick"])), "f", int(x["x"]), int(x["y"])])
        for x in inr(hes):
            evs.append([sec(int(x["tick"])), "h", int(x["x"]), int(x["y"])])
        for x in inr(plants):
            t = int(x["tick"])
            pi = idx.get(str(x.get("user_steamid")))
            pp = pos_at(str(x.get("user_steamid")), t - (t - a) % STEP) if pi is not None else None
            evs.append([sec(t), "b", pp[0] if pp else None, pp[1] if pp else None, str(x.get("site") or "")])
        for x in inr(defuses):
            evs.append([sec(int(x["tick"])), "d"])
        for x in inr(explodes):
            evs.append([sec(int(x["tick"])), "x"])
        evs.sort(key=lambda e: e[0])
        w = r["w"]
        w = "CT" if str(w) in ("3", "CT", "ct") else "T" if str(w) in ("2", "T", "t") else str(w)
        out_rounds.append({"n": k + 1, "w": w, "r": str(r["r"]), "d": sec(b), "tm": team, "mo": money, "kit": kit, "f": frames, "e": evs})
    return {"v": 2, "map": mapname, "players": players, "weapons": weapons, "rounds": out_rounds}


def upload(name, obj):
    body = gzip.compress(json.dumps(obj, separators=(",", ":")).encode(), 9)
    r = requests.post(f"{URL}/storage/v1/object/replays/{name}", data=body, timeout=120,
                      headers={**H, "Content-Type": "application/gzip", "x-upsert": "true", "cache-control": "3600"})
    r.raise_for_status()
    return len(body)


def mark(row, info):
    data = dict(row["data"])
    data["replay"] = info
    r = requests.patch(f"{URL}/rest/v1/docs", headers={**H, "Content-Type": "application/json", "Prefer": "return=minimal"},
                       params={"col": "eq.team_matches", "id": f"eq.{row['id']}"}, data=json.dumps({"data": data}), timeout=60)
    r.raise_for_status()


def main():
    rows = pending()
    log(f"{len(rows)} partida(s) para processar")
    for row in rows:
        d = row["data"]
        demo = d["demo"]
        log(f"→ {row['id']} {d.get('map')} {d.get('date')} {demo}")
        tmp = tempfile.mkdtemp()
        try:
            t = time.time()
            path = download(demo, tmp)
            log(f"  demo baixada ({os.path.getsize(path) // (1 << 20)} MB, {time.time() - t:.0f}s)")
            obj = build(path)
            name = re.sub(r"[^A-Za-z0-9_-]", "_", row["id"]) + ".json.gz"
            size = upload(name, obj)
            mark(row, {"path": name, "demo": demo, "at": int(time.time() * 1000), "rounds": len(obj["rounds"]), "map": obj["map"]})
            log(f"  ok: {len(obj['rounds'])} rounds, {size // 1024} KB")
        except Exception as e:
            traceback.print_exc()
            prev = d.get("replay") or {}
            tries = prev.get("tries", 0) + 1 if prev.get("demo") == demo else 1
            msg = str(e)[:200]
            if isinstance(e, requests.HTTPError) and e.response is not None and e.response.status_code == 404:
                msg = "A Valve não tem mais esta demo (ela expira depois de algumas semanas)."
                tries = 3
            try:
                mark(row, {"err": msg, "demo": demo, "tries": tries, "at": int(time.time() * 1000)})
            except Exception:
                traceback.print_exc()
        finally:
            shutil.rmtree(tmp, ignore_errors=True)


if __name__ == "__main__":
    main()
