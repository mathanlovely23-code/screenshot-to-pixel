const PORT = 20000 + ([..."Linkdrop"].reduce((hash, char) => (hash * 31 + char.charCodeAt(0)) >>> 0, 0) % 12000);
const HOST = `127.0.0.1:${PORT}`;
const ORIGIN = `http://${HOST}`;
function isOwnUrl(value) {
  try { return new URL(value).origin === ORIGIN; } catch { return false; }
}
function isAllowedRequest(method, headers) {
  if (headers.host !== HOST || (headers.origin && headers.origin !== ORIGIN)) return false;
  const site = headers["sec-fetch-site"];
  const navigation = method === "GET" && headers["sec-fetch-mode"] === "navigate" && headers["sec-fetch-dest"] === "document";
  return !site || site === "same-origin" || site === "none" || navigation;
}
function allowPermission(permission, url, mediaTypes = []) {
  if (!isOwnUrl(url)) return false;
  if (permission === "clipboard-sanitized-write") return true;
  return permission === "media" && mediaTypes.length > 0 && mediaTypes.every((type) => type === "video");
}
module.exports = { PORT, HOST, ORIGIN, isOwnUrl, isAllowedRequest, allowPermission };