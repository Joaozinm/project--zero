import type { Router } from "../../lib/router.js";

// Inventory and economy module. Stub only: item grants and transfers
// must run inside a Postgres transaction with idempotency keys.
export function registerRoutes(router: Router): void {
  router.get("/v1/inventory", () => ({
    status: 501,
    body: { error: "not implemented", module: "inventory" },
  }));
  router.post("/v1/inventory/grant", () => ({
    status: 501,
    body: { error: "not implemented", module: "inventory" },
  }));
}
