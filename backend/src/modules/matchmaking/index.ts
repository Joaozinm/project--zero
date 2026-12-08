import type { Router } from "../../lib/router.js";

// Matchmaking module. Stub only: queues and instance allocation are
// decided by the server, never by the client.
export function registerRoutes(router: Router): void {
  router.post("/v1/matchmaking/queue", () => ({
    status: 501,
    body: { error: "not implemented", module: "matchmaking" },
  }));
  router.get("/v1/matchmaking/status", () => ({
    status: 501,
    body: { error: "not implemented", module: "matchmaking" },
  }));
}
