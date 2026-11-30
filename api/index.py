"""LocaFiable API (FastAPI + PostgreSQL). Tables live in the `locafiable` schema."""
import base64, hashlib, hmac, json, os, random, re, secrets, time
from datetime import date, timedelta
from contextlib import contextmanager

import psycopg
from psycopg.rows import dict_row
from psycopg.types.json import Jsonb
from fastapi import FastAPI, HTTPException, Request, Response, Depends
from fastapi.middleware.cors import CORSMiddleware

DB_URL = os.environ.get("LF_DATABASE_URL", "")
SECRET = os.environ.get("LF_SECRET", "dev-secret-change-me").encode()
S = "locafiable"

app = FastAPI(title="LocaFiable API", docs_url="/api/docs", openapi_url="/api/openapi.json")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

SCHEMA = f"""
CREATE SCHEMA IF NOT EXISTS {S};
CREATE TABLE IF NOT EXISTS {S}.users(id SERIAL PRIMARY KEY, phone TEXT UNIQUE, name TEXT NOT NULL, email TEXT DEFAULT '', city TEXT DEFAULT 'Abidjan',
  pw TEXT, role TEXT DEFAULT 'user', status TEXT DEFAULT 'Actif', kind TEXT DEFAULT 'Particulier', badges JSONB DEFAULT '["tel"]', notif BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT now());
CREATE TABLE IF NOT EXISTS {S}.listings(id SERIAL PRIMARY KEY, owner_id INT REFERENCES {S}.users(id) ON DELETE CASCADE, k TEXT NOT NULL, title TEXT NOT NULL,
  city TEXT, quartier TEXT DEFAULT '', price BIGINT NOT NULL, rooms INT, baths INT, surface INT, land INT, levels INT, members INT, places INT,
  equipment JSONB DEFAULT '[]', descr TEXT DEFAULT '', doc TEXT DEFAULT '', lot TEXT DEFAULT '', badges JSONB DEFAULT '[]', status TEXT DEFAULT 'pending',
  ctrl_req BOOLEAN DEFAULT FALSE, hue INT, x REAL, y REAL, far TEXT, demo BOOLEAN DEFAULT FALSE, views INT DEFAULT 0, contacts INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now());
CREATE TABLE IF NOT EXISTS {S}.photos(id SERIAL PRIMARY KEY, listing_id INT REFERENCES {S}.listings(id) ON DELETE CASCADE, msg BOOLEAN DEFAULT FALSE,
  pos INT DEFAULT 0, mime TEXT, data BYTEA);
CREATE TABLE IF NOT EXISTS {S}.views(listing_id INT REFERENCES {S}.listings(id) ON DELETE CASCADE, day DATE, n INT DEFAULT 0, PRIMARY KEY(listing_id, day));
CREATE TABLE IF NOT EXISTS {S}.favorites(user_id INT REFERENCES {S}.users(id) ON DELETE CASCADE, listing_id INT REFERENCES {S}.listings(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT now(), PRIMARY KEY(user_id, listing_id));
CREATE TABLE IF NOT EXISTS {S}.convs(id SERIAL PRIMARY KEY, listing_id INT REFERENCES {S}.listings(id) ON DELETE SET NULL, kind TEXT DEFAULT 'direct',
  created_at TIMESTAMPTZ DEFAULT now());
CREATE TABLE IF NOT EXISTS {S}.conv_members(conv_id INT REFERENCES {S}.convs(id) ON DELETE CASCADE, user_id INT REFERENCES {S}.users(id) ON DELETE CASCADE,
  unread INT DEFAULT 0, blocked BOOLEAN DEFAULT FALSE, PRIMARY KEY(conv_id, user_id));
CREATE TABLE IF NOT EXISTS {S}.messages(id SERIAL PRIMARY KEY, conv_id INT REFERENCES {S}.convs(id) ON DELETE CASCADE, sender_id INT REFERENCES {S}.users(id) ON DELETE SET NULL,
  body TEXT DEFAULT '', photo_id INT, created_at TIMESTAMPTZ DEFAULT now());
CREATE TABLE IF NOT EXISTS {S}.visits(id SERIAL PRIMARY KEY, listing_id INT REFERENCES {S}.listings(id) ON DELETE CASCADE, user_id INT REFERENCES {S}.users(id) ON DELETE CASCADE,
  day TEXT, slot TEXT, message TEXT DEFAULT '', status TEXT DEFAULT 'En attente', created_at TIMESTAMPTZ DEFAULT now());
CREATE TABLE IF NOT EXISTS {S}.reports(id SERIAL PRIMARY KEY, listing_id INT REFERENCES {S}.listings(id) ON DELETE CASCADE, conv_id INT, user_id INT, reason TEXT,
  status TEXT DEFAULT 'open', created_at TIMESTAMPTZ DEFAULT now());
CREATE TABLE IF NOT EXISTS {S}.notifs(id SERIAL PRIMARY KEY, user_id INT REFERENCES {S}.users(id) ON DELETE CASCADE, title TEXT, body TEXT, type TEXT DEFAULT 'info',
  listing_id INT, read BOOLEAN DEFAULT FALSE, created_at TIMESTAMPTZ DEFAULT now());
CREATE TABLE IF NOT EXISTS {S}.group_members(listing_id INT REFERENCES {S}.listings(id) ON DELETE CASCADE, user_id INT REFERENCES {S}.users(id) ON DELETE CASCADE,
  status TEXT DEFAULT 'request', note TEXT DEFAULT '', PRIMARY KEY(listing_id, user_id));
CREATE INDEX IF NOT EXISTS lf_listings_status ON {S}.listings(status);
CREATE INDEX IF NOT EXISTS lf_messages_conv ON {S}.messages(conv_id, id);
CREATE INDEX IF NOT EXISTS lf_notifs_user ON {S}.notifs(user_id, id);
"""

# Approximate positions (in % of the stylised Abidjan map) by commune.
PLACES = {"yopougon": (16, 44), "plateau": (47, 55), "cocody": (64, 40), "angré": (62, 22), "angre": (62, 22), "riviera": (73, 35),
          "marcory": (55, 70), "treichville": (48, 66), "koumassi": (63, 72), "port-bouët": (58, 86), "port-bouet": (58, 86),
          "adjamé": (42, 40), "adjame": (42, 40), "abobo": (40, 18), "attécoubé": (34, 48), "attecoube": (34, 48),
          "bingerville": (88, 30), "songon": (6, 58), "grand-bassam": (93, 86), "anyama": (36, 6)}
FAR = {"bondoukou": "420 km", "yamoussoukro": "240 km", "bouaké": "350 km", "bouake": "350 km", "san-pédro": "340 km", "san-pedro": "340 km",
       "korhogo": "570 km", "daloa": "380 km", "man": "580 km", "assinie": "80 km", "jacqueville": "50 km", "dabou": "45 km"}


