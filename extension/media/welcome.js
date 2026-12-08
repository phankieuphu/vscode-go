/*---------------------------------------------------------
 * Copyright 2020 The Go Authors. All rights reserved.
 * Licensed under the MIT License. See LICENSE in the project root for license information.
 *--------------------------------------------------------*/

// This script will be run within the webview itself
// It cannot access the main VS Code APIs directly.
(function () {
	const vscode = acquireVsCodeApi();

	const commands = document.querySelectorAll('.Command');
	for (let i = 0; i < commands.length; i++) {
		const elem = commands[i];
		elem.addEventListener('click', (event) => {
			event.preventDefault();
			const msg = Object.assign({}, elem.dataset);
			vscode.postMessage(msg);
		});
	}

	const copyButtons = document.querySelectorAll('.CopyButton');
	for (let i = 0; i < copyButtons.length; i++) {
		const btn = copyButtons[i];
		btn.addEventListener('click', async () => {
			const text = btn.dataset.copy;
			if (!text) {
				return;
			}
			vscode.postMessage({ command: 'copyText', text });
			const originalLabel = btn.textContent;
			btn.textContent = 'Copied!';
			setTimeout(() => {
				btn.textContent = originalLabel;
			}, 1500);
		});
	}
})();
