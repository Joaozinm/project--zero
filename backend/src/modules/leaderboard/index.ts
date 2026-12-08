import type { Router } from "../../lib/router.js";

// Leaderboards module. Stub only: live rankings live in Valkey sorted
// sets; Postgres stays the source of truth for the underlying values.
export function registerRoutes(router: Router): void {
  router.get("/v1/leaderboard", () => ({
    status: 501,
    body: { error: "not implemented", module: "leaderboard" },
  }));
}