def place_xy(city, quartier):
    t = f"{quartier} {city}".lower()
    for k, v in PLACES.items():
        if k in t:
            return v[0] + random.uniform(-3, 3), v[1] + random.uniform(-3, 3), None
    for k, v in FAR.items():
        if k in t:
            return 0, 0, v
    if "abidjan" in t:
        return 40 + random.uniform(0, 30), 30 + random.uniform(0, 30), None
    return 0, 0, "hors Abidjan"


_ready = False


@contextmanager
def db():
    global _ready
    if not DB_URL:
        raise HTTPException(503, "Base de données non configurée")
    conn = psycopg.connect(DB_URL, row_factory=dict_row, autocommit=False, connect_timeout=10)
    try:
        if not _ready:
            with conn.cursor() as c:
                c.execute("SELECT pg_advisory_xact_lock(424242)")
                c.execute(SCHEMA)
                c.execute(f"SELECT count(*) n FROM {S}.users")
                if c.fetchone()["n"] == 0:
                    seed(c)
            conn.commit()
            _ready = True
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def q(conn, sql, args=(), one=False):
    with conn.cursor() as c:
        c.execute(sql.replace("lf.", S + "."), args)
        if c.description is None:
            return None
        return c.fetchone() if one else c.fetchall()


# ---------- auth ----------
def hash_pw(pw):
    salt = secrets.token_bytes(16)
    h = hashlib.scrypt(pw.encode(), salt=salt, n=2 ** 14, r=8, p=1)
    return base64.b64encode(salt + h).decode()


def check_pw(pw, stored):
    if not stored:
        return False
    raw = base64.b64decode(stored)
    return hmac.compare_digest(hashlib.scrypt(pw.encode(), salt=raw[:16], n=2 ** 14, r=8, p=1), raw[16:])


def make_token(uid):
    exp = int(time.time()) + 60 * 86400
    body = f"{uid}.{exp}"
    return body + "." + hmac.new(SECRET, body.encode(), hashlib.sha256).hexdigest()


def read_token(tok):
    try:
        uid, exp, sig = tok.split(".")
        ok = hmac.compare_digest(sig, hmac.new(SECRET, f"{uid}.{exp}".encode(), hashlib.sha256).hexdigest())
        return int(uid) if ok and int(exp) > time.time() else None
    except Exception:
        return None


def optional_user(request: Request):
    a = request.headers.get("authorization", "")
    uid = read_token(a[7:]) if a.lower().startswith("bearer ") else None
    if not uid:
        return None
    with db() as conn:
        u = q(conn, "SELECT * FROM lf.users WHERE id=%s", (uid,), one=True)
    if u and u["status"] != "Actif":
        raise HTTPException(403, "Compte suspendu. Contactez le support.")
    return u


def user(u=Depends(optional_user)):
    if not u:
        raise HTTPException(401, "Connexion requise")
    return u


def admin(u=Depends(user)):
    if u["role"] != "admin":
        raise HTTPException(403, "Réservé à l'administration")
    return u


def pub_user(u):
    return {k: u[k] for k in ("id", "phone", "name", "email", "city", "role", "status", "kind", "badges", "notif")} | {"since": u["created_at"].year}


def phone_ok(p):
    p = re.sub(r"\D", "", p or "")
    if len(p) != 10:
        raise HTTPException(400, "Le numéro doit comporter 10 chiffres.")
    return p


@app.post("/api/auth/register")
def register(b: dict):
    name, pw = (b.get("name") or "").strip(), b.get("password") or ""
    phone = phone_ok(b.get("phone"))
    if not name:
        raise HTTPException(400, "Indiquez votre nom.")
    if len(pw) < 6:
        raise HTTPException(400, "Mot de passe : 6 caractères minimum.")
    with db() as conn:
        if q(conn, "SELECT 1 FROM lf.users WHERE phone=%s", (phone,), one=True):
            raise HTTPException(409, "Un compte existe déjà avec ce numéro.")
        first = q(conn, "SELECT count(*) n FROM lf.users WHERE pw IS NOT NULL", one=True)["n"] == 0
        admins = [re.sub(r"\D", "", x) for x in os.environ.get("LF_ADMIN_PHONES", "").split(",") if x.strip()]
        role = "admin" if phone in admins or (first and not admins) else "user"
        u = q(conn, "INSERT INTO lf.users(phone,name,pw,role) VALUES(%s,%s,%s,%s) RETURNING *", (phone, name, hash_pw(pw), role), one=True)
        notify(conn, u["id"], "Bienvenue sur LocaFiable", "Ne payez jamais avant d'avoir visité le bien.", "warn")
    return {"token": make_token(u["id"]), "user": pub_user(u)}


@app.post("/api/auth/login")
def login(b: dict):
    phone = phone_ok(b.get("phone"))
    with db() as conn:
        u = q(conn, "SELECT * FROM lf.users WHERE phone=%s", (phone,), one=True)
    if not u or not check_pw(b.get("password") or "", u["pw"]):
        raise HTTPException(401, "Numéro ou mot de passe incorrect.")
    if u["status"] != "Actif":
        raise HTTPException(403, "Compte suspendu. Contactez le support.")
    return {"token": make_token(u["id"]), "user": pub_user(u)}


@app.get("/api/me")
def me(u=Depends(user)):
    return pub_user(u)


@app.put("/api/me")
def update_me(b: dict, u=Depends(user)):
    name = (b.get("name") or "").strip()
    if not name:
        raise HTTPException(400, "Le nom est obligatoire.")
    phone = phone_ok(b.get("phone", u["phone"]))
    email = (b.get("email") or "").strip()
    if email and not re.match(r"^\S+@\S+\.\S+$", email):
        raise HTTPException(400, "Adresse email invalide.")
    with db() as conn:
        if phone != u["phone"] and q(conn, "SELECT 1 FROM lf.users WHERE phone=%s", (phone,), one=True):
            raise HTTPException(409, "Ce numéro est déjà utilisé.")
        r = q(conn, "UPDATE lf.users SET name=%s,phone=%s,email=%s,city=%s,notif=%s WHERE id=%s RETURNING *",
              (name, phone, email, (b.get("city") or "Abidjan").strip(), bool(b.get("notif", True)), u["id"]), one=True)
    return pub_user(r)


@app.post("/api/me/password")
def change_pw(b: dict, u=Depends(user)):
    if not check_pw(b.get("old") or "", u["pw"]):
        raise HTTPException(400, "Mot de passe actuel incorrect.")
    if len(b.get("new") or "") < 6:
        raise HTTPException(400, "Nouveau mot de passe : 6 caractères minimum.")
    with db() as conn:
        q(conn, "UPDATE lf.users SET pw=%s WHERE id=%s", (hash_pw(b["new"]), u["id"]))
    return {"ok": True}


@app.delete("/api/me")
def delete_me(b: dict, u=Depends(user)):
    if not check_pw(b.get("password") or "", u["pw"]):
        raise HTTPException(400, "Mot de passe incorrect.")
    with db() as conn:
        q(conn, "DELETE FROM lf.users WHERE id=%s", (u["id"],))
    return {"ok": True}


