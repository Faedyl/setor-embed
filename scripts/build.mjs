import { build } from 'esbuild';
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, statSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const distDir = resolve(root, 'dist');

rmSync(distDir, { recursive: true, force: true });
mkdirSync(distDir, { recursive: true });

const common = {
	entryPoints: [resolve(root, 'src/index.ts')],
	bundle: true,
	minify: true,
	sourcemap: true,
	target: ['es2020'],
	platform: 'browser'
};

await Promise.all([
	build({
		...common,
		format: 'esm',
		outfile: resolve(distDir, 'index.js')
	}),
	build({
		...common,
		format: 'iife',
		globalName: 'SetorEmbed',
		outfile: resolve(distDir, 'index.global.js'),
		footer: {
			js: 'if(typeof window!=="undefined"){window.SetorEmbed=Object.assign({},window.SetorEmbed,SetorEmbed.default||{});}'
		}
	})
]);

execFileSync(resolve(root, 'node_modules/.bin/tsc'), ['--emitDeclarationOnly'], {
	cwd: root,
	stdio: 'inherit'
});

for (const file of ['index.js', 'index.global.js', 'index.d.ts']) {
	const full = resolve(distDir, file);
	const raw = readFileSync(full);
	const gz = gzipSync(raw);
	const size = statSync(full).size;
	console.log(`${file}: ${size} B (${gz.byteLength} B gzip)`);
}
