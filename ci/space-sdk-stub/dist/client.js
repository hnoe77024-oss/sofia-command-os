// CI-only stub of @hatch/space-sdk/client — see ../package.json. Never use
// for a real build or deploy.
import { QueryClient } from "@tanstack/react-query";

export const spaceQueryClient = new QueryClient();

export function createActionClient(options = {}) {
  const endpoint = options.endpoint ?? "./actions";
  const doFetch = options.fetch ?? globalThis.fetch;
  return new Proxy(
    {},
    {
      get: (_target, action) => async (args) => {
        const res = await doFetch(endpoint, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ action, args }),
        });
        if (!res.ok) {
          throw new Error(`Action ${String(action)} failed: ${res.status}`);
        }
        return res.json();
      },
    },
  );
}
