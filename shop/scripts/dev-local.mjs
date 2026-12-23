import { execFileSync, spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const ROOT = path.resolve(fileURLToPath(new URL("../", import.meta.url)));
const LOCAL_ROOT = path.join(ROOT, ".local");
const PGDATA = path.join(LOCAL_ROOT, "postgres");
const PGLOG = path.join(LOCAL_ROOT, "postgres.log");
const PORT = process.env.LOCAL_PG_PORT ?? "55432";
const DATABASE = process.env.LOCAL_PG_DATABASE ?? "atelier_lumen";
const USER = process.env.LOCAL_PG_USER ?? "postgres";
const npmCommand = process.platform === "win32" ? "npm.cmd" : "npm";
const executableSuffix = process.platform === "win32" ? ".exe" : "";

function loadDotEnv() {
  const envPath = path.join(ROOT, ".env");
  if (!existsSync(envPath)) return {};

  return Object.fromEntries(
    readFileSync(envPath, "utf8")
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith("#") && line.includes("="))
      .map((line) => {
        const separator = line.indexOf("=");
        const key = line.slice(0, separator).trim();
        const value = line.slice(separator + 1).trim().replace(/^['"]|['"]$/g, "");
        return [key, value];
      }),
  );
}

function findBinary(name) {
  const binary = `${name}${executableSuffix}`;
  const candidates = [];

  if (process.env.PG_BIN) candidates.push(path.join(process.env.PG_BIN, binary));
  if (process.platform === "win32") {
    for (const root of [process.env.ProgramFiles, process.env["ProgramFiles(x86)"]]) {
      if (!root) continue;
      const postgresRoot = path.join(root, "PostgreSQL");
      if (!existsSync(postgresRoot)) continue;
      for (const version of readdirSync(postgresRoot).sort().reverse()) {
        candidates.push(path.join(postgresRoot, version, "bin", binary));
      }
    }
  }

  try {
    const discovered = execFileSync(process.platform === "win32" ? "where.exe" : "which", [binary], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    })
      .trim()
      .split(/\r?\n/)[0];
    if (discovered) candidates.unshift(discovered);
  } catch {
    // The well-known install paths below are the fallback on Windows.
  }

  const result = candidates.find((candidate) => existsSync(candidate));
  if (!result) {
    throw new Error(
      `No encontré ${name}. Instala PostgreSQL y añade su carpeta bin al PATH, o define PG_BIN.`,
    );
  }
  return result;
}

function run(file, args, options = {}) {
  return execFileSync(file, args, {
    cwd: ROOT,
    stdio: "inherit",
    shell: process.platform === "win32" && file.toLowerCase().endsWith(".cmd"),
    ...options,
  });
}

function runCapture(file, args, options = {}) {
  return execFileSync(file, args, {
    cwd: ROOT,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "inherit"],
    shell: process.platform === "win32" && file.toLowerCase().endsWith(".cmd"),
    ...options,
  });
}

function localUrl() {
  return `postgresql://${USER}@127.0.0.1:${PORT}/${DATABASE}?schema=public`;
}

function postgresEnvironment() {
  return {
    ...process.env,
    ...loadDotEnv(),
    DATABASE_URL: localUrl(),
    NEXT_TELEMETRY_DISABLED: "1",
  };
}

function isReady(pgIsReady) {
  try {
    runCapture(pgIsReady, ["-h", "127.0.0.1", "-p", PORT, "-U", USER]);
    return true;
  } catch {
    return false;
  }
}

function ensureLocalPostgres() {
  const pgCtl = findBinary("pg_ctl");
  const initdb = findBinary("initdb");
  const createdb = findBinary("createdb");
  const psql = findBinary("psql");
  const pgIsReady = findBinary("pg_isready");

  mkdirSync(LOCAL_ROOT, { recursive: true });
  const isOurCluster = existsSync(path.join(PGDATA, "PG_VERSION"));

  if (!isReady(pgIsReady)) {
    if (!isOurCluster) {
      mkdirSync(PGDATA, { recursive: true });
      run(initdb, ["-D", PGDATA, "-U", USER, "-A", "trust", "--encoding", "UTF8"]);
    }
    run(pgCtl, ["-D", PGDATA, "-o", `-p ${PORT}`, "-l", PGLOG, "-w", "start"]);
  }

  const databaseExists = runCapture(
    psql,
    ["-h", "127.0.0.1", "-p", PORT, "-U", USER, "-d", "postgres", "-tAc", `SELECT 1 FROM pg_database WHERE datname='${DATABASE}'`],
  )
    .trim()
    .startsWith("1");

  if (!databaseExists) {
    run(createdb, ["-h", "127.0.0.1", "-p", PORT, "-U", USER, DATABASE]);
  }

  return { psql, pgCtl, env: postgresEnvironment() };
}

function hasProducts(psql, env) {
  try {
    return Number(
      runCapture(
        psql,
        ["-h", "127.0.0.1", "-p", PORT, "-U", USER, "-d", DATABASE, "-tAc", 'SELECT count(*) FROM "Product"'],
        { env },
      ).trim(),
    ) > 0;
  } catch {
    return false;
  }
}

function setup() {
  const { psql, env } = ensureLocalPostgres();
  run(npmCommand, ["run", "db:generate"], { env });
  run(npmCommand, ["run", "db:deploy"], { env });
  if (!hasProducts(psql, env)) run(npmCommand, ["run", "db:seed"], { env });
  return env;
}

function stop() {
  if (!existsSync(path.join(PGDATA, "PG_VERSION"))) {
    console.log("No hay una instancia PostgreSQL local creada por Atelier Lumen.");
    return;
  }
  run(findBinary("pg_ctl"), ["-D", PGDATA, "-m", "fast", "stop"]);
}

function dev() {
  const env = setup();
  const child = spawn(npmCommand, ["run", "dev"], {
    cwd: ROOT,
    env,
    stdio: "inherit",
    shell: process.platform === "win32",
  });

  const forwardSignal = () => child.kill("SIGINT");
  process.once("SIGINT", forwardSignal);
  process.once("SIGTERM", forwardSignal);
  child.once("exit", (code, signal) => {
    process.removeListener("SIGINT", forwardSignal);
    process.removeListener("SIGTERM", forwardSignal);
    process.exit(signal ? 1 : code ?? 1);
  });
}

const command = process.argv[2] ?? "dev";
try {
  if (command === "stop") stop();
  else if (command === "setup") setup();
  else if (command === "dev") dev();
  else throw new Error(`Comando desconocido: ${command}`);
} catch (error) {
  console.error(`\nNo pude preparar el entorno local: ${error.message}`);
  console.error("Asegúrate de tener PostgreSQL instalado y vuelve a ejecutar npm run dev:local.\n");
  process.exit(1);
}
