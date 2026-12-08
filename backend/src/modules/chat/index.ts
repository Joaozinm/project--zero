import type { Router } from "../../lib/router.js";

// Chat module. Stub only: messages go through the server, with
// moderation, never directly between clients.
export function registerRoutes(router: Router): void {
  router.post("/v1/chat/messages", () => ({
    status: 501,
    body: { error: "not implemented", module: "chat" },
  }));
  router.get("/v1/chat/channels", () => ({
    status: 501,
    body: { error: "not implemented", module: "chat" },
  }));
}
