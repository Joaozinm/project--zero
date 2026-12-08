import { createServer } from "node:http";
import { randomUUID } from "node:crypto";
import { pathToFileURL } from "node:url";
import { Router } from "./lib/router.js";
import { RateLimiter } from "./lib/ratelimit.js";
import { healthCheck } from "./lib/db.js";
import { registerRoutes as registerAuthRoutes } from "./modules/auth/index.js";
import { registerRoutes as registerCharacterRoutes } from "./modules/characters/index.js";
import { registerRoutes as registerInventoryRoutes } from "./modules/inventory/index.js";
import { registerRoutes as registerGuildRoutes } from "./modules/guilds/index.js";
import { registerRoutes as registerChatRoutes } from "./modules/chat/index.js";
import { registerRoutes as registerLeaderboardRoutes } from "./modules/leaderboard/index.js";
import { registerRoutes as registerMatchmakingRoutes } from "./modules/matchmaking/index.js";
const PORT = Number(process.env.PORT ?? 8080);
const MAX_BODY_BYTES = 1_048_576; // 1 MB
const startedAt = Date.now();
// 100 requests per minute per IP, token bucket in memory.
// In production this moves to Valkey so it is shared across instances.
const rateLimiter = new RateLimiter(100, 100 / 60);
function log(level, msg, extra = {}) {
    console.log(JSON.stringify({ level, msg, ts: new Date().toISOString(), ...extra }));
}
function sendJson(res, status, body, requestId) {
    const payload = JSON.stringify(body);
    res.writeHead(status, {
        "content-type": "application/json",
        "x-request-id": requestId,
    });
    res.end(payload);
}
async function readJsonBody(req) {
    const chunks = [];
    let total = 0;
    for await (const chunk of req) {
        const buf = chunk;
        total += buf.length;
        if (total > MAX_BODY_BYTES) {
            throw new Error("body too large");
        }
        chunks.push(buf);
    }
    if (chunks.length === 0) {
        return undefined;
    }
    const text = Buffer.concat(chunks).toString("utf-8");
    return JSON.parse(text);
}
export function buildRouter() {
    const router = new Router();
    router.get("/health", () => ({
        status: 200,
        body: { ok: true, uptime_s: Math.floor((Date.now() - startedAt) / 1000) },
    }));
    router.get("/ready", async () => {
        if (!process.env.DATABASE_URL) {
            return { status: 503, body: { ok: false, status: "degraded", reason: "no database configured" } };
        }
        const dbOk = await healthCheck();
        if (!dbOk) {
            return { status: 503, body: { ok: false, status: "degraded", reason: "database unreachable" } };
        }
        return { status: 200, body: { ok: true, status: "ready" } };
    });
    registerAuthRoutes(router);
    registerCharacterRoutes(router);
    registerInventoryRoutes(router);
    registerGuildRoutes(router);
    registerChatRoutes(router);
    registerLeaderboardRoutes(router);
    registerMatchmakingRoutes(router);
    return router;
}
export function createAppServer() {
    const router = buildRouter();
    return createServer(async (req, res) => {
        const requestId = randomUUID();
        const ip = req.socket.remoteAddress ?? "unknown";
        const url = new URL(req.url ?? "/", `http://${req.headers.host ?? "localhost"}`);
        const path = url.pathname;
        const method = (req.method ?? "GET").toUpperCase();
        if (!rateLimiter.allow(ip)) {
            log("warn", "rate limited", { requestId, ip, method, path });
            res.writeHead(429, { "retry-after": "60", "x-request-id": requestId });
            res.end(JSON.stringify({ error: "too many requests" }));
            return;
        }
        const handler = router.match(method, path);
        if (!handler) {
            sendJson(res, 404, { error: "not found" }, requestId);
            return;
        }
        let body;
        try {
            body = await readJsonBody(req);
        }
        catch (err) {
            const message = err instanceof Error ? err.message : "invalid body";
            sendJson(res, 400, { error: message }, requestId);
            return;
        }
        const ctx = {
            method: method,
            path,
            query: url.searchParams,
            headers: req.headers,
            body,
            requestId,
            ip,
        };
        try {
            const result = await handler(ctx);
            sendJson(res, result.status, result.body, requestId);
        }
        catch (err) {
            const message = err instanceof Error ? err.message : "internal error";
            log("error", "handler error", { requestId, method, path, error: message });
            sendJson(res, 500, { error: "internal error" }, requestId);
        }
    });
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
    const server = createAppServer();
    server.listen(PORT, () => {
        log("info", "project-zero backend listening", { port: PORT, env: process.env.NODE_ENV ?? "development" });
    });
}
//# sourceMappingURL=server.js.map