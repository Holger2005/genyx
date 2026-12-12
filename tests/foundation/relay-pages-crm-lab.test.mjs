import assert from "node:assert/strict";
import { test } from "node:test";
import { relayOnce } from "../../scripts/relay-pages-crm-lab.mjs";

const env = {
  GENYX_CF_ACCOUNT_ID: "a".repeat(32),
  GENYX_CF_QUEUE_ID: "b".repeat(32),
  GENYX_CF_QUEUE_TOKEN: "fake-fixture-cloud",
  GENYX_N8N_TEST_TOKEN: "fake-fixture-local",
};
const requestId = "genyx-test-form-web-001";
const fixture = {
  schemaVersion: 1,
  testOnly: true,
  source: "genyx-form-lab",
  requestId,
  locale: "es",
  service: "automation",
  timeline: "urgent",
};
const receipt = {
  ok: true,
  testOnly: true,
  persisted: true,
  requestId,
  stage: "new",
  priority: "high",
};

function transport({
  body = JSON.stringify(fixture),
  empty,
  response = Response.json(receipt),
} = {}) {
  const calls = [];
  const send = async (url, options) => {
    calls.push({ url, options });
    if (url.endsWith("/pull")) {
      const messages = empty ? [] : [{ body, lease_id: "lease-example" }];
      return Response.json({ success: true, result: { messages } });
    }
    if (url.endsWith("/ack")) return Response.json({ success: true, result: {} });
    return response;
  };
  return { calls, send };
}

test("only acknowledges after a valid local CRM receipt", async () => {
  const { calls, send } = transport();
  assert.deepEqual(await relayOnce(env, send), { status: "confirmed", requestId });
  assert.deepEqual(
    calls.map(({ url }) => new URL(url).hostname),
    ["api.cloudflare.com", "127.0.0.1", "api.cloudflare.com"],
  );
  assert.equal(calls[1].options.headers.Authorization, undefined);
  assert.equal(calls[1].options.headers["X-Genyx-Test-Token"], env.GENYX_N8N_TEST_TOKEN);
  assert.equal(calls[0].options.headers["X-Genyx-Test-Token"], undefined);
  assert.deepEqual(JSON.parse(calls[2].options.body), {
    acks: [{ lease_id: "lease-example" }],
    retries: [],
  });
});

test("never acknowledges a failed or false receipt", async () => {
  for (const response of [
    new Response(null, { status: 503 }),
    Response.json({ ...receipt, persisted: false }),
  ]) {
    const { calls, send } = transport({ response });
    await assert.rejects(relayOnce(env, send));
    assert.equal(calls.length, 2);
  }
});

test("rejects data outside the synthetic contract", async () => {
  const { calls, send } = transport({
    body: JSON.stringify({ ...fixture, details: "not allowed" }),
  });
  await assert.rejects(relayOnce(env, send));
  assert.equal(calls.length, 1);
});

test("returns an empty result without invoking n8n", async () => {
  const { calls, send } = transport({ empty: true });
  assert.deepEqual(await relayOnce(env, send), { status: "empty" });
  assert.equal(calls.length, 1);
});
