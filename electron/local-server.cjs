const http = require("node:http");
const { PORT, isAllowedRequest } = require("./policy.cjs");

function createProxy(port) {
  return http.createServer((req, res) => {
    if (!isAllowedRequest(req.method, req.headers)) return res.writeHead(403).end();
    const upstream = http.request({ hostname: "127.0.0.1", port, path: req.url, method: req.method, headers: req.headers }, (response) => {
      res.writeHead(response.statusCode ?? 502, response.headers);
      response.pipe(res);
    });
    upstream.on("error", () => { if (!res.headersSent) res.writeHead(502); res.end("Application server unavailable."); });
    req.on("aborted", () => upstream.destroy());
    res.on("close", () => upstream.destroy());
    req.pipe(upstream);
  });
}

function listen(server, port = PORT) {
  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, "127.0.0.1", () => { server.removeListener("error", reject); resolve(); });
  });
}
async function reservePort() {
  const server = http.createServer();
  await listen(server, 0);
  const address = server.address();
  await new Promise((resolve) => server.close(resolve));
  if (!address || typeof address === "string") throw new Error("Unable to allocate a local server port.");
  return address.port;
}
async function waitForServer(port, isQuitting) {
  for (let attempt = 0; attempt < 150; attempt++) {
    if (isQuitting()) throw new Error("Startup cancelled.");
    try {
      const response = await fetch(`http://127.0.0.1:${port}/`, { signal: AbortSignal.timeout(1000) });
      await response.body?.cancel();
      if (response.ok) return;
      if (response.status >= 500) throw new Error(`The bundled application returned HTTP ${response.status}.`);
    } catch (error) {
      if (String(error.message).includes("bundled application")) throw error;
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw new Error("The bundled application server did not become ready.");
}
module.exports = { createProxy, listen, reservePort, waitForServer };