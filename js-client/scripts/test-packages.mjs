import { execFileSync } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const temp = await mkdtemp(path.join(tmpdir(), "geekmagic-packages-"));
const npm = process.platform === "win32" ? "npm.cmd" : "npm";

try {
	const result = execFileSync(
		npm,
		["pack", "./packages/geekmagic-remote-renderer", "--pack-destination", temp, "--json", "--foreground-scripts=false"],
		{ cwd: root, encoding: "utf8" },
	);
	const [packageInfo] = JSON.parse(result);
	if (packageInfo.name !== "geekmagic-remote-renderer") throw new Error("Unexpected package name");
	const tarball = path.join(temp, packageInfo.filename);

	await writeFile(
		path.join(temp, "package.json"),
		JSON.stringify({ name: "package-consumer-test", private: true, type: "module" }),
	);
	await writeFile(path.join(temp, "runtime.mjs"), `
import assert from "node:assert/strict";
import { GeekMagicRenderer } from "geekmagic-remote-renderer";
import { GeekMagicRenderer as WebSocketRenderer } from "geekmagic-remote-renderer/websocket";
import { LoadFontsAsync } from "geekmagic-remote-renderer/websocket/font-manager.js";
import CreateRenderer, { Box } from "geekmagic-remote-renderer/react";
import { Text } from "geekmagic-remote-renderer/react/elements.js";
assert.equal(GeekMagicRenderer, WebSocketRenderer);
assert.ok(new GeekMagicRenderer());
for (const value of [LoadFontsAsync, CreateRenderer, Box, Text]) {
	assert.equal(typeof value, "function");
}
`);
	await writeFile(path.join(temp, "types.tsx"), `
import React from "react";
import { GeekMagicRenderer } from "geekmagic-remote-renderer/websocket";
import CreateRenderer, { Box, Text, useRenderer, useRequestFont } from "geekmagic-remote-renderer/react";
import type { FontImportSettings } from "geekmagic-remote-renderer/websocket/font-manager.js";
import { RenderGlyph } from "geekmagic-remote-renderer/websocket/font-converter/render-glyph.js";
import { ComputeAscentDescent } from "geekmagic-remote-renderer/websocket/font-converter/utils.js";
import type { HostConfig } from "geekmagic-remote-renderer/react/reconciler/host-config.js";
const renderer: GeekMagicRenderer = useRenderer();
const requestFont: (settings: FontImportSettings) => Promise<void> = useRequestFont();
const element = <Box><Text>Hello</Text></Box>;
const config: HostConfig | null = null;
void [renderer, requestFont, element, CreateRenderer, RenderGlyph, ComputeAscentDescent, config];
`);
	await writeFile(path.join(temp, "tsconfig.json"), JSON.stringify({
		compilerOptions: {
			module: "nodenext",
			target: "esnext",
			jsx: "react-jsx",
			types: ["node"],
			strict: true,
			noEmit: true,
			skipLibCheck: false,
		},
		include: ["types.tsx"],
	}));
	execFileSync(
		npm,
		["install", "--ignore-scripts", "--no-audit", "--no-fund", tarball, "react@^19.2.0", "typescript@^7.0.2"],
		{ cwd: temp, stdio: "inherit" },
	);
	execFileSync(process.execPath, ["runtime.mjs"], { cwd: temp, stdio: "inherit" });
	execFileSync(process.execPath, ["node_modules/typescript/bin/tsc", "-p", "tsconfig.json"], {
		cwd: temp,
		stdio: "inherit",
	});
} finally {
	await rm(temp, { recursive: true, force: true });
}
