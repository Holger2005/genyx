# Genyx Web Lab: synthetic acceptance test

This is a temporary test on the published Genyx domain, not customer intake.
The static site and its ordinary contact form remain unchanged. Only the
`/prueba-crm` path invokes a Pages Function. The route fails closed until the
queue, a separate random test code, and a UTC expiration are configured.

## Cloudflare Pages settings

- Bind Queue `genyx-web-lab` as `GENYX_WEB_LAB_QUEUE`.
- Store a random URL-safe code of at least 24 characters as the secret
  `GENYX_WEB_LAB_CODE`. Do not reuse the n8n token or place either value in Git.
- Set `GENYX_WEB_LAB_UNTIL` to an ISO timestamp shortly after the test.
- The queue is HTTP Pull (one message per call). The browser sends only its
  access code; the server enqueues a fixed invented record. HTTP 202 means
  queued, not CRM confirmation. Neither a patient field nor contact info is
  supported.

## Private relay and acceptance

Create a short-lived Cloudflare API token with Queues Read and Write restricted
to the account that owns this queue. Keep it on the operator machine. Set
`GENYX_CF_ACCOUNT_ID`, `GENYX_CF_QUEUE_ID`, `GENYX_CF_QUEUE_TOKEN`, and
`GENYX_N8N_TEST_TOKEN` in a private shell. Never configure the latter token in
Cloudflare. The relay refuses all other request data and does not open a port.

On the existing n8n workflow, select **Execute workflow**, leave it unpublished,
and run `node scripts/relay-pages-crm-lab.mjs` on the same machine. An
acknowledgment is sent only after the test webhook returns a verified CRM receipt
for `genyx-test-form-web-001`. Repeat the web submission and the manual relay;
verify a single row and a single event for that ID. A relay failure leaves the
message unacknowledged. Keep the PostgreSQL role limited to Genyx Test.

After reviewing the result, expire the test route, revoke the relay token, and
clean up synthetic data under the owner’s instructions. Never enable real intake
as part of this test.
