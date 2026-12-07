// CI-only: point @hatch/space-sdk at the local stub so GitHub runners can
// install, typecheck, and build without the real SDK (which lives only on the
// machine where the space is built). Runs on the runner only — the repo's
// package.json keeps the real file: dependency.
import { readFileSync, writeFileSync } from "node:fs";

const pkg = JSON.parse(readFileSync("package.json", "utf8"));
pkg.dependencies["@hatch/space-sdk"] = "file:./ci/space-sdk-stub";
writeFileSync("package.json", JSON.stringify(pkg, null, 2) + "\n");
console.log("Using CI stub for @hatch/space-sdk");
