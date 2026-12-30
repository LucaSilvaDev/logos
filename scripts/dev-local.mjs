// Sobe o app com um banco LOCAL e descartável.
//
// O `npm run dev` lê o .env.local, que aponta para o Turso de produção: um
// grifo de teste vira um grifo de verdade. Este script troca só o banco (as
// variáveis do processo têm prioridade sobre o .env.local) e cria uma conta de
// teste que existe apenas nesse arquivo.
//
//   npm run dev:local            sobe em http://localhost:3100
//   npm run dev:local -- --reset apaga o banco local e recomeça

import { createClient } from "@libsql/client"
import bcrypt from "bcryptjs"
import { spawn } from "node:child_process"
import { randomBytes, randomUUID } from "node:crypto"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const dir = path.join(root, ".local")
const dbFile = path.join(dir, "dev-local.db")
const accountFile = path.join(dir, "conta-de-teste.json")
const port = process.env.PORT ?? "3100"

if (process.argv.includes("--reset")) fs.rmSync(dir, { recursive: true, force: true })
fs.mkdirSync(dir, { recursive: true })

const url = `file:${dbFile.replaceAll("\\", "/")}`
const db = createClient({ url })

await db.execute("CREATE TABLE IF NOT EXISTS _local_migrations (name TEXT PRIMARY KEY)")
const applied = new Set((await db.execute("SELECT name FROM _local_migrations")).rows.map(r => r.name))
const migrations = path.join(root, "prisma", "migrations")
for (const name of fs.readdirSync(migrations).sort()) {
  const file = path.join(migrations, name, "migration.sql")
  if (applied.has(name) || !fs.existsSync(file)) continue
  await db.executeMultiple(fs.readFileSync(file, "utf8"))
  await db.execute({ sql: "INSERT INTO _local_migrations (name) VALUES (?)", args: [name] })
  console.log(`[dev:local] migração aplicada: ${name}`)
}

if (!fs.existsSync(accountFile)) {
  const account = { email: "teste@selah.test", password: randomBytes(9).toString("base64url") }
  const now = new Date().toISOString()
  await db.execute({ sql: 'DELETE FROM "User" WHERE email = ?', args: [account.email] })
  await db.execute({
    sql: 'INSERT INTO "User" (id, name, email, password, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?)',
    args: [randomUUID(), "Teste Local", account.email, await bcrypt.hash(account.password, 10), now, now],
  })
  fs.writeFileSync(accountFile, JSON.stringify(account, null, 2))
}
db.close()

console.log(`[dev:local] banco: ${path.relative(root, dbFile)}`)
console.log(`[dev:local] login: ${path.relative(root, accountFile)}`)

const next = path.join(root, "node_modules", "next", "dist", "bin", "next")
const child = spawn(process.execPath, [next, "dev", "-p", port], {
  cwd: root,
  stdio: "inherit",
  env: {
    ...process.env,
    TURSO_DATABASE_URL: url,
    TURSO_AUTH_TOKEN: "",
    DATABASE_URL: url,
    NEXTAUTH_URL: `http://localhost:${port}`,
    AUTH_URL: `http://localhost:${port}`,
    // Sem isto um teste de "esqueci a senha" ou push sairia de verdade.
    RESEND_API_KEY: "",
    VAPID_PRIVATE_KEY: "",
  },
})
child.on("exit", code => process.exit(code ?? 0))
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => child.kill(signal))