# ---------- listings ----------
LSQL = """SELECT l.*, u.name o_name, u.kind o_kind, u.badges o_badges, u.phone o_phone, extract(year from u.created_at)::int o_since,
  COALESCE((SELECT json_agg(p.id ORDER BY p.pos) FROM lf.photos p WHERE p.listing_id=l.id AND NOT p.msg),'[]') photo_ids
  FROM lf.listings l JOIN lf.users u ON u.id=l.owner_id"""


def out_listing(r, me=None, full=False):
    d = {"id": r["id"], "k": r["k"], "t": r["title"], "c": r["city"], "q": r["quartier"], "p": r["price"], "r": r["rooms"], "b": r["baths"],
         "s": r["surface"], "ls": r["land"], "lv": r["levels"], "mb": r["members"], "pl": r["places"], "eq": r["equipment"], "d": r["descr"],
         "doc": r["doc"], "lot": r["lot"], "bg": r["badges"], "st": r["status"], "ctrlReq": r["ctrl_req"], "hue": r["hue"], "x": r["x"], "y": r["y"],
         "far": r["far"], "demo": r["demo"], "photos": [f"/api/photos/{i}" for i in r["photo_ids"]], "at": r["created_at"].timestamp() * 1000,
         "mine": bool(me and me["id"] == r["owner_id"]), "views": r["views"], "contacts": r["contacts"],
         "owner": {"id": r["owner_id"], "n": r["o_name"], "r": r["o_kind"], "b": r["o_badges"], "since": r["o_since"]}}
    if full and me and r["o_phone"]:
        d["owner"]["tel"] = "+225" + r["o_phone"]
    return d


@app.get("/api/listings")
def listings(k: str = "all", q_: str = "", max: int = 0, rooms: int = 0, ctrl: int = 0, furn: int = 0, com: str = "", sort: int = 0,
             ids: str = "", u=Depends(optional_user), request: Request = None):
    qq = request.query_params.get("q", q_) if request else q_
    w, a = ["l.status='pub'"], []
    if ids:
        w, a = ["l.id = ANY(%s)", "(l.status='pub' OR l.owner_id=%s)"], [[int(x) for x in ids.split(",") if x.isdigit()], u["id"] if u else -1]
    if k != "all":
        w.append("l.k=%s"); a.append(k)
    if qq.strip():
        w.append("(l.title||' '||l.city||' '||l.quartier) ILIKE %s"); a.append(f"%{qq.strip()}%")
    if max:
        w.append("l.price<=%s"); a.append(max)
    if rooms:
        w.append("COALESCE(l.rooms,0)>=%s"); a.append(rooms)
    if ctrl:
        w.append("l.badges ? 'ctrl'")
    if furn:
        w.append("l.equipment ? 'Meublé'")
    if com:
        w.append("l.city=%s"); a.append(com)
    order = {1: "l.price ASC", -1: "l.price DESC"}.get(sort, "l.created_at DESC")
    with db() as conn:
        rows = q(conn, f"{LSQL} WHERE {' AND '.join(w)} ORDER BY {order} LIMIT 200", a)
    return [out_listing(r, u) for r in rows]


@app.get("/api/listings/{lid}")
def listing(lid: int, u=Depends(optional_user)):
    with db() as conn:
        r = q(conn, f"{LSQL} WHERE l.id=%s", (lid,), one=True)
        if not r or (r["status"] != "pub" and not (u and (u["id"] == r["owner_id"] or u["role"] == "admin"))):
            raise HTTPException(404, "Annonce introuvable")
        if not (u and u["id"] == r["owner_id"]):
            q(conn, "UPDATE lf.listings SET views=views+1 WHERE id=%s", (lid,))
            q(conn, "INSERT INTO lf.views(listing_id,day,n) VALUES(%s,current_date,1) ON CONFLICT(listing_id,day) DO UPDATE SET n=lf.views.n+1", (lid,))
        d = out_listing(r, u, full=True)
        if r["k"] == "colo":
            d["group"] = group_info(conn, r, u)
    return d


def decode_img(s):
    m = re.match(r"^data:(image/(?:jpeg|png|webp));base64,(.+)$", s or "", re.S)
    if not m:
        raise HTTPException(400, "Image invalide")
    data = base64.b64decode(m.group(2))
    if len(data) > 1_500_000:
        raise HTTPException(413, "Image trop lourde (1,5 Mo max)")
    return m.group(1), data


def num(v):
    try:
        return int(re.sub(r"\D", "", str(v))) if v not in (None, "") and re.sub(r"\D", "", str(v)) else None
    except ValueError:
        return None


@app.post("/api/listings")
def create_listing(b: dict, u=Depends(user)):
    k = b.get("k")
    if k not in ("loc", "vente", "terrain", "colo"):
        raise HTTPException(400, "Type de bien invalide")
    title, city, price = (b.get("t") or "").strip()[:120], (b.get("c") or "").strip()[:80], num(b.get("p"))
    if not title or not city or not price:
        raise HTTPException(400, "Titre, ville et prix sont obligatoires.")
    photos = b.get("photos") or []
    if len(photos) > 6:
        raise HTTPException(400, "6 photos maximum")
    imgs = [decode_img(p) for p in photos]
    x, y, far = place_xy(city, b.get("q") or "")
    eq = [str(e)[:40] for e in (b.get("eq") or [])][:15]
    with db() as conn:
        r = q(conn, """INSERT INTO lf.listings(owner_id,k,title,city,quartier,price,rooms,baths,surface,land,levels,members,places,equipment,descr,doc,lot,
              status,hue,x,y,far) VALUES(%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,'pending',%s,%s,%s,%s) RETURNING id""",
              (u["id"], k, title, city, (b.get("q") or "").strip()[:80], price, num(b.get("r")), num(b.get("b")), num(b.get("s")), num(b.get("ls")),
               num(b.get("lv")), num(b.get("mb")), num(b.get("pl")), Jsonb(eq), (b.get("d") or "")[:3000], (b.get("doc") or "")[:120],
               (b.get("lot") or "")[:120], random.randint(0, 359), x, y, far), one=True)
        for i, (mime, data) in enumerate(imgs):
            q(conn, "INSERT INTO lf.photos(listing_id,pos,mime,data) VALUES(%s,%s,%s,%s)", (r["id"], i, mime, data))
        if k == "colo":
            q(conn, "INSERT INTO lf.group_members(listing_id,user_id,status,note) VALUES(%s,%s,'member','Organisateur')", (r["id"], u["id"]))
        for a in q(conn, "SELECT id FROM lf.users WHERE role='admin' AND id<>%s", (u["id"],)):
            notify(conn, a["id"], "Nouvelle annonce à modérer", title, "info", r["id"])
        full = q(conn, f"{LSQL} WHERE l.id=%s", (r["id"],), one=True)
    return out_listing(full, u)


