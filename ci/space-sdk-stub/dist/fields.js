// CI-only stub of @hatch/space-sdk/fields — see ../package.json. The real
// macro reads server/src/actions.ts at build time and generates per-action
// field props. For CI builds, return an empty object — the build only needs
// the import to resolve; the app is not executed in CI. Never use for a real
// build or deploy.
export function actionFields() {
  return {};
}
