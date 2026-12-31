import { build } from 'esbuild';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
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

// Sync IIFE bundle into the WordPress plugin so it works without external CDN dependency.
const wpAssetsDir = resolve(root, 'packages/wordpress/setor-embed/assets');
const wpBundlePath = resolve(wpAssetsDir, 'setor-embed.js');
mkdirSync(wpAssetsDir, { recursive: true });
const globalBundle = readFileSync(resolve(distDir, 'index.global.js'), 'utf8').replace(
	/\r?\n\/\/# sourceMappingURL=[^\r\n]*\s*$/,
	'\n'
);
writeFileSync(wpBundlePath, globalBundle, 'utf8');
const wpGz = gzipSync(Buffer.from(globalBundle, 'utf8'));
console.log(
	`packages/wordpress/setor-embed/assets/setor-embed.js: ${statSync(wpBundlePath).size} B (${wpGz.byteLength} B gzip)`
);
