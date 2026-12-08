import { test } from "node:test";
import assert from "node:assert/strict";
import { createAppServer } from "../src/server.js";
function listenOnEphemeralPort() {
    return new Promise((resolve, reject) => {
        const server = createAppServer();
        server.once("error", reject);
        server.listen(0, "127.0.0.1", () => {
            const address = server.address();
            if (!address || typeof address === "string") {
                reject(new Error("could not read server address"));
                return;
            }
            resolve({
                port: address.port,
                close: () => new Promise((done) => server.close(() => done())),
            });
        });
    });
}
test("GET /health returns 200 with ok true", async () => {
    const { port, close } = await listenOnEphemeralPort();
    try {
        const res = await fetch(`http://127.0.0.1:${port}/health`);
        assert.equal(res.status, 200);
        const body = (await res.json());
        assert.equal(body.ok, true);
        assert.equal(typeof body.uptime_s, "number");
    }
    finally {
        await close();
    }
});
test("POST /v1/auth/dev-login returns 404 outside development", async () => {
    // The test runner does not set NODE_ENV=development, so the dev
    // login route must not exist here.
    const { port, close } = await listenOnEphemeralPort();
    try {
        const res = await fetch(`http://127.0.0.1:${port}/v1/auth/dev-login`, { method: "POST" });
        assert.equal(res.status, 404);
    }
    finally {
        await close();
    }
});
test("unknown route returns 404", async () => {
    const { port, close } = await listenOnEphemeralPort();
    try {
        const res = await fetch(`http://127.0.0.1:${port}/nope`);
        assert.equal(res.status, 404);
    }
    finally {
        await close();
    }
});
//# sourceMappingURL=health.test.js.map