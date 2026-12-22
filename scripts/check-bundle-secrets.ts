// AT-36 (T2-14, SEC-08, RNF-05): ningún secreto llega al bundle del cliente. Las funciones son puras sobre
// el disco o sobre texto, para probarlas sin build; el job `bundle` las ejecuta sobre `.next/static`.
// Nunca devuelven ni imprimen el valor de un secreto, solo la ruta y el nombre de la variable.
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { pathToFileURL } from "node:url";

export type BundleLeak = { file: string; variable: string };

// Un centinela más corto daría falsos positivos (coincidiría por azar con código ajeno).
const MIN_SENTINEL_LENGTH = 16;
// Solo ficheros de texto: las fuentes y las imágenes no llevan variables de entorno.
const TEXT_EXTENSIONS = new Set([
  ".js",
  ".mjs",
  ".map",
  ".css",
  ".json",
  ".html",
  ".txt",
]);

function textFiles(root: string, current = root): string[] {
  const found: string[] = [];
  for (const entry of readdirSync(current, { withFileTypes: true })) {
    const path = join(current, entry.name);
    if (entry.isDirectory()) {
      found.push(...textFiles(root, path));
    } else if (entry.isFile()) {
      const dot = entry.name.lastIndexOf(".");
      const extension = dot < 0 ? "" : entry.name.slice(dot).toLowerCase();
      if (TEXT_EXTENSIONS.has(extension)) found.push(path);
    }
  }
  return found;
}

// Cada valor se busca tal cual y escapado como JSON (un `.map` o un `.json` lo escapan).
function needles(value: string): string[] {
  return [value, JSON.stringify(value).slice(1, -1)];
}

export function findBundleLeaks(
  directory: string,
  sentinels: Record<string, string | undefined>,
): BundleLeak[] {
  if (!existsSync(directory) || !statSync(directory).isDirectory()) {
    throw new Error(`El directorio del bundle no existe: ${directory}`);
  }
  const active = Object.entries(sentinels).flatMap(([variable, value]) =>
    value !== undefined && value.length >= MIN_SENTINEL_LENGTH
      ? [{ variable, searched: needles(value) }]
      : [],
  );
  const leaks: BundleLeak[] = [];
  for (const path of textFiles(directory)) {
    const content = readFileSync(path, "utf8");
    const file = relative(directory, path).split("\\").join("/");
    for (const { variable, searched } of active) {
      if (searched.some((needle) => content.includes(needle))) {
        leaks.push({ file, variable });
      }
    }
  }
  return leaks.sort(
    (a, b) =>
      a.file.localeCompare(b.file) || a.variable.localeCompare(b.variable),
  );
}

// Variables que no se declaran en `.env.example`: las pone Vercel (OIDC, entorno).
const PLATFORM_PREFIX = "VERCEL_";
const SECRET_NAME = /(SECRET|API_KEY|TOKEN|PASSWORD)/;
const ENV_FILES = [
  ".env",
  ".env.local",
  ".env.development",
  ".env.production",
  ".env.test",
];
const EXAMPLE_FILE = ".env.example";
const SENTINEL_VARIABLES = ["SUPABASE_SECRET_KEY", "AI_GATEWAY_API_KEY"];

export function parseEnvNames(text: string): string[] {
  return text.split("\n").flatMap((line) => {
    const match = /^\s*([A-Za-z_][A-Za-z0-9_]*)=/.exec(line);
    return match?.[1] ? [match[1]] : [];
  });
}

// Una variable pública acaba en el navegador (SEC-08): no puede parecer un secreto.
// Las dos de Supabase son publicables por diseño (C-03).
export function findPublicSecretNames(names: string[]): string[] {
  return names.filter(
    (name) =>
      name.startsWith("NEXT_PUBLIC_") &&
      SECRET_NAME.test(name) &&
      name !== "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
  );
}

