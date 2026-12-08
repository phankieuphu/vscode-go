/*---------------------------------------------------------
 * Copyright 2026 The Go Authors. All rights reserved.
 * Licensed under the MIT License. See LICENSE in the project root for license information.
 *--------------------------------------------------------*/

import assert from 'assert';
import fs from 'fs';
import path from 'path';

suite('UI/UX Assets & Contributions Tests', () => {
	const extensionRoot = path.resolve(__dirname, '../../..');
	const mediaDir = path.join(extensionRoot, 'media');
	const packageJsonPath = path.join(extensionRoot, 'package.json');

	test('welcome.css uses VS Code theme tokens and avoids float layout', () => {
		const css = fs.readFileSync(path.join(mediaDir, 'welcome.css'), 'utf8');
		assert(css.includes('--vscode-editor-background'), 'welcome.css should use --vscode-editor-background');
		assert(css.includes('--vscode-panel-border'), 'welcome.css should use --vscode-panel-border');
		assert(
			css.includes('--vscode-textCodeBlock-background'),
			'welcome.css should style code blocks with theme tokens'
		);
		assert(!css.includes('float: left'), 'welcome.css should not use un-cleared float: left');
	});

	test('welcome.js prevents default anchor navigation and handles CopyButton', () => {
		const js = fs.readFileSync(path.join(mediaDir, 'welcome.js'), 'utf8');
		assert(js.includes('event.preventDefault()'), 'welcome.js should prevent default anchor navigation');
		assert(js.includes('CopyButton'), 'welcome.js should wire up CopyButton handlers');
	});

	test('package.json walkthroughs and explorer tool actions are properly configured', () => {
		const pkg = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
		const commands: { command: string }[] = pkg.contributes.commands;
		assert(
			commands.some((c) => c.command === 'go.explorer.installTool'),
			'package.json should declare go.explorer.installTool command'
		);

		const viewItemMenus: { command: string; when: string; group?: string }[] =
			pkg.contributes.menus['view/item/context'];
		assert(
			viewItemMenus.some(
				(m) => m.command === 'go.explorer.installTool' && m.when === 'viewItem == go:explorer:toolitem'
			),
			'package.json should expose go.explorer.installTool inline on tool items'
		);

		const walkthroughs: { id: string; steps: { id: string; media?: { image?: string } }[] }[] =
			pkg.contributes.walkthroughs;
		assert(Array.isArray(walkthroughs) && walkthroughs.length > 0, 'package.json should contribute walkthroughs');
		for (const wt of walkthroughs) {
			for (const step of wt.steps) {
				if (step.media?.image) {
					const imgPath = path.join(extensionRoot, step.media.image);
					assert(fs.existsSync(imgPath), `walkthrough media image missing: ${step.media.image}`);
				}
			}
		}
	});
});
