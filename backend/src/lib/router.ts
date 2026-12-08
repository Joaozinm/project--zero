// Simple method + path router. No framework, no dependencies.
// Paths are exact matches for now. A path with :params is a later step.

export type HttpMethod = "GET" | "POST" | "PUT" | "DELETE" | "PATCH";

export interface RequestContext {
  method: HttpMethod;
  path: string;
  query: URLSearchParams;
  headers: Record<string, string | string[] | undefined>;
  body: unknown;
  requestId: string;
  ip: string;
}

export type Handler = (
  ctx: RequestContext,
) => Promise<{ status: number; body: unknown }> | { status: number; body: unknown };

export class Router {
  private routes = new Map<string, Handler>();

  add(method: HttpMethod, path: string, handler: Handler): void {
    this.routes.set(`${method} ${path}`, handler);
  }

  get(path: string, handler: Handler): void {
    this.add("GET", path, handler);
  }

  post(path: string, handler: Handler): void {
    this.add("POST", path, handler);
  }

  match(method: string, path: string): Handler | undefined {
    return this.routes.get(`${method} ${path}`);
  }
}
