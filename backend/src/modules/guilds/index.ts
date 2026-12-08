import type { Router } from "../../lib/router.js";

// Guilds module. Stub only.
export function registerRoutes(router: Router): void {
  router.post("/v1/guilds", () => ({
    status: 501,
    body: { error: "not implemented", module: "guilds" },
  }));
  router.get("/v1/guilds", () => ({
    status: 501,
    body: { error: "not implemented", module: "guilds" },
  }));
}
