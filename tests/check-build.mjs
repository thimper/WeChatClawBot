import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const manifest = new URL("../package.json", import.meta.url);
const pkg = JSON.parse(readFileSync(manifest, "utf8"));
const { default: plugin } = await import(new URL(pkg.openclaw.extensions[0], manifest));
const { buildBaseInfo } = await import("../dist/src/api/api.js");

assert.equal(plugin.id, pkg.name);
assert.equal(buildBaseInfo().channel_version, pkg.version);
