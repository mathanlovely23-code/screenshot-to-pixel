const { test } = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");
const { HOST, ORIGIN, isOwnUrl, isAllowedRequest, allowPermission } = require("./policy.cjs");
const { createProxy, listen, waitForServer } = require("./local-server.cjs");
const builder = require("./builder.cjs");
const { spawnSync } = require("node:child_process");
const path = require("node:path");

test("installer generation refuses non-Windows hosts", { skip: process.platform === "win32" }, () => {
  const result = spawnSync(process.execPath, [path.join(__dirname, "build.cjs")], { encoding: "utf8" });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /must run on Windows/);
});

test("Windows installer is NSIS x64 and bundles the app's server", () => {
  assert.deepEqual(builder.win.target, [{ target: "nsis", arch: ["x64"] }]);
  assert.equal(builder.extraResources[0].from, "desktop-dist");
  assert.equal(builder.extraResources[0].to, "desktop-dist");
});
test("nested app routes remain on the same stable local origin", () => {
  assert.equal(isOwnUrl(`${ORIGIN}/receive`), true);
  assert.equal(isOwnUrl(`${ORIGIN}.evil.test/receive`), false);
  assert.equal(isOwnUrl("file:///receive"), false);
});
test("scanner camera is permitted only for this app, without microphone access", () => {
  assert.equal(allowPermission("media", `${ORIGIN}/receive`, ["video"]), true);
  assert.equal(allowPermission("media", "https://example.com", ["video"]), false);
  assert.equal(allowPermission("media", ORIGIN, ["video", "audio"]), false);
  assert.equal(allowPermission("media", ORIGIN, []), false);
});
test("connection code clipboard writes are permitted only for this app", () => {
  assert.equal(allowPermission("clipboard-sanitized-write", ORIGIN), true);
  assert.equal(allowPermission("clipboard-sanitized-write", "https://example.com"), false);
});
test("foreign sites cannot issue requests to the local app", () => {
  assert.equal(isAllowedRequest("POST", { host: HOST, origin: "https://example.com" }), false);
  assert.equal(isAllowedRequest("GET", { host: HOST, "sec-fetch-site": "cross-site" }), false);
  assert.equal(isAllowedRequest("GET", { host: "evil.test" }), false);
  assert.equal(isAllowedRequest("POST", { host: HOST, origin: ORIGIN }), true);
});
test("proxy preserves nested routes, POST bodies and multiple cookies", async () => {
  const upstream = http.createServer((req, res) => {
    const chunks = [];
    req.on("data", (chunk) => chunks.push(chunk));
    req.on("end", () => {
      res.writeHead(201, { "content-type": "application/json", "set-cookie": ["first=1; HttpOnly", "second=2; HttpOnly"] });
      res.end(JSON.stringify({ path: req.url, method: req.method, body: Buffer.concat(chunks).toString() }));
    });
  });
  await listen(upstream, 0);
  const proxy = createProxy(upstream.address().port);
  await listen(proxy, 0);
  try {
    const response = await new Promise((resolve, reject) => {
      const req = http.request({ hostname: "127.0.0.1", port: proxy.address().port, path: "/api/test?x=1", method: "POST", headers: { host: HOST, origin: ORIGIN } }, (res) => {
        const chunks = [];
        res.on("data", (chunk) => chunks.push(chunk));
        res.on("end", () => resolve({ status: res.statusCode, cookies: res.headers["set-cookie"], data: JSON.parse(Buffer.concat(chunks).toString()) }));
      });
      req.on("error", reject);
      req.end("selected-file-metadata");
    });
    assert.equal(response.status, 201);
    assert.deepEqual(response.cookies, ["first=1; HttpOnly", "second=2; HttpOnly"]);
    assert.deepEqual(response.data, { path: "/api/test?x=1", method: "POST", body: "selected-file-metadata" });
  } finally {
    await Promise.all([new Promise((resolve) => proxy.close(resolve)), new Promise((resolve) => upstream.close(resolve))]);
  }
});
test("startup rejects a failing server instead of showing a blank window", async () => {
  const server = http.createServer((_req, res) => res.writeHead(500).end());
  await listen(server, 0);
  try { await assert.rejects(waitForServer(server.address().port, () => false), /HTTP 500/); }
  finally { await new Promise((resolve) => server.close(resolve)); }
});