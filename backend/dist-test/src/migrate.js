import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Pool } from "pg";
// Applies backend/migrations/*.sql in filename order and records each
// applied version in schema_version. Safe to run twice: applied
// migrations are skipped.
const migrationsDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "migrations");
async function main() {
    const databaseUrl = process.env.DATABASE_URL;
    if (!databaseUrl) {
        console.error("DATABASE_URL is not set. Nothing to migrate.");
        process.exit(1);
    }
    const pool = new Pool({ connectionString: databaseUrl });
    try {
        await pool.query("CREATE TABLE IF NOT EXISTS schema_version (version int PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())");
        const applied = new Set();
        const rows = await pool.query("SELECT version FROM schema_version");
        for (const row of rows.rows) {
            applied.add(row.version);
        }
        const files = (await readdir(migrationsDir))
            .filter((name) => name.endsWith(".sql"))
            .sort();
        for (const file of files) {
            const version = Number(file.split("_")[0]);
            if (!Number.isInteger(version)) {
                throw new Error(`migration filename has no numeric prefix: ${file}`);
            }
            if (applied.has(version)) {
                console.log(`skip ${file} (already applied)`);
                continue;
            }
            const sql = await readFile(path.join(migrationsDir, file), "utf-8");
            console.log(`apply ${file}`);
            await pool.query("BEGIN");
            try {
                await pool.query(sql);
                await pool.query("INSERT INTO schema_version (version) VALUES ($1)", [version]);
                await pool.query("COMMIT");
            }
            catch (err) {
                await pool.query("ROLLBACK");
                throw err;
            }
        }
        console.log("migrations done");
    }
    finally {
        await pool.end();
    }
}
main().catch((err) => {
    console.error(err instanceof Error ? err.message : err);
    process.exit(1);
});
//# sourceMappingURL=migrate.js.map