@app.patch("/api/listings/{lid}")
def update_listing(lid: int, b: dict, u=Depends(user)):
    with db() as conn:
        r = q(conn, "SELECT * FROM lf.listings WHERE id=%s", (lid,), one=True)
        if not r or r["owner_id"] != u["id"]:
            raise HTTPException(404, "Annonce introuvable")
        st = b.get("st")
        if st:
            allowed = {"pub": ("susp", "rented"), "susp": ("pub",), "rented": ("pub",)}
            if st not in allowed or r["status"] not in allowed.get(st, ()) and not (st in ("susp", "rented") and r["status"] == "pub"):
                raise HTTPException(400, "Changement de statut impossible")
            q(conn, "UPDATE lf.listings SET status=%s WHERE id=%s", (st, lid))
        if b.get("ctrlReq"):
            q(conn, "UPDATE lf.listings SET ctrl_req=TRUE WHERE id=%s", (lid,))
    return {"ok": True}


@app.delete("/api/listings/{lid}")
def delete_listing(lid: int, u=Depends(user)):
    with db() as conn:
        r = q(conn, "SELECT owner_id FROM lf.listings WHERE id=%s", (lid,), one=True)
        if not r or (r["owner_id"] != u["id"] and u["role"] != "admin"):
            raise HTTPException(404, "Annonce introuvable")
        q(conn, "DELETE FROM lf.listings WHERE id=%s", (lid,))
    return {"ok": True}


@app.post("/api/listings/{lid}/contact")
def contact(lid: int, u=Depends(user)):
    with db() as conn:
        q(conn, "UPDATE lf.listings SET contacts=contacts+1 WHERE id=%s AND owner_id<>%s", (lid, u["id"]))
    return {"ok": True}


@app.get("/api/my/listings")
def my_listings(u=Depends(user)):
    with db() as conn:
        rows = q(conn, f"{LSQL} WHERE l.owner_id=%s ORDER BY l.created_at DESC", (u["id"],))
    return [out_listing(r, u) for r in rows]


@app.get("/api/my/stats")
def my_stats(u=Depends(user)):
    with db() as conn:
        days = q(conn, """SELECT d::date AS day, COALESCE(sum(v.n),0)::int AS n FROM generate_series(current_date-6, current_date, '1 day') d
             LEFT JOIN lf.views v ON v.day=d::date AND v.listing_id IN (SELECT id FROM lf.listings WHERE owner_id=%s) GROUP BY d ORDER BY d""", (u["id"],))
        favs = q(conn, "SELECT count(*) n FROM lf.favorites f JOIN lf.listings l ON l.id=f.listing_id WHERE l.owner_id=%s", (u["id"],), one=True)["n"]
        vis = q(conn, "SELECT count(*) n FROM lf.visits v JOIN lf.listings l ON l.id=v.listing_id WHERE l.owner_id=%s", (u["id"],), one=True)["n"]
    return {"days": [{"d": r["day"].isoformat(), "n": r["n"]} for r in days], "favs": favs, "visits": vis}


@app.get("/api/photos/{pid}")
def photo(pid: int):
    with db() as conn:
        r = q(conn, "SELECT mime,data FROM lf.photos WHERE id=%s", (pid,), one=True)
    if not r:
        raise HTTPException(404)
    return Response(bytes(r["data"]), media_type=r["mime"], headers={"Cache-Control": "public, max-age=31536000, immutable"})


# ---------- favorites ----------
@app.get("/api/favorites")
def favorites(u=Depends(user)):
    with db() as conn:
        rows = q(conn, f"{LSQL} JOIN lf.favorites f ON f.listing_id=l.id AND f.user_id=%s ORDER BY f.created_at DESC", (u["id"],))
    return [out_listing(r, u) for r in rows]


@app.put("/api/favorites/{lid}")
def fav_add(lid: int, u=Depends(user)):
    with db() as conn:
        q(conn, "INSERT INTO lf.favorites(user_id,listing_id) VALUES(%s,%s) ON CONFLICT DO NOTHING", (u["id"], lid))
    return {"ok": True}


@app.delete("/api/favorites/{lid}")
def fav_del(lid: int, u=Depends(user)):
    with db() as conn:
        q(conn, "DELETE FROM lf.favorites WHERE user_id=%s AND listing_id=%s", (u["id"], lid))
    return {"ok": True}


# ---------- notifications ----------
def notify(conn, uid, title, body, typ="info", lid=None):
    q(conn, "INSERT INTO lf.notifs(user_id,title,body,type,listing_id) VALUES(%s,%s,%s,%s,%s)", (uid, title, body, typ, lid))


@app.get("/api/notifications")
def notifs(u=Depends(user)):
    with db() as conn:
        rows = q(conn, "SELECT * FROM lf.notifs WHERE user_id=%s ORDER BY id DESC LIMIT 100", (u["id"],))
    return [{"id": r["id"], "t": r["title"], "d": r["body"], "ty": r["type"], "lid": r["listing_id"], "r": r["read"], "at": r["created_at"].timestamp() * 1000} for r in rows]


@app.post("/api/notifications/read")
def notifs_read(b: dict, u=Depends(user)):
    with db() as conn:
        if b.get("id"):
            q(conn, "UPDATE lf.notifs SET read=TRUE WHERE user_id=%s AND id=%s", (u["id"], b["id"]))
        else:
            q(conn, "UPDATE lf.notifs SET read=TRUE WHERE user_id=%s", (u["id"],))
    return {"ok": True}


@app.get("/api/counts")
def counts(u=Depends(user)):
    with db() as conn:
        r = q(conn, """SELECT (SELECT COALESCE(sum(unread),0) FROM lf.conv_members WHERE user_id=%(u)s)::int msgs,
             (SELECT count(*) FROM lf.notifs WHERE user_id=%(u)s AND NOT read)::int notifs,
             (SELECT count(*) FROM lf.visits v JOIN lf.listings l ON l.id=v.listing_id WHERE l.owner_id=%(u)s AND v.status IN ('En attente'))::int recv,
             (SELECT count(*) FROM lf.listings WHERE status='pending' OR (status='pub' AND ctrl_req))::int queue,
             (SELECT count(*) FROM lf.reports WHERE status='open')::int reports""", {"u": u["id"]}, one=True)
    if u["role"] != "admin":
        r["queue"] = r["reports"] = 0
    return r | {"user": pub_user(u)}


# ---------- messaging ----------
def conv_out(conn, c, uid):
    others = q(conn, "SELECT u.id,u.name FROM lf.conv_members m JOIN lf.users u ON u.id=m.user_id WHERE m.conv_id=%s AND m.user_id<>%s", (c["id"], uid))
    lst = q(conn, "SELECT title FROM lf.listings WHERE id=%s", (c["listing_id"],), one=True) if c["listing_id"] else None
    last = q(conn, "SELECT body,photo_id,sender_id,created_at FROM lf.messages WHERE conv_id=%s ORDER BY id DESC LIMIT 1", (c["id"],), one=True)
    me = q(conn, "SELECT unread,blocked FROM lf.conv_members WHERE conv_id=%s AND user_id=%s", (c["id"], uid), one=True)
    if c["kind"] == "support":
        name = "Support LocaFiable" if not any(o for o in others if False) and uid not in [x["id"] for x in q(conn, "SELECT id FROM lf.users WHERE role='admin'")] else "Support · " + (others[0]["name"] if others else "")
    elif c["kind"] == "group":
        name = "Groupe · " + (lst["title"] if lst else "Colocation")
    else:
        name = others[0]["name"] if others else "Conversation"
    return {"id": c["id"], "lid": c["listing_id"] or 0, "kind": c["kind"], "n": name, "sub": lst["title"] if lst else "Assistance",
            "un": me["unread"] if me else 0, "blocked": me["blocked"] if me else False,
            "last": {"t": last["body"], "img": bool(last["photo_id"]), "me": last["sender_id"] == uid, "at": last["created_at"].timestamp() * 1000} if last else None}


