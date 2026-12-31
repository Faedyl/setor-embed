import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { buildPortalUrl, resolveAllowedOrigin, parseEmbedMessage } from '../dist/index.js';

const root = resolve(import.meta.dirname, '..');

test('buildPortalUrl constructs embed URL from workspace and request', () => {
	const url = buildPortalUrl({
		workspace: 'nusa-kreatif',
		request: 'order-cetak-april',
		mode: 'modal',
		prefill: { name: 'Budi Santoso', phone: '08123456789' }
	});
	const parsed = new URL(url);
	assert.equal(parsed.origin, 'https://setor.id');
	assert.equal(parsed.pathname, '/nusa-kreatif/order-cetak-april');
	assert.equal(parsed.searchParams.get('embed'), '1');
	assert.equal(parsed.searchParams.get('name'), 'Budi Santoso');
	assert.equal(parsed.searchParams.get('phone'), '08123456789');
});

test('buildPortalUrl omits embed=1 for popup mode and honors custom baseUrl', () => {
	const url = buildPortalUrl({
		workspace: 'nusa-kreatif',
		request: 'berkas-spt',
		baseUrl: 'http://localhost:5173',
		mode: 'popup'
	});
	const parsed = new URL(url);
	assert.equal(parsed.origin, 'http://localhost:5173');
	assert.equal(parsed.searchParams.has('embed'), false);
});

test('buildPortalUrl accepts full portal url', () => {
	const url = buildPortalUrl({
		url: 'https://setor.id/nusa-kreatif/pendaftaran-umrah?utm=wp',
		mode: 'inline'
	});
	const parsed = new URL(url);
	assert.equal(parsed.searchParams.get('utm'), 'wp');
	assert.equal(parsed.searchParams.get('embed'), '1');
	assert.equal(resolveAllowedOrigin({ url: 'https://setor.id/nusa-kreatif/pendaftaran-umrah' }), 'https://setor.id');
});

test('buildPortalUrl rejects invalid inputs', () => {
	assert.throws(() => buildPortalUrl({}));
	assert.throws(() => buildPortalUrl({ workspace: 'bad/slug', request: 'ok' }));
	assert.throws(() => buildPortalUrl({ url: 'javascript:alert(1)' }));
	assert.throws(() => buildPortalUrl({ url: 'https://setor.id/only-one' }));
});

test('parseEmbedMessage validates origin, source, type, and resize height', () => {
	const validReady = {
		origin: 'https://setor.id',
		data: {
			source: 'setor-embed',
			version: 1,
			type: 'setor:ready',
			workspace: 'nusa-kreatif',
			request: 'order-1',
			locked: false,
			kind: 'single',
			status: 'terbuka',
			hasPin: false,
			progress: { done: 0, total: 2, percent: 0 }
		}
	};
	assert.equal(parseEmbedMessage(validReady, 'https://setor.id')?.type, 'setor:ready');
	assert.equal(parseEmbedMessage(validReady, 'https://evil.example'), null);

	const validResize = {
		origin: 'https://setor.id',
		data: {
			source: 'setor-embed',
			version: 1,
			type: 'setor:resize',
			workspace: 'nusa-kreatif',
			request: 'order-1',
			height: 612.4
		}
	};
	const parsedResize = parseEmbedMessage(validResize, 'https://setor.id');
	assert.equal(parsedResize?.type, 'setor:resize');
	assert.equal(parsedResize?.height, 613);

	assert.equal(
		parseEmbedMessage(
			{
				origin: 'https://setor.id',
				data: { ...validResize.data, height: -10 }
			},
			'https://setor.id'
		),
		null
	);
	assert.equal(
		parseEmbedMessage(
			{
				origin: 'https://setor.id',
				data: { source: 'other', type: 'setor:ready', workspace: 'a', request: 'b' }
			},
			'https://setor.id'
		),
		null
	);
});

test('dist build artifacts exist and are non-empty', () => {
	for (const file of ['dist/index.js', 'dist/index.global.js', 'dist/index.d.ts']) {
		const full = resolve(root, file);
		assert.equal(existsSync(full), true, `Missing ${file}`);
		assert.ok(statSync(full).size > 0, `Empty ${file}`);
	}
});
