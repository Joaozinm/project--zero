// Auth module. The real flow (EOS identity, Argon2id passwords, sessions
// in Valkey) is a later step. For now only the dev login exists, and it
// only exists in development.
export function registerRoutes(router) {
    router.post("/v1/auth/dev-login", () => {
        if (process.env.NODE_ENV !== "development") {
            return { status: 404, body: { error: "not found" } };
        }
        console.log(JSON.stringify({ level: "warn", msg: "dev-login used", note: "development only, never in production" }));
        return {
            status: 200,
            body: {
                token: "dev-only-fake-token",
                token_type: "Bearer",
                expires_in: 3600,
                warning: "development only token, never use in production",
            },
        };
    });
}
//# sourceMappingURL=index.js.map