def member(conn, cid, uid):
    m = q(conn, "SELECT * FROM lf.conv_members WHERE conv_id=%s AND user_id=%s", (cid, uid), one=True)
    if not m:
        raise HTTPException(404, "Conversation introuvable")
    return m


@app.get("/api/conversations")
def convs(u=Depends(user)):
    with db() as conn:
        cs = q(conn, """SELECT c.* FROM lf.convs c JOIN lf.conv_members m ON m.conv_id=c.id AND m.user_id=%s
                 ORDER BY (SELECT max(id) FROM lf.messages WHERE conv_id=c.id) DESC NULLS LAST""", (u["id"],))
        return [conv_out(conn, c, u["id"]) for c in cs]


@app.post("/api/conversations")
def open_conv(b: dict, u=Depends(user)):
    with db() as conn:
        if b.get("support"):
            c = q(conn, "SELECT c.* FROM lf.convs c JOIN lf.conv_members m ON m.conv_id=c.id AND m.user_id=%s WHERE c.kind='support'", (u["id"],), one=True)
            if not c:
                c = q(conn, "INSERT INTO lf.convs(kind) VALUES('support') RETURNING *", one=True)
                q(conn, "INSERT INTO lf.conv_members(conv_id,user_id) VALUES(%s,%s)", (c["id"], u["id"]))
                for a in q(conn, "SELECT id FROM lf.users WHERE role='admin' AND id<>%s", (u["id"],)):
                    q(conn, "INSERT INTO lf.conv_members(conv_id,user_id) VALUES(%s,%s) ON CONFLICT DO NOTHING", (c["id"], a["id"]))
            return conv_out(conn, c, u["id"])
        lid = int(b.get("listing_id") or 0)
        l = q(conn, "SELECT * FROM lf.listings WHERE id=%s", (lid,), one=True)
        if not l:
            raise HTTPException(404, "Annonce introuvable")
        if l["k"] == "colo" and b.get("group"):
            gm = q(conn, "SELECT status FROM lf.group_members WHERE listing_id=%s AND user_id=%s", (lid, u["id"]), one=True)
            if not gm or gm["status"] != "member":
                raise HTTPException(403, "Réservé aux membres du groupe")
            c = ensure_group_conv(conn, l)
            return conv_out(conn, c, u["id"])
        if l["owner_id"] == u["id"]:
            raise HTTPException(400, "C'est votre propre annonce.")
        c = q(conn, """SELECT c.* FROM lf.convs c JOIN lf.conv_members a ON a.conv_id=c.id AND a.user_id=%s
                 JOIN lf.conv_members o ON o.conv_id=c.id AND o.user_id=%s WHERE c.listing_id=%s AND c.kind='direct'""", (u["id"], l["owner_id"], lid), one=True)
        if not c:
            c = q(conn, "INSERT INTO lf.convs(listing_id,kind) VALUES(%s,'direct') RETURNING *", (lid,), one=True)
            q(conn, "INSERT INTO lf.conv_members(conv_id,user_id) VALUES(%s,%s),(%s,%s)", (c["id"], u["id"], c["id"], l["owner_id"]))
            q(conn, "UPDATE lf.listings SET contacts=contacts+1 WHERE id=%s", (lid,))
        return conv_out(conn, c, u["id"])


def ensure_group_conv(conn, l):
    c = q(conn, "SELECT * FROM lf.convs WHERE listing_id=%s AND kind='group'", (l["id"],), one=True)
    if not c:
        c = q(conn, "INSERT INTO lf.convs(listing_id,kind) VALUES(%s,'group') RETURNING *", (l["id"],), one=True)
    for m in q(conn, "SELECT user_id FROM lf.group_members WHERE listing_id=%s AND status='member'", (l["id"],)):
        q(conn, "INSERT INTO lf.conv_members(conv_id,user_id) VALUES(%s,%s) ON CONFLICT DO NOTHING", (c["id"], m["user_id"]))
    return c


@app.get("/api/conversations/{cid}/messages")
def messages(cid: int, after: int = 0, u=Depends(user)):
    with db() as conn:
        member(conn, cid, u["id"])
        rows = q(conn, """SELECT m.*, u.name FROM lf.messages m LEFT JOIN lf.users u ON u.id=m.sender_id WHERE m.conv_id=%s AND m.id>%s
                 ORDER BY m.id LIMIT 500""", (cid, after))
        q(conn, "UPDATE lf.conv_members SET unread=0 WHERE conv_id=%s AND user_id=%s", (cid, u["id"]))
    return [{"id": r["id"], "t": r["body"], "me": r["sender_id"] == u["id"], "n": r["name"], "at": r["created_at"].timestamp() * 1000,
             "img": f"/api/photos/{r['photo_id']}" if r["photo_id"] else None} for r in rows]


@app.post("/api/conversations/{cid}/messages")
def send(cid: int, b: dict, u=Depends(user)):
    body = (b.get("t") or "").strip()[:2000]
    with db() as conn:
        m = member(conn, cid, u["id"])
        if m["blocked"]:
            raise HTTPException(403, "Conversation bloquée")
        if q(conn, "SELECT 1 FROM lf.conv_members WHERE conv_id=%s AND user_id<>%s AND blocked", (cid, u["id"]), one=True):
            raise HTTPException(403, "Votre correspondant ne reçoit plus vos messages.")
        pid = None
        if b.get("img"):
            mime, data = decode_img(b["img"])
            pid = q(conn, "INSERT INTO lf.photos(msg,mime,data) VALUES(TRUE,%s,%s) RETURNING id", (mime, data), one=True)["id"]
        if not body and not pid:
            raise HTTPException(400, "Message vide")
        r = q(conn, "INSERT INTO lf.messages(conv_id,sender_id,body,photo_id) VALUES(%s,%s,%s,%s) RETURNING id,created_at", (cid, u["id"], body, pid), one=True)
        q(conn, "UPDATE lf.conv_members SET unread=unread+1 WHERE conv_id=%s AND user_id<>%s", (cid, u["id"]))
    return {"id": r["id"], "t": body, "me": True, "at": r["created_at"].timestamp() * 1000, "img": f"/api/photos/{pid}" if pid else None}


@app.post("/api/conversations/{cid}/block")
def block(cid: int, b: dict, u=Depends(user)):
    with db() as conn:
        member(conn, cid, u["id"])
        q(conn, "UPDATE lf.conv_members SET blocked=%s WHERE conv_id=%s AND user_id=%s", (bool(b.get("blocked")), cid, u["id"]))
    return {"ok": True}


