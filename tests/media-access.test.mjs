import test from "node:test";
import assert from "node:assert/strict";
import { startIsolatedServer, owner, storage } from "./isolated-server.mjs";

test("owner media access requires a valid, unexpired session", async () => {
  const app = await startIsolatedServer();
  const request = (route, options) => fetch(app.url + route, options);
  const login = () => request("/api/admin/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(owner) });
  try {
    const anonymous = await request("/api/admin/media/1/access");
    assert.equal(anonymous.status, 401);
    assert.match(anonymous.headers.get("cache-control"), /no-store/);
    assert.equal((await request("/api/admin/media/1/access", { headers: { cookie: "portfolio_admin=forged" } })).status, 401);
    assert.equal((await request("/api/admin/login", { method: "POST", body: JSON.stringify({ ...owner, password: "wrong" }) })).status, 401);
    const session = await login();
    assert.equal(session.status, 200);
    assert.match(session.headers.get("set-cookie"), /HttpOnly; SameSite=Strict/);
    const cookie = session.headers.get("set-cookie").split(";")[0];
    const access = (route) => request(route, { headers: { cookie } });
    const original = await access("/api/admin/media/1/access");
    assert.equal(original.status, 200);
    assert.deepEqual(await original.json(), { url: storage + "photo.jpg", downloadUrl: storage + "photo.jpg?download=Test-photo.jpg" });
    assert.equal((await (await access("/api/admin/media/1/access?asset=gallery&index=0")).json()).url, storage + "gallery.jpg");
    assert.equal((await (await access("/api/admin/media/1/access?asset=thumbnail")).json()).url, storage + "thumb.jpg");
    assert.equal((await access("/api/admin/media/1/access?asset=gallery&index=-1")).status, 400);
    assert.equal((await access("/api/admin/media/1/access?asset=gallery&index=9")).status, 404);
    assert.equal((await access("/api/admin/media/1/access?asset=invalid")).status, 400);
    assert.equal((await access("/api/admin/media/999/access")).status, 404);
    assert.equal((await access("/api/admin/media/4/access")).status, 400);
    assert.equal((await (await access("/api/admin/media/3/access")).json()).downloadUrl, null);
    const overwrite = await request("/api/admin/setup", { method: "POST", body: JSON.stringify({ email: "intruder@example.test", password: "wrong-new-password" }) });
    assert.equal(overwrite.status, 409);
    assert.equal((await login()).status, 200);
    await request("/api/admin/logout", { method: "POST", headers: { cookie } });
    assert.equal((await access("/api/admin/media/1/access")).status, 401);
    const fresh = await login();
    const freshCookie = fresh.headers.get("set-cookie").split(";")[0];
    const now = Date.now;
    try {
      Date.now = () => now() + 3 * 60 * 60 * 1000;
      assert.equal((await request("/api/admin/media/1/access", { headers: { cookie: freshCookie } })).status, 401);
    } finally { Date.now = now; }
  } finally { await app.close(); }
});

test("production owner setup cannot be claimed anonymously", async () => {
  const app = await startIsolatedServer({ production: true, configured: false });
  try {
    const response = await fetch(app.url + "/api/admin/setup", { method: "POST", body: JSON.stringify(owner) });
    assert.equal(response.status, 403);
  } finally { await app.close(); }
});
