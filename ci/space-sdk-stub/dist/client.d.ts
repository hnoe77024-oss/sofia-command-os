// CI-only stub of @hatch/space-sdk/client — see ../package.json. Never use
// for a real build or deploy.
import type { QueryClient } from "@tanstack/react-query";
import type * as z from "zod";
import type { input as ZodInput, ZodType } from "zod";

/** Request shape for an action on a typed action client, by name. */
export type ApiRequest<C extends Record<string, (args: never) => Promise<unknown>>, K extends keyof C> =
  Parameters<C[K]>[0];

/** Response shape for an action on a typed action client, by name. */
export type ApiResponse<C extends Record<string, (args: never) => Promise<unknown>>, K extends keyof C> =
  Awaited<ReturnType<C[K]>>;

type ClientActionShape = {
  request: ZodType;
  response: ZodType;
};

export type ActionClient<A extends Record<string, ClientActionShape>> = {
  [K in keyof A]: (args: ZodInput<A[K]["request"]>) => Promise<z.infer<A[K]["response"]>>;
};

interface ClientOptions {
  /** Override the action endpoint (defaults to `./actions` resolved against `location.href`). */
  endpoint?: string;
  /** Inject a custom fetch (mostly for tests). */
  fetch?: typeof globalThis.fetch;
}

export declare function createActionClient<A extends Record<string, ClientActionShape>>(
  options?: ClientOptions,
): ActionClient<A>;

/** Shared TanStack Query client for every space (stub: a plain QueryClient). */
export declare const spaceQueryClient: QueryClient;
