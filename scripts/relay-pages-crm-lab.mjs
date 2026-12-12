import { pathToFileURL } from "node:url";

const testId = "genyx-test-form-web-001";
const expected = {
  schemaVersion: 1,
  testOnly: true,
  source: "genyx-form-lab",
  requestId: testId,
  locale: "es",
  service: "automation",
  timeline: "urgent",
};

export async function relayOnce(env = process.env, send = fetch) {
  const account = env.GENYX_CF_ACCOUNT_ID ?? "";
  const queue = env.GENYX_CF_QUEUE_ID ?? "";
  const cloudToken = env.GENYX_CF_QUEUE_TOKEN;
  const n8nToken = env.GENYX_N8N_TEST_TOKEN;
  if (!/^[a-f\d]{32}$/.test(account) || !/^[a-f\d]{32}$/.test(queue) || !cloudToken || !n8nToken) {
    throw new Error("Faltan parámetros privados para la prueba.");
  }

  const api = `https://api.cloudflare.com/client/v4/accounts/${account}/queues/${queue}/messages/`;
  const request = (url, payload, headers) =>
    send(url, {
      method: "POST",
      headers: { "content-type": "application/json", ...headers },
      body: JSON.stringify(payload),
      redirect: "error",
      signal: AbortSignal.timeout(12_000),
    });

  const cloudflare = async (route, data) => {
    const response = await request(api + route, data, { Authorization: `Bearer ${cloudToken}` });
    if (!response.ok) throw new Error(`Cloudflare ${route}: HTTP ${response.status}.`);
    const payload = await response.json();
    if (payload.success !== true) throw new Error(`Cloudflare no confirmó ${route}.`);
    return payload.result;
  };

  const pull = await cloudflare("pull", { batch_size: 1, visibility_timeout_ms: 30_000 });
  if (!Array.isArray(pull?.messages) || pull.messages.length > 1) {
    throw new Error("Respuesta inesperada de la cola.");
  }
  if (pull.messages.length === 0) return { status: "empty" };

  const message = pull.messages[0];
  let body;
  try {
    if (typeof message.body !== "string" || message.body.length > 512) throw Error();
    body = JSON.parse(message.body);
  } catch {
    throw new Error("El mensaje no es una solicitud ficticia válida. No se confirmó.");
  }
  if (
    !body ||
    typeof body !== "object" ||
    Object.keys(body).length !== Object.keys(expected).length ||
    !Object.entries(expected).every(([k, v]) => body[k] === v) ||
    typeof message.lease_id !== "string" ||
    !message.lease_id
  ) {
    throw new Error("El mensaje no coincide con la prueba. No se envió a n8n.");
  }

  const response = await request(
    "http://127.0.0.1:5678/webhook-test/genyx-crm-form-test",
    expected,
    { "X-Genyx-Test-Token": n8nToken },
  );
  if (!response.ok)
    throw new Error(`n8n devolvió HTTP ${response.status}. No se confirmó la cola.`);
  const receipt = await response.json();
  if (
    receipt.ok !== true ||
    receipt.testOnly !== true ||
    receipt.persisted !== true ||
    receipt.requestId !== testId ||
    receipt.stage !== "new" ||
    receipt.priority !== "high"
  ) {
    throw new Error("No se recibió el comprobante correcto. No se confirmó la cola.");
  }
  await cloudflare("ack", { acks: [{ lease_id: message.lease_id }], retries: [] });
  return { status: "confirmed", requestId: testId };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const result = await relayOnce();
    console.log(JSON.stringify(result));
  } catch (error) {
    // Avoid printing credential-bearing request objects, response bodies, or stack traces.
    console.error(error instanceof Error ? error.message : "Falló el puente de pruebas.");
    process.exitCode = 1;
  }
}
