// Stand-ins for the services the site talks to, so tests never reach a real one. Used in-process by the
// unit tests and over HTTP by the browser tests (tests/mock-server.mjs).

/** @typedef {{ id: string, to: string, from: string, subject: string, text: string, html: string, reply_to?: string }} Email */

export function fakes() {
  const s = { emails: /** @type {Email[]} */ ([]), tried: 0, data: new Map(), sets: new Map(), sessions: new Map(), once: new Map(), checkouts: /** @type {Record<string, string>[]} */ ([]), emailDown: false, badReplyTo: "", monthly: "", portal: "", stripeDown: false, storeDown: false, slow: 0 };

  function redis([cmd, key, ...a]) {
    const set = () => s.sets.get(key) ?? s.sets.set(key, new Set()).get(key);
    switch (cmd) {
      case "GET": return s.data.get(key) ?? null;
      case "EXISTS": return s.data.has(key) ? 1 : 0;
      case "SET": if (a.includes("NX") && s.data.has(key)) return null; s.data.set(key, String(a[0])); return "OK";
      case "INCR": s.data.set(key, String(Number(s.data.get(key) ?? 0) + 1)); return Number(s.data.get(key));
      case "DEL": return s.data.delete(key) ? 1 : 0;
      case "SADD": set().add(a[0]); return 1;
      case "SREM": return set().delete(a[0]) ? 1 : 0;
      case "SISMEMBER": return set().has(a[0]) ? 1 : 0;
      case "SMEMBERS": return [...set()];
      case "SCARD": return set().size;
    }
    throw new Error(`Fake store: ${cmd}`);
  }

  // Answers a call to a service, or null if it isn't one of ours.
  function answer(url, body, headers = {}) {
    if (url.includes("api.resend.com")) {
      s.tried++;
      if (s.emailDown) return [500, { message: "down" }];
      if (s.badReplyTo && JSON.parse(body).reply_to === s.badReplyTo) return [422, { message: "Invalid reply_to" }];
      const id = headers["Idempotency-Key"] ?? headers["idempotency-key"];
      const sent = s.emails.find((e) => e.id === id);
      if (sent && sent.text !== JSON.parse(body).text) return [409, { name: "invalid_idempotent_request" }];
      if (!s.emails.some((e) => e.id === id)) s.emails.push({ id, ...JSON.parse(body) });
      return [200, { id }];
    }
    if (url.includes("api.stripe.com")) {
      if (url.includes("invoice_payments")) return [200, { data: s.monthly ? [{ invoice: "in_1" }] : [] }];
      if (url.includes("/invoices/")) return [200, { parent: { subscription_details: { subscription: s.monthly } } }];
      if (s.stripeDown) return [500, { error: { code: "down" } }];
      if (url.includes("billing_portal/configurations")) return [200, { data: [{ login_page: { enabled: !!s.portal, url: s.portal || null } }] }];
      const [, id, end] = url.match(/checkout\/sessions\/([^?/]+)(\/expire)?/) ?? [];
      if (end) return s.sessions.set(id, { ...s.sessions.get(id), status: "expired" }), [200, s.sessions.get(id)];
      if (id) return s.sessions.has(id) ? [200, s.sessions.get(id)] : [404, { error: { code: "resource_missing" } }];
      const once = headers["Idempotency-Key"] ?? headers["idempotency-key"];
      if (once && s.once.has(once)) return [200, s.sessions.get(s.once.get(once))];
      const form = Object.fromEntries(new URLSearchParams(body));
      s.checkouts.push(form);
      const made = `cs_test_made${String(s.checkouts.length).padStart(10, "0")}`;
      const amount = Object.keys(form).filter((k) => k.endsWith("[unit_amount]")).reduce((n, k) => n + Number(form[k]), 0);
      s.sessions.set(made, { id: made, status: "open", payment_status: "unpaid", amount_total: amount, currency: form["line_items[0][price_data][currency]"], url: `https://checkout.stripe.com/c/pay/${made}`, metadata: Object.fromEntries(Object.entries(form).flatMap(([k, v]) => (k.startsWith("metadata[") ? [[k.slice(9, -1), v]] : []))) });
      if (once) s.once.set(once, made);
      return [200, s.sessions.get(made)];
    }
    if (url.includes("store.test") && url.endsWith("/multi-exec") && !s.storeDown) return [200, JSON.parse(body).map((c) => ({ result: redis(c) }))];
    if (url.includes("store.test")) return s.storeDown ? [500, { error: "down" }] : [200, { result: redis(JSON.parse(body)) }];
    return null;
  }
  return { state: s, answer };
}
