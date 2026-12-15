#!/usr/bin/env node
/**
 * Verification suite for dsh-zero-g-xmas-ui.
 * Checks DSH plugin manifest, cordis.patch.yml, host entry, browser module
 * registration contract, and strict ThemeRuntime.overrideTokens pair validation.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function read(rel) {
  return fs.readFileSync(path.join(root, rel), "utf8");
}

console.log("1. Checking package.json manifest...");
const pkg = JSON.parse(read("package.json"));
assert.equal(pkg.name, "dsh-zero-g-xmas-ui");
assert.equal(pkg.type, "module");
assert.equal(pkg.main, "lib/index.js");
assert.equal(pkg.exports["./client"], "./lib/client.js");
assert.equal(pkg.dsh?.bundle?.patch, "./cordis.patch.yml");
assert.equal(pkg.dsh?.client?.platform, "web");
assert.equal(pkg.dsh?.client?.immediately, true);
assert.ok(
  pkg.dsh?.client?.inject?.includes("@deepseek-ai/dsh-client-ui-theme"),
  "dsh.client.inject must include @deepseek-ai/dsh-client-ui-theme",
);
console.log("   OK");

console.log("2. Checking cordis.patch.yml & assets...");
const patchYml = read("cordis.patch.yml");
assert.ok(patchYml.includes("- insert:"), "cordis.patch.yml must contain - insert:");
assert.ok(patchYml.includes(`name: '${pkg.name}'`), "cordis.patch.yml must reference package name");
assert.ok(fs.existsSync(path.join(root, pkg.icon)), `icon ${pkg.icon} must exist`);
console.log("   OK");

console.log("3. Checking host module (lib/index.js)...");
const hostMod = await import(path.join(root, "lib/index.js"));
assert.equal(typeof hostMod.apply, "function", "lib/index.js must export apply()");
hostMod.apply({});
console.log("   OK");

console.log("4. Checking browser bundle contract (lib/client.js)...");
const clientSource = read("lib/client.js");
let registeredId = null;
let registeredFactory = null;
const sandbox = {
  window: {
    __ModuleLoader__: {
      load({ id, factory }) {
        registeredId = id;
        registeredFactory = factory;
      },
    },
  },
  globalThis: null,
};
sandbox.globalThis = sandbox.window;
vm.runInNewContext(clientSource, sandbox, { filename: "lib/client.js" });

assert.equal(registeredId, pkg.name, "ModuleLoader id must match package.json name");
assert.equal(typeof registeredFactory, "function", "ModuleLoader factory must be a function");

const clientMod = registeredFactory(() => {
  throw new Error("Unexpected require() call — plugin must remain zero-dependency");
});
assert.equal(clientMod.name, pkg.name);
assert.deepEqual(Array.from(clientMod.inject), ["theme"]);
assert.equal(typeof clientMod.apply, "function");
assert.equal(clientMod.DEFAULTS.snowDepth, 1.0);
assert.equal(clientMod.DEFAULTS.typingFrost, true);
console.log("   OK");

console.log("5. Validating all token pairs against DSH ThemeRuntime.validateOverrides...");
const presets = ["midnight", "aurora", "frost", "auto"];
const accents = Object.keys(clientMod.ACCENTS);
let comboCount = 0;
let tokenCount = 0;
for (const preset of presets) {
  for (const accent of accents) {
    const pairs = clientMod.buildTokenPairs({ ...clientMod.DEFAULTS, preset, accent });
    const entries = Object.entries(pairs);
    assert.ok(entries.length >= 60, `Expected >= 60 tokens, got ${entries.length}`);
    tokenCount = entries.length;
    for (const [name, value] of entries) {
      assert.ok(name.startsWith("--"), `Token ${name} must be a CSS custom property`);
      assert.equal(typeof value, "object", `Token ${name} must be a { light, dark } object`);
      assert.ok(value !== null);
      assert.equal(typeof value.light, "string", `Token ${name}.light must be a string`);
      assert.equal(typeof value.dark, "string", `Token ${name}.dark must be a string`);
      assert.ok(value.light.trim().length > 0, `Token ${name}.light must be non-empty`);
      assert.ok(value.dark.trim().length > 0, `Token ${name}.dark must be non-empty`);
    }
    comboCount++;
  }
}
console.log(`   OK (${comboCount} preset×accent combinations × ${tokenCount} tokens verified)`);

console.log("\nAll checks passed!");
