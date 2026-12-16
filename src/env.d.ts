interface D1PreparedStatement {
  bind(...values: Array<string | number | null>): D1PreparedStatement;
  all<T = Record<string, unknown>>(): Promise<{ results: T[] }>;
  run(): Promise<{ meta: { changes: number } }>;
}

interface D1Database {
  prepare(query: string): D1PreparedStatement;
  batch(statements: D1PreparedStatement[]): Promise<unknown[]>;
}

interface PagesFunctionContext<Bindings> {
  request: Request;
  env: Bindings;
  next(): Promise<Response>;
}

type PagesFunction<Bindings = unknown> = (
  context: PagesFunctionContext<Bindings>,
) => Response | Promise<Response>;

interface Env {
  DB: D1Database;
  CF_ACCESS_TEAM_DOMAIN?: string;
  CF_ACCESS_AUD?: string;
  LOCAL_ADMIN_USERNAME?: string;
  LOCAL_ADMIN_PASSWORD?: string;
}


