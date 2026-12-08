// Characters module. Stub only: character creation and listing are
// validated and persisted by the server in a later step.
export function registerRoutes(router) {
    router.post("/v1/characters", () => ({
        status: 501,
        body: { error: "not implemented", module: "characters" },
    }));
    router.get("/v1/characters", () => ({
        status: 501,
        body: { error: "not implemented", module: "characters" },
    }));
}
//# sourceMappingURL=index.js.map