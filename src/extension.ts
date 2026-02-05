import * as vscode from 'vscode';
import { MarkdownToJsonConverter } from './converter';

export function activate(context: vscode.ExtensionContext) {
	const statusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);
	statusBarItem.text = "$(json) Markdown-JSON";
	statusBarItem.tooltip = "Click to convert Markdown to JSON";
	statusBarItem.command = "markdown-json.convert";
	statusBarItem.show();
	context.subscriptions.push(statusBarItem);

	const converter = new MarkdownToJsonConverter();

	const convertCommand = vscode.commands.registerCommand('markdown-json.convert', async () => {
		const editor = vscode.window.activeTextEditor;
		if (!editor || editor.document.languageId !== 'markdown') {
			vscode.window.showErrorMessage('Please open a Markdown file first.');
			return;
		}

		const result = converter.convert(editor.document.getText());
		if (!result.isValid) {
			vscode.window.showWarningMessage(`Validation Errors: ${result.errors?.join(', ')}`, 'Show JSON Anyway').then(val => {
				if (val === 'Show JSON Anyway') {
					openJsonDocument(result.json);
				}
			});
		} else {
			await openJsonDocument(result.json);
		}
	});

	context.subscriptions.push(convertCommand);
}

async function openJsonDocument(content: string) {
	const jsonDoc = await vscode.workspace.openTextDocument({ content, language: 'json' });
	await vscode.window.showTextDocument(jsonDoc, { viewColumn: vscode.ViewColumn.Beside });
}

export function extendMarkdownIt(md: any) {
	const converter = new MarkdownToJsonConverter();
	// Use a separate markdown-it instance to avoid recursion during preview rendering
	const MarkdownIt = require('markdown-it');
	const subMd = new MarkdownIt();

	const defaultRender = md.renderer.rules.fence || function (tokens: any, idx: any, options: any, env: any, self: any) {
		return self.renderToken(tokens, idx, options);
	};

	md.renderer.rules.fence = (tokens: any, idx: any, options: any, env: any, self: any) => {
		const token = tokens[idx];
		if (token.info.trim() === 'test') {
			try {
				const content = token.content;
				const result = converter.convert(content);

				let markdownPart = content;
				if (content.trim().startsWith('---')) {
					const parts = content.trim().split('---');
					if (parts.length >= 3) {
						markdownPart = parts.slice(2).join('---').trim();
					}
				}

				const renderedMarkdown = subMd.render(markdownPart);
				return `
<div style="border: 1px solid #444; border-radius: 8px; margin: 15px 0; background: #1e1e1e; font-family: system-ui; overflow: hidden;">
	<div style="padding: 10px 15px; background: #2d2d2d; color: #eee; font-size: 13px; font-weight: bold; border-bottom: 1px solid #444;">Markdown Content</div>
	<div style="padding: 15px; background: inherit; color: #eee;">${renderedMarkdown}</div>
	<div style="padding: 10px 15px; background: #1e1e1e; color: #d4d4d4; font-size: 13px; font-weight: bold; border-top: 1px solid #444; border-bottom: 1px solid #444;">JSON Output</div>
	<pre style="margin: 0; padding: 15px; background: #1e1e1e; color: #9cdcfe; font-family: 'Consolas', monospace; font-size: 13px; overflow-x: auto; white-space: pre-wrap;">${result.json}</pre>
	${!result.isValid ? `<div style="padding: 10px; background: #3b1e1e; color: #ff8888; font-size: 12px; border-top: 1px solid #553333;">⚠️ ${result.errors?.join(', ')}</div>` : ''}
</div>`;
			} catch (e: any) {
				return `<div style="color: red; padding: 10px; border: 1px solid red;">Error: ${e.message}</div>`;
			}
		}
		return defaultRender(tokens, idx, options, env, self);
	};
	return md;
}

export function deactivate() { }
