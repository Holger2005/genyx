import assert from "node:assert/strict";
import { test } from "node:test";
import { onRequest } from "../../functions/prueba-crm.js";

const origin = "https://genyx-7us.pages.dev";
const code = "fake-unit-test-code-abcd0123456789";
const params = (fields) => new URLSearchParams(fields);
function context({
  body,
  method = body ? "POST" : "GET",
  site = origin,
  requestOrigin = origin,
} = {}) {
  const sent = [];
  const env = {
    GENYX_WEB_LAB_CODE: code,
    GENYX_WEB_LAB_UNTIL: new Date(Date.now() + 1_000_000).toISOString(),
    GENYX_WEB_LAB_QUEUE: { send: async (...args) => sent.push(args) },
  };
  const request = new Request(site + "/prueba-crm", {
    method,
    headers: { Origin: requestOrigin },
    body,
  });
  return { request, env, sent };
}

test("page and producer fail closed without explicit time, secret or site origin", async () => {
  const wrongSite = context({ site: "https://branch.example.test" });
  assert.equal((await onRequest(wrongSite)).status, 404);
  const c = context();
  delete c.env.GENYX_WEB_LAB_CODE;
  assert.equal((await onRequest(c)).status, 404);
  const expired = context();
  expired.env.GENYX_WEB_LAB_UNTIL = new Date(0).toISOString();
  assert.equal((await onRequest(expired)).status, 404);
  const notBound = context();
  delete notBound.env.GENYX_WEB_LAB_QUEUE;
  assert.equal((await onRequest(notBound)).status, 404);
});

test("the form does not expose a secret, connection string, or personal input", async () => {
  const res = await onRequest(context());
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("cache-control"), "no-store");
  assert.equal(res.headers.get("referrer-policy"), "same-origin");
  const page = await res.text();
  assert.match(page, /type="password"/);
  assert.doesNotMatch(page, new RegExp(code));
  assert.doesNotMatch(page, /textarea|patient|name="email"/i);
});

test("rejects unauthorized, malformed, and oversized input without enqueueing", async () => {
  for (const [c, status] of [
    [context({ body: params({ code }), requestOrigin: "https://other.example" }), 403],
    [context({ body: params({ code: "fake-incorrect-abcdefghijkl" }) }), 403],
    [context({ body: params({ code, extra: "fake" }) }), 400],
    [context({ body: params({ code: "x".repeat(600) }) }), 400],
    [context({ body: '{"code":"fake"}' }), 415],
  ]) {
    assert.equal((await onRequest(c)).status, status);
    assert.deepEqual(c.sent, []);
  }
});

test("only enqueues the fixed fixture and reports queued, not persisted", async () => {
  const c = context({ body: params({ code }) });
  const res = await onRequest(c);
  assert.equal(res.status, 202);
  assert.match(await res.text(), /Aún no está confirmada/);
  assert.equal(c.sent.length, 1);
  assert.deepEqual(JSON.parse(c.sent[0][0]), {
    schemaVersion: 1,
    testOnly: true,
    source: "genyx-form-lab",
    requestId: "genyx-test-form-web-001",
    locale: "es",
    service: "automation",
    timeline: "urgent",
  });
  assert.deepEqual(c.sent[0][1], { contentType: "text" });
  assert.doesNotMatch(c.sent[0][0], new RegExp(code));
});

test("never confirms enqueue when Cloudflare fails", async () => {
  const c = context({ body: params({ code }) });
  c.env.GENYX_WEB_LAB_QUEUE.send = async () => {
    throw new Error("simulated");
  };
  assert.equal((await onRequest(c)).status, 503);
});
