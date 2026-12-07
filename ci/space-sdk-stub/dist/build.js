// CI-only stub of @hatch/space-sdk/build — see ../package.json. Never use
// for a real build or deploy. Mirrors the real buildClient's bundling (same
// entry, outdir, defines, asset naming) minus the build-driver guard, so
// GitHub runners can verify the client compiles. The Tailwind plugin is used
// when available; without it the JS still bundles (CSS just isn't processed).
import { readFile, rm } from "node:fs/promises";
import { basename } from "node:path";

const ENTRY = "./client/index.html";
const OUTDIR = "./client/dist";

export async function buildClient(_options = {}) {
  if (typeof Bun === "undefined" || typeof Bun.build !== "function") {
    throw new Error("buildClient() must run under Bun");
  }
  let tailwindPlugin = null;
  try {
    tailwindPlugin = (await import("bun-plugin-tailwind")).default;
  } catch {
    console.warn("bun-plugin-tailwind not available; building without it (CI stub)");
  }
  await rm(OUTDIR, { force: true, recursive: true });
  const declared = await readFile("./space.json", "utf8")
    .then((text) => JSON.parse(text).platformVersion)
    .catch(() => undefined);
  const result = await Bun.build({
    entrypoints: [ENTRY],
    outdir: OUTDIR,
    minify: true,
    define: {
      "process.env.NODE_ENV": JSON.stringify("production"),
      __HATCH_SPACE_PLATFORM_VERSION__: JSON.stringify(
        typeof declared === "number" ? declared : 0,
      ),
    },
    naming: {
      asset: "assets/[name]-[hash].[ext]",
      chunk: "assets/[name]-[hash].[ext]",
      entry: "[name].[ext]",
    },
    plugins: tailwindPlugin ? [tailwindPlugin] : [],
  });
  if (!result.success) {
    for (const log of result.logs) {
      console.error(log);
    }
    throw new Error("buildClient() failed; see logged diagnostics");
  }
  // Bun writes imported assets to `naming.asset` (`assets/<name>-<hash>.<ext>`)
  // but emits the JS/CSS import URL as a bare `./<name>-<hash>.<ext>` — without
  // the `assets/` directory prefix. Re-prefix only the bare imported-asset
  // URLs to `./assets/...`.
  const assetFiles = result.outputs
    .filter((output) => output.kind === "asset")
    .map((output) => basename(output.path));
  for (const output of result.outputs) {
    if (!/\.(js|css|html)$/.test(output.path)) {
      continue;
    }
    let text = await output.text();
    let changed = false;
    for (const name of assetFiles) {
      const bare = `./${name}`;
      if (text.includes(bare)) {
        text = text.split(bare).join(`./assets/${name}`);
        changed = true;
      }
    }
    if (changed) {
      await Bun.write(output.path, text);
    }
  }
}
