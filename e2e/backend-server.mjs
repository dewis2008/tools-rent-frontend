import { createServer } from "node:http";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { spawn, spawnSync } from "node:child_process";

const frontendDir = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const backendDir = resolve(
  process.env.LARAVEL_BACKEND_DIR ?? join(frontendDir, "..", "backend"),
);
const databaseDir = mkdtempSync(join(tmpdir(), "tools-rent-e2e-"));
const databasePath = join(databaseDir, "database.sqlite");
const backendPort = Number(process.env.E2E_BACKEND_PORT ?? 18000);
const frontendPort = Number(process.env.E2E_FRONTEND_PORT ?? 13000);
const stripePort = Number(process.env.E2E_STRIPE_PORT ?? 12111);
const stripeBase = `http://127.0.0.1:${stripePort}`;
let backendProcess = null;

const environment = {
  ...process.env,
  ALLOW_DEMO_SEEDING: "true",
  APP_ENV: "testing",
  APP_KEY: "base64:AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=",
  APP_URL: `http://127.0.0.1:${backendPort}`,
  BCRYPT_ROUNDS: "4",
  BROADCAST_CONNECTION: "null",
  CACHE_STORE: "array",
  DB_CONNECTION: "sqlite",
  DB_DATABASE: databasePath,
  DB_URL: "",
  FILESYSTEM_DISK: "local",
  FRONTEND_EMAIL_VERIFICATION_URL: `http://127.0.0.1:${frontendPort}/email-verification`,
  MAIL_MAILER: "array",
  PHP_CLI_SERVER_WORKERS: "4",
  PENDING_BOOKING_EXPIRATION_MINUTES: "15",
  QUEUE_CONNECTION: "sync",
  SESSION_DRIVER: "array",
  STRIPE_API_BASE: stripeBase,
  STRIPE_SECRET: "sk_test_e2e",
  TOOL_IMAGE_DISK: "local",
};

const paymentIntents = new Map();
let intentNumber = 0;

function stripePaymentIntent(id, values = {}) {
  const amount = Number(values.amount ?? 0);
  const currency = values.currency ?? "eur";
  const metadata = values.metadata ?? {};

  return {
    id,
    object: "payment_intent",
    amount,
    amount_received: 0,
    client_secret: `${id}_secret_e2e`,
    currency,
    livemode: false,
    metadata,
    payment_method_types: ["card"],
    status: "requires_payment_method",
  };
}

function metadataFromForm(form) {
  return Object.fromEntries(
    [...form.entries()]
      .filter(([key]) => key.startsWith("metadata["))
      .map(([key, value]) => [key.slice(9, -1), value]),
  );
}

const stripeServer = createServer(async (request, response) => {
  const body = await new Promise((resolveBody) => {
    const chunks = [];
    request.on("data", (chunk) => chunks.push(chunk));
    request.on("end", () => resolveBody(Buffer.concat(chunks).toString()));
  });

  const requestUrl = new URL(request.url ?? "/", stripeBase);
  const intentMatch = requestUrl.pathname.match(/^\/v1\/payment_intents\/([^/]+)$/);

  if (request.method === "POST" && requestUrl.pathname === "/v1/payment_intents") {
    const form = new URLSearchParams(body);
    const id = `pi_e2e_${++intentNumber}`;
    const intent = stripePaymentIntent(id, {
      amount: form.get("amount"),
      currency: form.get("currency"),
      metadata: metadataFromForm(form),
    });
    paymentIntents.set(id, intent);
    response.writeHead(200, { "content-type": "application/json" });
    response.end(JSON.stringify(intent));
    return;
  }

  if (request.method === "GET" && intentMatch) {
    const intent = paymentIntents.get(intentMatch[1]) ?? stripePaymentIntent(intentMatch[1]);
    response.writeHead(200, { "content-type": "application/json" });
    response.end(JSON.stringify(intent));
    return;
  }

  response.writeHead(404, { "content-type": "application/json" });
  response.end(JSON.stringify({ error: { message: "Stripe E2E route not found" } }));
});

function stop() {
  stripeServer.close();
  backendProcess?.kill("SIGTERM");
  rmSync(databaseDir, { recursive: true, force: true });
}

process.on("SIGINT", () => {
  stop();
  process.exit(130);
});
process.on("SIGTERM", () => {
  stop();
  process.exit(143);
});

await new Promise((resolveServer) => stripeServer.listen(stripePort, "127.0.0.1", resolveServer));

const seed = spawnSync(
  "php",
  ["artisan", "migrate:fresh", "--seed", "--seeder=Database\\Seeders\\E2eDatabaseSeeder", "--force"],
  { cwd: backendDir, env: environment, encoding: "utf8", stdio: "inherit" },
);

if (seed.status !== 0) {
  stop();
  process.exit(seed.status ?? 1);
}

backendProcess = spawn(
  "php",
  ["artisan", "serve", "--host=127.0.0.1", "--no-reload", `--port=${backendPort}`],
  { cwd: backendDir, env: environment, stdio: "inherit" },
);

backendProcess.on("exit", (code) => {
  if (code !== 0) {
    stop();
    process.exit(code ?? 1);
  }
});
