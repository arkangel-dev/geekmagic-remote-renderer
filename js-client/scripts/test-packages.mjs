import { execFileSync } from "node:child_process";
import { cp, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const temp = await mkdtemp(path.join(tmpdir(), "geekmagic-packages-"));
const npm = process.platform === "win32" ? "npm.cmd" : "npm";

try {
	const tarballs = [];
	for (const name of ["websocket", "react"]) {
		const result = execFileSync(
			npm,
			["pack", `./packages/${name}`, "--pack-destination", temp, "--json", "--foreground-scripts=false"],
			{ cwd: root, encoding: "utf8" },
		);
		tarballs.push(path.join(temp, JSON.parse(result)[0].filename));
	}

	await writeFile(
		path.join(temp, "package.json"),
		JSON.stringify({ name: "package-consumer-test", private: true, type: "module" }),
	);
	await cp(path.join(root, "tests/package-consumer"), temp, { recursive: true });
	execFileSync(
		npm,
		["install", "--ignore-scripts", "--no-audit", "--no-fund", ...tarballs, "react@^19.2.0", "typescript@^7.0.2"],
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