# ---------- visits ----------
def visit_out(r):
    return {"id": r["id"], "lid": r["listing_id"], "d": r["day"], "slot": r["slot"], "m": r["message"], "s": r["status"], "n": r.get("name"),
            "t": r.get("title"), "at": r["created_at"].timestamp() * 1000}


@app.post("/api/visits")
def visit(b: dict, u=Depends(user)):
    with db() as conn:
        l = q(conn, "SELECT * FROM lf.listings WHERE id=%s AND status='pub'", (int(b.get("listing_id") or 0),), one=True)
        if not l:
            raise HTTPException(404, "Annonce introuvable")
        if l["owner_id"] == u["id"]:
            raise HTTPException(400, "C'est votre propre annonce.")
        r = q(conn, "INSERT INTO lf.visits(listing_id,user_id,day,slot,message) VALUES(%s,%s,%s,%s,%s) RETURNING *",
              (l["id"], u["id"], (b.get("day") or "")[:40], (b.get("slot") or "")[:40], (b.get("m") or "")[:500]), one=True)
        q(conn, "UPDATE lf.listings SET contacts=contacts+1 WHERE id=%s", (l["id"],))
        notify(conn, l["owner_id"], "Nouvelle demande de visite", f"{u['name']} · {l['title']} · {r['day']} {r['slot']}", "info", l["id"])
    return visit_out(r)


@app.get("/api/visits")
def my_visits(u=Depends(user)):
    with db() as conn:
        rows = q(conn, "SELECT v.*, l.title FROM lf.visits v JOIN lf.listings l ON l.id=v.listing_id WHERE v.user_id=%s ORDER BY v.id DESC", (u["id"],))
    return [visit_out(r) for r in rows]


@app.get("/api/visits/received")
def recv_visits(u=Depends(user)):
    with db() as conn:
        rows = q(conn, """SELECT v.*, l.title, us.name FROM lf.visits v JOIN lf.listings l ON l.id=v.listing_id JOIN lf.users us ON us.id=v.user_id
                 WHERE l.owner_id=%s ORDER BY v.id DESC""", (u["id"],))
    return [visit_out(r) for r in rows]


@app.patch("/api/visits/{vid}")
def update_visit(vid: int, b: dict, u=Depends(user)):
    st = b.get("s")
    with db() as conn:
        r = q(conn, "SELECT v.*, l.owner_id, l.title FROM lf.visits v JOIN lf.listings l ON l.id=v.listing_id WHERE v.id=%s", (vid,), one=True)
        if not r:
            raise HTTPException(404)
        if r["user_id"] == u["id"] and st == "Annulée":
            notify(conn, r["owner_id"], "Visite annulée", f"{u['name']} a annulé la visite · {r['title']}", "warn", r["listing_id"])
        elif r["owner_id"] == u["id"] and st in ("Confirmée", "Refusée", "Reportée"):
            msg = {"Confirmée": "Visite confirmée", "Refusée": "Visite refusée", "Reportée": "Nouvelle date à convenir"}[st]
            notify(conn, r["user_id"], msg, f"{r['title']} · {r['day']} {r['slot']}", "ok" if st == "Confirmée" else "warn", r["listing_id"])
        else:
            raise HTTPException(403, "Action non autorisée")
        q(conn, "UPDATE lf.visits SET status=%s WHERE id=%s", (st, vid))
    return {"ok": True}


# ---------- colocation groups ----------
def group_info(conn, l, u):
    rows = q(conn, "SELECT g.user_id, g.status, g.note, u.name FROM lf.group_members g JOIN lf.users u ON u.id=g.user_id WHERE g.listing_id=%s", (l["id"],))
    me = next((r for r in rows if u and r["user_id"] == u["id"]), None)
    owner = bool(u and u["id"] == l["owner_id"])
    return {"members": [{"id": r["user_id"], "n": r["name"], "note": r["note"], "me": bool(u and r["user_id"] == u["id"])} for r in rows if r["status"] == "member"],
            "requests": [{"id": r["user_id"], "n": r["name"], "note": r["note"]} for r in rows if r["status"] == "request"] if owner else [],
            "mine": me["status"] if me else None, "owner": owner}


@app.post("/api/listings/{lid}/join")
def join(lid: int, b: dict, u=Depends(user)):
    with db() as conn:
        l = q(conn, "SELECT * FROM lf.listings WHERE id=%s AND k='colo' AND status='pub'", (lid,), one=True)
        if not l:
            raise HTTPException(404)
        q(conn, "INSERT INTO lf.group_members(listing_id,user_id,status,note) VALUES(%s,%s,'request',%s) ON CONFLICT DO NOTHING", (lid, u["id"], (b.get("note") or "")[:80]))
        notify(conn, l["owner_id"], "Demande de colocation reçue", f"{u['name']} souhaite rejoindre « {l['title']} »", "info", lid)
        return group_info(conn, l, u)


@app.post("/api/listings/{lid}/group/{uid}")
def group_decide(lid: int, uid: int, b: dict, u=Depends(user)):
    with db() as conn:
        l = q(conn, "SELECT * FROM lf.listings WHERE id=%s AND owner_id=%s", (lid, u["id"]), one=True)
        if not l:
            raise HTTPException(403)
        if b.get("accept"):
            q(conn, "UPDATE lf.group_members SET status='member' WHERE listing_id=%s AND user_id=%s", (lid, uid))
            q(conn, "UPDATE lf.listings SET members=COALESCE(members,1)+1, places=GREATEST(COALESCE(places,1)-1,0) WHERE id=%s", (lid,))
            ensure_group_conv(conn, l)
            notify(conn, uid, "Demande acceptée", f"Bienvenue dans le groupe « {l['title']} »", "ok", lid)
        else:
            q(conn, "DELETE FROM lf.group_members WHERE listing_id=%s AND user_id=%s", (lid, uid))
            notify(conn, uid, "Demande refusée", f"Le groupe « {l['title']} » n'a pas retenu votre demande.", "warn", lid)
        return group_info(conn, l, u)


@app.post("/api/listings/{lid}/leave")
def leave(lid: int, u=Depends(user)):
    with db() as conn:
        g = q(conn, "DELETE FROM lf.group_members WHERE listing_id=%s AND user_id=%s RETURNING status", (lid, u["id"]), one=True)
        if g and g["status"] == "member":
            q(conn, "UPDATE lf.listings SET members=GREATEST(COALESCE(members,1)-1,1), places=COALESCE(places,0)+1 WHERE id=%s", (lid,))
            q(conn, "DELETE FROM lf.conv_members WHERE user_id=%s AND conv_id IN (SELECT id FROM lf.convs WHERE listing_id=%s AND kind='group')", (u["id"], lid))
    return {"ok": True}


