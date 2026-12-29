// The stand-in services over HTTP, for the browser tests. GET /state reads what was sent; POST /state
// changes how they behave, e.g. {"emailDown":true}; POST /reset clears everything.
import { createServer } from "node:http";
import { fakes } from "./fakes.mjs";

let f = fakes();
const replacer = (_, v) => (v instanceof Map ? Object.fromEntries(v) : v instanceof Set ? [...v] : v);
createServer(async (req, res) => {
  let body = "";
  for await (const c of req) body += c;
  const send = (status, data) => res.writeHead(status, { "Content-Type": "application/json" }).end(JSON.stringify(data, replacer));
  if (req.url === "/reset") return (f = fakes()), send(200, {});
  if (req.url === "/state" && req.method === "GET") return send(200, f.state);
  if (req.url === "/state") {
    const { sessions, ...rest } = JSON.parse(body);
    Object.assign(f.state, rest);
    for (const [k, v] of Object.entries(sessions ?? {})) f.state.sessions.set(k, v);
    return send(200, {});
  }
  if (f.state.slow && req.url.includes("resend")) await new Promise((r) => setTimeout(r, f.state.slow));
  const a = f.answer(req.url.slice(1), body, req.headers);
  return a ? send(...a) : send(404, {});
}).listen(Number(process.env.MOCK_PORT ?? 3011), "127.0.0.1");
