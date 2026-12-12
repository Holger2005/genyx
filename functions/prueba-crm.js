const fixture = Object.freeze({
  schemaVersion: 1,
  testOnly: true,
  source: "genyx-form-lab",
  requestId: "genyx-test-form-web-001",
  locale: "es",
  service: "automation",
  timeline: "urgent",
});

const headers = {
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "same-origin",
  "Content-Security-Policy":
    "default-src 'none'; frame-ancestors 'none'; form-action 'self'; base-uri 'none'",
};

const html = `<!doctype html><html lang="es"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Prueba privada del CRM | Genyx</title><main>
<h1>Prueba del CRM de Genyx</h1>
<p>Este botón solo envía una solicitud ficticia. No ingreses datos personales ni médicos.</p>
<form method="post" action="/prueba-crm">
<p><label for="code">Código temporal de la prueba</label>
<input id="code" name="code" type="password" required minlength="24" maxlength="128" autocomplete="off"></p>
<button type="submit">Enviar solicitud ficticia</button>
</form></main></html>`;

function plain(message, status) {
  return new Response(message, {
    status,
    headers: { ...headers, "Content-Type": "text/plain; charset=utf-8" },
  });
}

async function isMatch(supplied, secret) {
  const enc = new TextEncoder();
  const [left, right] = await Promise.all(
    [supplied, secret].map((value) => crypto.subtle.digest("SHA-256", enc.encode(value))),
  );
  const a = new Uint8Array(left);
  const b = new Uint8Array(right);
  let result = 0;
  for (let i = 0; i < a.length; i++) result |= a[i] ^ b[i];
  return result === 0;
}

async function readSmallForm(request) {
  const reader = request.body?.getReader();
  if (!reader) return null;
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let size = 0;
  let form = "";
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) return new URLSearchParams(form + decoder.decode());
      size += value.byteLength;
      if (size > 512) {
        await reader.cancel();
        return null;
      }
      form += decoder.decode(value, { stream: true });
    }
  } catch {
    return null;
  }
}

export async function onRequest({ request, env }) {
  const { origin } = new URL(request.url);
  const secret = env.GENYX_WEB_LAB_CODE;
  const until = Date.parse(env.GENYX_WEB_LAB_UNTIL ?? "");
  if (
    origin !== "https://genyx-7us.pages.dev" ||
    typeof secret !== "string" ||
    !/^[A-Za-z0-9_-]{24,128}$/.test(secret) ||
    !Number.isFinite(until) ||
    until <= Date.now() ||
    !env.GENYX_WEB_LAB_QUEUE
  ) {
    return plain("Prueba no disponible.", 404);
  }
  if (request.method === "GET") {
    return new Response(html, {
      headers: { ...headers, "Content-Type": "text/html; charset=utf-8" },
    });
  }
  if (request.method !== "POST") return plain("Método no permitido.", 405);
  if (request.headers.get("Origin") !== origin) return plain("Origen no permitido.", 403);
  if (request.headers.get("Content-Type")?.split(";")[0] !== "application/x-www-form-urlencoded") {
    return plain("Formato no permitido.", 415);
  }
  const form = await readSmallForm(request);
  if (!form || [...form.keys()].join() !== "code") return plain("Solicitud no válida.", 400);
  const code = form.get("code");
  if (!/^[A-Za-z0-9_-]{24,128}$/.test(code ?? "") || !(await isMatch(code, secret))) {
    return plain("Código no válido.", 403);
  }
  try {
    await env.GENYX_WEB_LAB_QUEUE.send(JSON.stringify(fixture), { contentType: "text" });
  } catch {
    return plain("Cloudflare no pudo recibir la prueba. Intenta de nuevo.", 503);
  }
  return plain(
    "Solicitud ficticia en cola. Aún no está confirmada por el CRM. ID: " + fixture.requestId,
    202,
  );
}
