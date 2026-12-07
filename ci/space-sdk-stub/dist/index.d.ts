// CI-only stub of @hatch/space-sdk (v0.19.0 API surface used by this repo).
// Lets GitHub runners typecheck and build without the real SDK, which lives
// only on the machine where the space is built. NEVER use this stub for a
// real build or deploy — the real SDK provides the runtime.
import { z } from "zod";
import type { LibSQLDatabase } from "drizzle-orm/libsql";

export { z };

/** The database handle actions get, typed by the space's schema (same shape as the real SDK). */
export type SpaceDb<TSchema extends Record<string, unknown> = Record<string, never>> = Pick<
  LibSQLDatabase<TSchema>,
  "select" | "insert" | "update" | "delete" | "run" | "all" | "get" | "batch"
>;

export type SpaceDbAccessor = <TSchema extends Record<string, unknown> = Record<string, never>>() => SpaceDb<TSchema>;

/** Per-invocation context passed to every action handler (stub: only db is typed). */
export interface Ctx {
  readonly db: SpaceDbAccessor;
  invalidateQueries(invalidation?: any): void;
  agent: any;
  inference: any;
  tool: any;
  emit(data: any): void;
}

export type ActionDefinition = {
  description?: string;
  request: z.ZodType;
  response: z.ZodType;
  handler: (ctx: Ctx, args: any) => any;
};

/** The shape every space's `actions.ts` must satisfy. */
export type ActionsModule = Record<string, ActionDefinition>;

/** Define a single action. The schemas drive static typing on the client. */
export declare function defineAction<Req extends z.ZodType, Res extends z.ZodType>(spec: {
  description: string;
  request: Req;
  response: Res;
  handler: (ctx: Ctx, args: z.infer<Req>) => Promise<z.infer<Res>> | z.infer<Res>;
}): {
  description: string;
  request: Req;
  response: Res;
  handler: (ctx: Ctx, args: z.infer<Req>) => Promise<z.infer<Res>> | z.infer<Res>;
};