// Nombres de variables de entorno del esquema de configuración: los identificadores en MAYÚSCULAS
// que no son constantes o tipos declarados en el propio fichero.
export function schemaVariableNames(text: string): string[] {
  const declared = new Set(
    [
      ...text.matchAll(/\b(?:const|let|function|type)\s+([A-Z][A-Z0-9_]+)\b/g),
    ].map((match) => match[1]),
  );
  const names = new Set(
    (text.match(/\b[A-Z][A-Z0-9]*(?:_[A-Z0-9]+)+\b/g) ?? []).filter(
      (name) => !declared.has(name),
    ),
  );
  return [...names].sort();
}

// Una variable del esquema que falta en `.env.example` no la vigilaría findPublicSecretNames (DA-10).
export function findMissingFromExample(
  schemaNames: string[],
  exampleNames: string[],
): string[] {
  const example = new Set(exampleNames);
  return schemaNames.filter(
    (name) => !name.startsWith(PLATFORM_PREFIX) && !example.has(name),
  );
}

function isIgnored(cwd: string, path: string): boolean {
  const result = spawnSync("git", ["check-ignore", "-q", "--no-index", path], {
    cwd,
  });
  if (result.error || (result.status !== 0 && result.status !== 1)) {
    throw new Error(`git check-ignore falló para ${path}`);
  }
  return result.status === 0;
}

// Cada línea es un problema: un `.env*` que git no ignora (se subiría) o `.env.example` ignorado.
export function findUnignoredEnv(cwd: string): string[] {
  const problems = ENV_FILES.filter((file) => !isIgnored(cwd, file)).map(
    (file) => `${file} no está ignorado por git`,
  );
  if (isIgnored(cwd, EXAMPLE_FILE)) {
    problems.push(`${EXAMPLE_FILE} está ignorado por git y no se versiona`);
  }
  return problems;
}

type Env = Record<string, string | undefined>;

// Devuelve el código de salida; solo imprime rutas y nombres de variable, nunca valores.
export function run(
  env: Env,
  cwd: string,
  log: (message: string) => void,
): number {
  const failures: string[] = [];
  const sentinels: Record<string, string | undefined> = {};
  for (const variable of SENTINEL_VARIABLES) {
    const value = env[variable];
    if (value === undefined || value.length < MIN_SENTINEL_LENGTH) {
      failures.push(
        `Falta el centinela ${variable} (o tiene menos de ${MIN_SENTINEL_LENGTH} caracteres): sin él la comprobación no prueba nada.`,
      );
    }
    sentinels[variable] = value;
  }
  const bundle = join(cwd, ".next", "static");
  if (existsSync(bundle)) {
    for (const leak of findBundleLeaks(bundle, sentinels)) {
      failures.push(`${leak.variable} aparece en .next/static/${leak.file}`);
    }
  } else {
    failures.push(
      "No hay bundle compilado en .next/static: ejecuta npm run build antes.",
    );
  }
  const exampleNames = parseEnvNames(
    readFileSync(join(cwd, EXAMPLE_FILE), "utf8"),
  );
  const schemaNames = schemaVariableNames(
    readFileSync(join(cwd, "src", "server", "config", "schema.ts"), "utf8"),
  );
  for (const name of findPublicSecretNames([...exampleNames, ...schemaNames])) {
    failures.push(`${name} es pública (NEXT_PUBLIC_) y parece un secreto`);
  }
  for (const name of findMissingFromExample(schemaNames, exampleNames)) {
    failures.push(
      `${name} está en el esquema de configuración y falta en ${EXAMPLE_FILE}`,
    );
  }
  failures.push(...findUnignoredEnv(cwd));
  for (const failure of failures) log(failure);
  if (failures.length === 0) log("Ningún secreto llega al bundle del cliente.");
  return failures.length === 0 ? 0 : 1;
}

const entry = process.argv[1];
if (entry && import.meta.url === pathToFileURL(entry).href) {
  process.exitCode = run(process.env, process.cwd(), console.log);
}
