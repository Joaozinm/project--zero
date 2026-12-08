// Simple method + path router. No framework, no dependencies.
// Paths are exact matches for now. A path with :params is a later step.
export class Router {
    routes = new Map();
    add(method, path, handler) {
        this.routes.set(`${method} ${path}`, handler);
    }
    get(path, handler) {
        this.add("GET", path, handler);
    }
    post(path, handler) {
        this.add("POST", path, handler);
    }
    match(method, path) {
        return this.routes.get(`${method} ${path}`);
    }
}
//# sourceMappingURL=router.js.map