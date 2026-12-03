import test from "node:test";
import assert from "node:assert/strict";
import { startIsolatedServer, owner } from "./isolated-server.mjs";

test("social metrics: owner-only create/edit, validation, persistence, clearing and legacy media", async () => {
  const app = await startIsolatedServer();
  try {
    const request = (route, options = {}) => fetch(app.url + route, options);
    const body = { type: "video", title: "Social campaign", url: "https://example.test/video.mp4",
      description: "Campaign description stays intact.", socialMetrics: { views: 12000, likes: 420, comments: 0, saves: 82 } };
    assert.equal((await request("/api/media", { method: "POST", body: JSON.stringify(body) })).status, 401);
    assert.equal((await request("/api/media/2", { method: "PUT", body: JSON.stringify(body) })).status, 401);
    const session = await request("/api/admin/login", { method: "POST", body: JSON.stringify(owner) });
    const cookie = session.headers.get("set-cookie").split(";")[0];
    const write = (route, data, method = "PUT") => request(route, { method, headers: { cookie, "content-type": "application/json" }, body: JSON.stringify(data) });
    const list = async () => (await request("/api/media")).json();
    assert.equal((await list()).find(item => item.id === 2).socialMetrics, null);
    const created = await write("/api/media", body, "POST");
    assert.equal(created.status, 201);
    const item = await created.json();
    const route = "/api/media/" + item.id;
    assert.deepEqual(item.socialMetrics, body.socialMetrics);
    assert.deepEqual((await list()).find(entry => entry.id === item.id).socialMetrics, body.socialMetrics);
    const unchanged = await write(route, { featured: true });
    assert.deepEqual((await unchanged.json()).socialMetrics, body.socialMetrics);
    for (const invalid of [-1, 0.5, "100", "1e4", true, Number.MAX_SAFE_INTEGER + 1, {}, []]) {
      assert.equal((await write(route, { socialMetrics: { views: invalid } })).status, 400);
    }
    for (const invalid of [[], "100", { shares: 2 }]) {
      assert.equal((await write(route, { socialMetrics: invalid })).status, 400);
    }
    assert.deepEqual((await list()).find(entry => entry.id === item.id).socialMetrics, body.socialMetrics);
    assert.equal((await write("/api/media/1", { socialMetrics: { views: 10 } })).status, 400);
    assert.equal((await write("/api/media", { ...body, type: "photo" }, "POST")).status, 400);
    const partial = await write(route, { socialMetrics: { views: Number.MAX_SAFE_INTEGER, likes: null, saves: 0 } });
    assert.deepEqual((await partial.json()).socialMetrics, { views: Number.MAX_SAFE_INTEGER, saves: 0 });
    assert.equal((await list()).find(entry => entry.id === item.id).description, body.description);
    assert.equal((await (await write(route, { socialMetrics: null })).json()).socialMetrics, null);
    assert.equal((await (await write(route, { socialMetrics: {} })).json()).socialMetrics, null);
    await write(route, { socialMetrics: { views: 100 } });
    assert.equal((await (await write(route, { type: "photo" })).json()).socialMetrics, null);
    assert.equal((await list()).find(entry => entry.id === item.id).socialMetrics, null);
  } finally { await app.close(); }
});
