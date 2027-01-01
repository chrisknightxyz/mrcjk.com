// Loaded into the test server with NODE_OPTIONS: sends every outside call to tests/mock-server.mjs and
// refuses anything it doesn't know, so a test run can't email anyone or touch Stripe.
const real = globalThis.fetch;
const base = `http://127.0.0.1:${process.env.MOCK_PORT ?? 3011}/`;
globalThis.fetch = (input, init) => {
  const url = String(input?.url ?? input);
  if (/^https:\/\/(api\.resend\.com|api\.stripe\.com|store\.test)/.test(url)) return real(base + url, init);
  if (/^https?:\/\/(localhost|127\.0\.0\.1)[:/]/.test(url)) return real(input, init);
  return Promise.reject(new Error(`Blocked in tests: ${url}`));
};

// Next's own picture server waits forever for a picture whose first visitor left while it was loading, and then so does everyone
// after them. Tests leave pages early all the time, so here it doesn't tie a picture to one visitor's connection. Vercel serves the
// live site's pictures itself, without this code.
// eslint-disable-next-line @typescript-eslint/no-require-imports -- loaded by Node before anything else, so it can't be a module
const Module = require("module");
const load = Module._load;
Module._load = function (name, ...rest) {
  const m = load.call(this, name, ...rest);
  return name === "./lib/mock-request" ? { ...m, createRequestResponseMocks: (o) => m.createRequestResponseMocks({ ...o, socket: undefined }) } : m;
};
