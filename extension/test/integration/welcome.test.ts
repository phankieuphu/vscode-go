/*---------------------------------------------------------
 * Copyright 2020 The Go Authors. All rights reserved.
 * Licensed under the MIT License. See LICENSE in the project root for license information.
 *--------------------------------------------------------*/

import vscode = require('vscode');
import assert from 'assert';
import { buildWelcomeHtml, hasNewsForNewVersion, WelcomePanel } from '../../src/welcome';
import { extensionId } from '../../src/const';

suite('WelcomePanel Tests', () => {
	// 0:showVersions, 1:newVersion, 2:oldVersion, 3:expected
	type testCase = [string[], string, string, boolean];
	const testCases: testCase[] = [
		[[], '0.22.0', '0.0.0', false],
		[[], '0.22.0', '0.21.0', false],
		[[], '0.22.0', '0.22.0-rc.1', false],
		[[], '0.22.0', '0.22.0', false],
		[[], '0.22.0', '0.23.0', false],

		[['0.22.0'], '0.22.0', '0.0.0', true],
		[['0.22.0'], '0.22.0', '0.21.0-rc.1', true],
		[['0.22.0'], '0.22.0', '0.21.0', true],
		[['0.22.0'], '0.22.0', '0.22.0-rc.1', true],
		[['0.22.0'], '0.22.0', '0.22.0', false],
		[['0.22.0'], '0.22.0', '0.22.1', false],
		[['0.22.0'], '0.22.0', '0.23.0', false],
		[['0.22.0'], '0.22.0', '1.0.0', false],
		[['0.22.0'], '0.22.0', '2021.1.100', false],

		[['0.22.0'], '0.22.0-rc.2', '0.0.0', true],
		[['0.22.0'], '0.22.0-rc.2', '0.21.0-rc.1', true],
		[['0.22.0'], '0.22.0-rc.2', '0.21.0', true],
		[['0.22.0'], '0.22.0-rc.2', '0.22.0-rc.1', true],
		[['0.22.0'], '0.22.0-rc.2', '0.22.0-rc.2', false],
		[['0.22.0'], '0.22.0-rc.2', '0.22.0-rc.3', true],
		[['0.22.0'], '0.22.0-rc.2', '0.22.0', true],
		[['0.22.0'], '0.22.0-rc.2', '0.22.1', false],
		[['0.22.0'], '0.22.0-rc.2', '0.23.0', false],
		[['0.22.0'], '0.22.0-rc.2', '1.0.0', false],
		[['0.22.0'], '0.22.0-rc.2', '2021.1.100', false],

		[['0.22.0'], '0.22.1', '0.0.0', false],
		[['0.22.0'], '0.22.1', '0.21.0-rc.1', false],
		[['0.22.0'], '0.22.1', '0.21.0', false],
		[['0.22.0'], '0.22.1', '0.22.0-rc.1', false],
		[['0.22.0'], '0.22.1', '0.22.0', false],
		[['0.22.0'], '0.22.1', '0.23.0', false],
		[['0.22.0'], '0.22.1', '1.0.0', false],
		[['0.22.0'], '0.22.1', '2021.1.100', false]
	];
	testCases.forEach((c: testCase) => {
		const [showVersions, newVersion, oldVersion, expected] = c;

		test(`shouldShowGoWelcomePage(${JSON.stringify(showVersions)}, ${newVersion}, ${oldVersion})`, () => {
			assert.strictEqual(hasNewsForNewVersion(showVersions, newVersion, oldVersion), expected);
		});
	});

	test('buildWelcomeHtml renders balanced markup, CSP nonce, and quick actions', () => {
		const html = buildWelcomeHtml({
			cspSource: 'vscode-webview://test',
			nonce: 'test-nonce-123',
			stylesURI: 'vscode-webview://test/welcome.css',
			scriptURI: 'vscode-webview://test/welcome.js',
			gopherURI: 'vscode-webview://test/go-logo-blue.png',
			version: '0.60.0-dev'
		});
		assert(html.includes("script-src 'nonce-test-nonce-123'"), 'missing CSP script nonce');
		assert(html.includes('<script nonce="test-nonce-123"'), 'missing script nonce attribute');
		assert(html.includes('v0.60.0-dev'), 'missing extension version');
		assert(html.includes('data-target="go.tools.install"'), 'missing install tools quick action');
		assert(html.includes('class="CopyButton"'), 'missing copy buttons');

		const openAnchors = (html.match(/<a\b/g) || []).length;
		const closeAnchors = (html.match(/<\/a>/g) || []).length;
		assert.strictEqual(openAnchors, closeAnchors, 'unbalanced anchor tags in welcome HTML');
	});
});

suite('joinPath Tests', () => {
	test('WelcomePanel dataroot is set as expected', () => {
		const uri = vscode.extensions.getExtension(extensionId)?.extensionUri;
		assert(uri);
		WelcomePanel.createOrShow({ extensionUri: uri })();
		const got = WelcomePanel.currentPanel?.dataroot;
		const want = vscode.Uri.joinPath(uri, 'media');
		assert.strictEqual(got?.toString(), want.toString());
	});
});
