import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

// Nuxt 4 can install both builders. Verify the one that produced this output.
export function checkNitro(app) {
  const { dependencies } = JSON.parse(readFileSync(join(app, "package.json"), "utf8"));
  const { framework, versions, preset } = JSON.parse(readFileSync(join(app, ".output/nitro.json"), "utf8"));
  assert.match(dependencies.nitro, /^3\.\d+\.\d+$/, "Pin Nitro 3 directly in the app");
  assert.equal(versions.nitro, dependencies.nitro, "Unexpected Nitro builder");
  assert.equal(framework.version, dependencies.nuxt, "Unexpected Nuxt version");
  console.log(`Built ${preset} with Nuxt ${framework.version} and Nitro ${versions.nitro}.`);
}