# ---------- reports & admin ----------
@app.post("/api/reports")
def report(b: dict, u=Depends(user)):
    with db() as conn:
        q(conn, "INSERT INTO lf.reports(listing_id,conv_id,user_id,reason) VALUES(%s,%s,%s,%s)",
          (b.get("listing_id") or None, b.get("conv_id") or None, u["id"], (b.get("reason") or "")[:500]))
        for a in q(conn, "SELECT id FROM lf.users WHERE role='admin'"):
            notify(conn, a["id"], "Nouveau signalement", (b.get("reason") or "")[:120], "warn", b.get("listing_id"))
    return {"ok": True}


@app.get("/api/admin/overview")
def admin_overview(u=Depends(admin)):
    with db() as conn:
        queue = q(conn, f"{LSQL} WHERE l.status='pending' OR (l.status='pub' AND l.ctrl_req) ORDER BY l.created_at", ())
        reps = q(conn, "SELECT r.*, l.title FROM lf.reports r LEFT JOIN lf.listings l ON l.id=r.listing_id WHERE r.status='open' ORDER BY r.id DESC")
        users = q(conn, "SELECT * FROM lf.users WHERE pw IS NOT NULL ORDER BY id DESC LIMIT 200")
        docs = q(conn, f"{LSQL} WHERE l.k='terrain' AND l.status='pub' AND NOT (l.badges ? 'doc') ORDER BY l.created_at", ())
        st = q(conn, "SELECT (SELECT count(*) FROM lf.users WHERE pw IS NOT NULL)::int users, (SELECT count(*) FROM lf.listings WHERE status='pub')::int pub", one=True)
    return {"queue": [out_listing(r, u) for r in queue], "docs": [out_listing(r, u) for r in docs], "stats": st,
            "reports": [{"id": r["id"], "t": ("Annonce : " + r["title"]) if r["title"] else "Conversation signalée", "r": r["reason"], "lid": r["listing_id"]} for r in reps],
            "users": [{"id": x["id"], "n": x["name"], "phone": x["phone"], "s": x["status"], "role": x["role"]} for x in users]}


@app.post("/api/admin/listings/{lid}")
def moderate(lid: int, b: dict, u=Depends(admin)):
    act = b.get("action")
    with db() as conn:
        l = q(conn, "SELECT * FROM lf.listings WHERE id=%s", (lid,), one=True)
        if not l:
            raise HTTPException(404)
        bg = list(l["badges"] or [])
        if act == "ok":
            if "ctrl" not in bg:
                bg.append("ctrl")
            q(conn, "UPDATE lf.listings SET status=CASE WHEN status='pending' THEN 'pub' ELSE status END, ctrl_req=FALSE, badges=%s WHERE id=%s", (Jsonb(bg), lid))
            notify(conn, l["owner_id"], "Annonce publiée" if l["status"] == "pending" else "Annonce contrôlée", f"« {l['title']} » a été validée par la modération.", "ok", lid)
        elif act == "no":
            q(conn, "UPDATE lf.listings SET status=CASE WHEN status='pending' THEN 'refused' ELSE status END, ctrl_req=FALSE WHERE id=%s", (lid,))
            notify(conn, l["owner_id"], "Annonce refusée", f"« {l['title']} » ne respecte pas les règles de publication.", "warn", lid)
        elif act == "info":
            notify(conn, l["owner_id"], "Informations demandées", f"La modération a besoin de précisions sur « {l['title']} ». Contactez le support.", "warn", lid)
        elif act == "doc":
            if "doc" not in bg:
                bg.append("doc")
            q(conn, "UPDATE lf.listings SET badges=%s WHERE id=%s", (Jsonb(bg), lid))
        elif act == "susp":
            q(conn, "UPDATE lf.listings SET status='susp' WHERE id=%s", (lid,))
            notify(conn, l["owner_id"], "Annonce suspendue", f"« {l['title']} » a été suspendue suite à un signalement.", "warn", lid)
        else:
            raise HTTPException(400)
    return {"ok": True}


@app.post("/api/admin/reports/{rid}")
def handle_report(rid: int, b: dict, u=Depends(admin)):
    with db() as conn:
        r = q(conn, "UPDATE lf.reports SET status='done' WHERE id=%s RETURNING listing_id", (rid,), one=True)
    if r and b.get("action") == "sus" and r["listing_id"]:
        moderate(r["listing_id"], {"action": "susp"}, u)
    return {"ok": True}


@app.post("/api/admin/users/{uid}")
def admin_user(uid: int, b: dict, u=Depends(admin)):
    if uid == u["id"]:
        raise HTTPException(400, "Impossible de vous suspendre vous-même.")
    with db() as conn:
        if b.get("reset"):
            tmp = secrets.token_hex(4)
            q(conn, "UPDATE lf.users SET pw=%s WHERE id=%s AND pw IS NOT NULL", (hash_pw(tmp), uid))
            return {"tmp": tmp}
        q(conn, "UPDATE lf.users SET status=%s WHERE id=%s", ("Suspendu" if b.get("s") == "Suspendu" else "Actif", uid))
    return {"ok": True}


INDEX = os.path.join(os.path.dirname(__file__), "..", "public", "index.html")


@app.get("/", include_in_schema=False)
def home():
    if os.path.exists(INDEX):
        return Response(open(INDEX, "rb").read(), media_type="text/html; charset=utf-8", headers={"Cache-Control": "no-cache"})
    return {"app": "LocaFiable API"}


PAGE = """<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{t} – LocaFiable</title><style>body{{font:16px/1.6 system-ui,sans-serif;max-width:720px;margin:0 auto;padding:24px;color:#0B2E4F}}h1{{font-size:26px}}h2{{font-size:19px;margin-top:28px}}</style></head>
<body><h1>{t}</h1>{b}<p style="margin-top:32px;color:#667">LocaFiable – Abidjan, Côte d'Ivoire</p></body></html>"""

PRIVACY = """<p>Dernière mise à jour : 30 novembre 2026.</p>
<h2>Données collectées</h2><p>Lors de la création d'un compte : nom, numéro de téléphone, ville et, si vous l'indiquez, adresse e-mail. Votre mot de passe est stocké sous forme chiffrée (hachage) et n'est jamais lisible.
Lorsque vous utilisez l'application : annonces et photos publiées, favoris, messages et photos envoyés, demandes de visite, signalements et notifications.</p>
<h2>Utilisation</h2><p>Ces données servent uniquement au fonctionnement du service : afficher vos annonces, mettre en relation locataires, acheteurs et annonceurs, modérer les contenus et lutter contre la fraude.
Votre numéro de téléphone n'est montré qu'aux utilisateurs connectés qui consultent l'une de vos annonces. Aucune donnée n'est vendue ni utilisée à des fins publicitaires.</p>
<h2>Hébergement et sécurité</h2><p>Les données sont hébergées chez Vercel (serveur) et Neon (base de données PostgreSQL). Les échanges sont chiffrés (HTTPS).</p>
<h2>Conservation et suppression</h2><p>Les données sont conservées tant que votre compte existe. Vous pouvez supprimer votre compte à tout moment dans l'application : Profil › Paramètres › Supprimer mon compte.
Toutes vos données (annonces, photos, favoris, messages, visites, notifications) sont alors effacées définitivement. <a href="/suppression-compte">Autres moyens de demander la suppression</a>.</p>
<h2>Vos droits</h2><p>Vous pouvez consulter et corriger vos informations dans Profil › Modifier mon profil, ou contacter l'équipe via Aide et sécurité dans l'application.</p>"""

