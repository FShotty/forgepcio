import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import type { PrismaClient } from "@prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

function findProjectRoot(): string {
  let dir = process.cwd();
  for (let i = 0; i < 14; i++) {
    if (fs.existsSync(path.join(dir, "prisma", "schema.prisma"))) {
      return dir;
    }
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return process.cwd();
}

/**
 * Turbopack / bundler "browser" conditions can resolve `@prisma/client` (and even
 * `.prisma/client/default.js` → `#main-entry-point`) to **index-browser** — no model delegates.
 * Requiring the generated `index.js` by **absolute path** skips conditional exports and always
 * loads the Node engine client. Lazy so `findProjectRoot()` runs with a sensible cwd.
 */
let PrismaClientConstructor: (typeof import("@prisma/client"))["PrismaClient"] | null = null;
function getPrismaClientConstructor(): (typeof import("@prisma/client"))["PrismaClient"] {
  if (!PrismaClientConstructor) {
    const root = findProjectRoot();
    const generatedIndex = path.join(root, "node_modules", ".prisma", "client", "index.js");
    if (!fs.existsSync(generatedIndex)) {
      throw new Error(
        `Missing generated Prisma client at ${generatedIndex}. Run: npx prisma generate`,
      );
    }
    const r = createRequire(path.join(root, "package.json"));
    const mod = r(generatedIndex) as typeof import("@prisma/client");
    PrismaClientConstructor = mod.PrismaClient;
  }
  return PrismaClientConstructor;
}

/**
 * Walk up from cwd to find `dev.db` (or `prisma/dev.db`). Next/Turbopack sometimes runs API routes
 * with a cwd that is not the repo root. If the file does not exist yet, create it next to
 * `prisma/schema.prisma` — never under an arbitrary cwd like `.next` (empty DB → missing User table).
 */
function findExistingSqlitePath(relativePath: string): string {
  const tail = relativePath.replace(/^\.\//, "");
  let dir = process.cwd();
  for (let i = 0; i < 10; i++) {
    const atRoot = path.join(dir, tail);
    if (fs.existsSync(atRoot)) return atRoot;
    const inPrisma = path.join(dir, "prisma", tail);
    if (fs.existsSync(inPrisma)) return inPrisma;
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return path.join(findProjectRoot(), tail);
}

/** Resolve `file:./dev.db` to an absolute `file:` URL for the adapter. */
function resolveSqliteUrl(envUrl: string | undefined): string {
  const raw = envUrl ?? "file:./dev.db";
  const withoutScheme = raw.startsWith("file:") ? raw.slice(5) : raw;
  const relative = withoutScheme.startsWith("//") ? withoutScheme.slice(1) : withoutScheme;
  const abs = path.isAbsolute(relative) ? relative : findExistingSqlitePath(relative);
  return `file:${abs.replace(/\\/g, "/")}`;
}

type GlobalWithPrisma = typeof globalThis & { __forgePrismaClient?: PrismaClient };
const g = globalThis as GlobalWithPrisma;

function createPrismaClient(): PrismaClient {
  const adapter = new PrismaBetterSqlite3({
    url: resolveSqliteUrl(process.env.DATABASE_URL),
  });
  const make = () =>
    new (getPrismaClientConstructor())({
      adapter,
      log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
    });
  let client = make();
  if (typeof client.user?.findUnique !== "function") {
    PrismaClientConstructor = null;
    void client.$disconnect().catch(() => {});
    client = make();
  }
  if (typeof client.user?.findUnique !== "function") {
    throw new Error(
      "Prisma client is still the browser stub or out of date. Run: npx prisma generate, then restart the dev server.",
    );
  }
  return client;
}

/**
 * Turbopack HMR can leave a broken Prisma instance on `globalThis` (delegates like `.user` missing),
 * which surfaces as "Cannot read properties of undefined (reading 'findUnique')". Drop and recreate.
 */
function getOrCreatePrisma(): PrismaClient {
  const cached = g.__forgePrismaClient;
  if (cached !== undefined && typeof cached.user?.findUnique === "function") {
    return cached;
  }
  if (cached !== undefined) {
    void cached.$disconnect().catch(() => {});
    g.__forgePrismaClient = undefined;
  }
  const client = createPrismaClient();
  g.__forgePrismaClient = client;
  return client;
}

/**
 * Lazy proxy so the first access after HMR always runs `getOrCreatePrisma()` (fixes stale singleton).
 */
export const db = new Proxy({} as PrismaClient, {
  get(_target, prop, receiver) {
    const client = getOrCreatePrisma();
    const value = Reflect.get(client, prop, receiver) as unknown;
    return typeof value === "function" ? (value as (...a: unknown[]) => unknown).bind(client) : value;
  },
});
