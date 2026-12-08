import { Pool } from "pg";
// Postgres is the source of truth. Every durable write goes through here.
// The pool is created lazily so the server can boot in degraded mode
// (no DATABASE_URL) and still answer /health.
let pool;
export function getPool() {
    const url = process.env.DATABASE_URL;
    if (!url) {
        return undefined;
    }
    if (!pool) {
        pool = new Pool({ connectionString: url, max: 10 });
        pool.on("error", (err) => {
            // A single idle client error must not crash the process.
            console.error(JSON.stringify({ level: "error", msg: "pg pool error", error: err.message }));
        });
    }
    return pool;
}
export async function query(text, params = []) {
    const client = getPool();
    if (!client) {
        throw new Error("DATABASE_URL is not configured");
    }
    const result = await client.query(text, params);
    return result.rows;
}
export async function healthCheck() {
    try {
        await query("SELECT 1");
        return true;
    }
    catch {
        return false;
    }
}
//# sourceMappingURL=db.js.map