DELETION = """<p>Pour supprimer votre compte LocaFiable et toutes les données associées :</p>
<ol><li>Ouvrez l'application LocaFiable et connectez-vous.</li><li>Allez dans <b>Profil › Paramètres</b>.</li><li>Touchez <b>Supprimer mon compte</b> et confirmez avec votre mot de passe.</li></ol>
<p>Sont supprimés immédiatement et définitivement : votre profil, vos annonces et leurs photos, vos favoris, conversations, demandes de visite et notifications. Aucune donnée n'est conservée après suppression.</p>
<p>Si vous n'avez plus accès à l'application, écrivez à l'équipe LocaFiable depuis la rubrique « Aide et sécurité » ou contactez l'administrateur en indiquant le numéro de téléphone du compte : la suppression est effectuée sous 30 jours.</p>"""


@app.get("/confidentialite", include_in_schema=False)
def privacy_page():
    return Response(PAGE.format(t="Politique de confidentialité", b=PRIVACY), media_type="text/html; charset=utf-8")


@app.get("/suppression-compte", include_in_schema=False)
def deletion_page():
    return Response(PAGE.format(t="Suppression de compte", b=DELETION), media_type="text/html; charset=utf-8")


@app.get("/api/health")
def health():
    with db() as conn:
        q(conn, "SELECT 1")
    return {"ok": True}


# ---------- demo seed (example listings, owned by non-login accounts) ----------
def seed(c):
    def ex(sql, a=()):
        c.execute(sql.replace("lf.", S + "."), a)
        return c.fetchone() if c.description else None
    owners = [ex("INSERT INTO lf.users(phone,name,kind,badges) VALUES(NULL,%s,%s,%s) RETURNING id", (n, k, Jsonb(b)))["id"]
              for n, k, b in (("Kouassi Immobilier", "Agence", ["tel", "id"]), ("M. Yao Konan", "Particulier", ["tel"]), ("Aïcha Diabaté", "Particulier", ["tel", "id"]))]
    L = [("loc", "Maison 3 pièces", "Cocody", "Riviera Golf", 350000, 3, 2, 95, None, None, None, None, ["ctrl"], 205, 62, 40, None, 0, ["Parking", "Cour", "Climatisation", "Eau", "Électricité", "Internet"], "Maison lumineuse dans une rue calme, proche des écoles et des commerces. Grand séjour, cuisine équipée, cour arrière ombragée.", ""),
         ("loc", "Studio", "Yopougon", "Sideci", 90000, 1, 1, 28, None, None, None, None, [], 265, 16, 44, None, 1, ["Eau", "Électricité"], "Studio pratique avec coin cuisine et douche moderne, à 5 minutes du marché.", ""),
         ("loc", "Appartement 2 chambres", "Marcory", "Zone 4", 220000, 2, 1, 70, None, None, None, None, ["ctrl"], 28, 55, 70, None, 0, ["Parking", "Climatisation", "Eau", "Électricité", "Gardien"], "Appartement au 2e étage d'une résidence sécurisée, balcon, deux chambres climatisées.", ""),
         ("vente", "Villa 5 pièces", "Bingerville", "Cité Feh Kessé", 85000000, 5, 3, 260, 600, 2, None, None, ["ctrl", "doc"], 160, 88, 30, None, 0, ["Parking", "Cour", "Piscine", "Gardien", "Forage"], "Villa duplex récente sur 600 m², piscine, cuisine américaine, cour pavée. Documents à vérifier auprès du vendeur.", ""),
         ("terrain", "Terrain de 500 m²", "Bondoukou", "Quartier Résidentiel", 5000000, None, None, 500, None, None, None, None, [], 75, 0, 0, "420 km", 1, [], "Terrain plat, viabilisé (eau, électricité à proximité), accès par voie latéritique.", "Attestation villageoise"),
         ("terrain", "Terrain de 400 m²", "Grand-Bassam", "Mondoukou", 12000000, None, None, 400, None, None, None, None, [], 45, 93, 86, None, 2, [], "Terrain à 800 m de la plage, zone en plein développement.", "Lettre d'attribution"),
         ("colo", "Colocation à 4 personnes", "Cocody", "Angré", 60000, None, None, None, None, None, 3, 1, [], 200, 63, 22, None, 2, ["Internet", "Eau", "Électricité", "Meublé"], "Grande maison partagée, chaque membre a sa chambre. Salon et cuisine communs.", ""),
         ("loc", "Appartement meublé 3 pièces", "Plateau", "Avenue Chardy", 450000, 2, 2, 85, None, None, None, None, ["ctrl"], 215, 47, 55, None, 0, ["Meublé", "Climatisation", "Internet", "Gardien", "Parking"], "Appartement entièrement meublé au cœur du quartier des affaires, vue sur la lagune.", ""),
         ("vente", "Duplex 4 pièces", "Cocody", "Riviera 3", 65000000, 4, 3, 180, 300, 2, None, None, ["ctrl"], 190, 72, 33, None, 2, ["Parking", "Cour", "Gardien"], "Duplex en résidence fermée, finitions soignées, terrasse à l'étage.", ""),
         ("terrain", "Terrain de 600 m²", "Songon", "Songon Agban", 9000000, None, None, 600, None, None, None, None, ["ctrl", "doc"], 95, 6, 58, None, 0, [], "Terrain avec ACD déclaré, borné, idéal pour une résidence familiale.", "ACD (Arrêté de concession définitive)"),
         ("loc", "Studio moderne", "Cocody", "Angré 8e tranche", 120000, 1, 1, 32, None, None, None, None, [], 300, 60, 18, None, 1, ["Climatisation", "Eau", "Électricité"], "Studio neuf, carrelage moderne, cuisine équipée, parking moto.", "")]
    for i, (k, t, c_, qu, p, r, b, s, land, lv, mb, pl, bg, hue, x, y, far, o, eq, d, doc) in enumerate(L):
        lid = ex("""INSERT INTO lf.listings(owner_id,k,title,city,quartier,price,rooms,baths,surface,land,levels,members,places,badges,hue,x,y,far,equipment,descr,doc,
               status,demo,views,contacts,created_at) VALUES(%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,'pub',TRUE,%s,%s,now()-%s*interval '1 day') RETURNING id""",
                 (owners[o], k, t, c_, qu, p, r, b, s, land, lv, mb, pl, Jsonb(bg), hue, x, y, far, Jsonb(eq), d, doc, random.randint(20, 200), random.randint(0, 15), i))["id"]
        if k == "colo":
            ex("INSERT INTO lf.group_members(listing_id,user_id,status,note) VALUES(%s,%s,'member','Organisateur')", (lid, owners[o]))
