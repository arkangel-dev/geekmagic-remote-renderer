import { execFileSync } from "node:child_process";
import { cp, rm } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const root = new URL("../", import.meta.url);
const build = new URL("../.package-build/", import.meta.url);
await rm(build, { recursive: true, force: true });
try {
	execFileSync(process.execPath, ["node_modules/typescript/bin/tsc", "-p", "tsconfig.build.json"], {
		cwd: fileURLToPath(root),
		stdio: "inherit",
	});

	for (const [source, destination] of [
		["gm-renderer", "websocket"],
		["react-sm", "react"],
	]) {
		const output = new URL(`../packages/geekmagic-remote-renderer/dist/${destination}/`, import.meta.url);
		await rm(output, { recursive: true, force: true });
		await cp(new URL(`${source}/`, build), output, { recursive: true });
	}
} finally {
	await rm(build, { recursive: true, force: true });
}
