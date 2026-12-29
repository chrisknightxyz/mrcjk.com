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
