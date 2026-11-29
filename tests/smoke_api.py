"""End-to-end API smoke test: python tests/smoke_api.py http://localhost:8800"""
import base64, sys, httpx, random
B = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8800"
c = httpx.Client(base_url=B, timeout=30)
def call(m, p, tok=None, **kw):
    r = c.request(m, p, headers={"Authorization": f"Bearer {tok}"} if tok else {}, **kw)
    assert r.status_code < 400, (m, p, r.status_code, r.text)
    return r.json() if r.headers.get("content-type", "").startswith("application/json") else r
ph = lambda: "07" + "".join(random.choice("0123456789") for _ in range(8))
a = call("POST", "/api/auth/register", json={"name": "Admin Test", "phone": ph(), "password": "secret12"})
b = call("POST", "/api/auth/register", json={"name": "Bailleur Test", "phone": ph(), "password": "secret12"})
A, Bt = a["token"], b["token"]
print("roles", a["user"]["role"], b["user"]["role"])
bad = c.post("/api/auth/login", json={"phone": b["user"]["phone"], "password": "wrong"}); assert bad.status_code == 401
call("POST", "/api/auth/login", json={"phone": b["user"]["phone"], "password": "secret12"})
png = "data:image/png;base64," + base64.b64encode(bytes.fromhex("89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d49444154789c6360000002000154a24f5d0000000049454e44ae426082")).decode()
l = call("POST", "/api/listings", Bt, json={"k": "loc", "t": "Studio test", "c": "Abidjan", "q": "Cocody", "p": "150 000", "r": 1, "photos": [png]})
assert l["st"] == "pending" and len(l["photos"]) == 1
assert not any(x["id"] == l["id"] for x in call("GET", "/api/listings"))
ov = call("GET", "/api/admin/overview", A); assert any(x["id"] == l["id"] for x in ov["queue"])
assert c.get("/api/admin/overview", headers={"Authorization": f"Bearer {Bt}"}).status_code == 403
call("POST", f"/api/admin/listings/{l['id']}", A, json={"action": "ok"})
assert any(x["id"] == l["id"] for x in call("GET", "/api/listings?q=studio test"))
assert call("GET", l["photos"][0]).status_code == 200
call("PUT", f"/api/favorites/{l['id']}", A); assert call("GET", "/api/favorites", A)[0]["id"] == l["id"]
d = call("GET", f"/api/listings/{l['id']}", A); assert d["owner"]["tel"].startswith("+225")
cv = call("POST", "/api/conversations", A, json={"listing_id": l["id"]})
call("POST", f"/api/conversations/{cv['id']}/messages", A, json={"t": "Bonjour, toujours disponible ?"})
assert call("GET", "/api/counts", Bt)["msgs"] == 1
msgs = call("GET", f"/api/conversations/{cv['id']}/messages", Bt); assert msgs[0]["t"].startswith("Bonjour")
call("POST", f"/api/conversations/{cv['id']}/messages", Bt, json={"t": "Oui !", "img": png})
v = call("POST", "/api/visits", A, json={"listing_id": l["id"], "day": "sam. 5 déc.", "slot": "10h–12h"})
assert call("GET", "/api/visits/received", Bt)[0]["id"] == v["id"]
call("PATCH", f"/api/visits/{v['id']}", Bt, json={"s": "Confirmée"}); assert call("GET", "/api/visits", A)[0]["s"] == "Confirmée"
call("POST", "/api/reports", A, json={"listing_id": l["id"], "reason": "Test"})
rep = call("GET", "/api/admin/overview", A)["reports"][0]; call("POST", f"/api/admin/reports/{rep['id']}", A, json={"action": "done"})
col = call("POST", "/api/listings", A, json={"k": "colo", "t": "Coloc test", "c": "Abidjan", "q": "Angré", "p": 50000, "mb": 1, "pl": 2})
call("POST", f"/api/admin/listings/{col['id']}", A, json={"action": "ok"})
g = call("POST", f"/api/listings/{col['id']}/join", Bt, json={}); assert g["mine"] == "request"
g = call("POST", f"/api/listings/{col['id']}/group/{b['user']['id']}", A, json={"accept": True}); assert len(g["members"]) == 2
gc = call("POST", "/api/conversations", Bt, json={"listing_id": col["id"], "group": True}); assert gc["kind"] == "group"
call("PATCH", f"/api/listings/{l['id']}", Bt, json={"st": "susp"}); assert call("GET", "/api/my/listings", Bt)[0]["st"] == "susp"
print("stats", call("GET", "/api/my/stats", Bt)["days"][-1], "notifs", len(call("GET", "/api/notifications", A)))
call("POST", "/api/conversations", A, json={"support": True})
print("SMOKE OK")
