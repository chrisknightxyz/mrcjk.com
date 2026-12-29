// The one place enquiries and orders are kept: a Redis database reached over HTTPS (Upstash, added from
// Vercel > Storage, which sets both variables). Everything here throws when the store is missing or
// down, so callers decide what the visitor sees.

const config = () => ({ url: process.env.KV_REST_API_URL, token: process.env.KV_REST_API_TOKEN });

export const storeReady = () => !!(config().url && config().token);

type Command = (string | number)[];

// After a timeout, fail at once for a while: several waits in a row would outlast the visitor's browser.
let hungUntil = 0;

// Saving an enquiry matters more than a quick answer, so it always gets its own try.
export const tryAgain = () => void (hungUntil = 0);

async function call(path: string, body: unknown, name: string | number) {
  const { url, token } = config();
  if (!url || !token) throw new Error("Store is not set up");
  if (Date.now() < hungUntil) throw new Error("Store is not answering");
  const hung = (e: Error) => {
    if (e.name === "TimeoutError") hungUntil = Date.now() + 15_000;
  };
  const res = await fetch(`${url.replace(/\/$/, "")}${path}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
    signal: AbortSignal.timeout(3000),
  }).catch((e: Error) => {
    hung(e);
    throw e;
  });
  const data = await res.json().catch(hung);
  if (!res.ok || !data || data.error) throw new Error(`Store failed: ${name} ${res.status}`);
  return data;
}

export const redis = async <T = unknown>(...command: Command) => (await call("", command, command[0])).result as T;

// Several commands that all happen or none do, with nothing else in between.
export async function together(...commands: Command[]): Promise<unknown[]> {
  const data = (await call("/multi-exec", commands, "together")) as { result?: unknown; error?: string }[];
  if (!Array.isArray(data) || data.some((d) => d.error)) throw new Error("Store failed: together");
  return data.map((d) => d.result);
}
