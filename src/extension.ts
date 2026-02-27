// The module 'vscode' contains the VS Code extensibility API
// Import the module and reference it with the alias vscode in your code below
import * as vscode from 'vscode';
import { playSound } from './audio';

// Track the last seen diagnostics counts per URI so we can detect "new" errors
type DiagMap = Map<string, number>;

/**
 * Activate the extension: register listeners for diagnostics and task failures.
 * Returns a small test API so tests can assert that a sound was attempted.
 */
export function activate(context: vscode.ExtensionContext) {
	console.log('Faahh !! extension is active');

	// Register a sample command (keeps parity with the sample extension)
	const disposable = vscode.commands.registerCommand('fahhh---.helloWorld', () => {
		vscode.window.showInformationMessage('Hello World from Faahh !!');
	});
	context.subscriptions.push(disposable);

	// Map to track number of error diagnostics per document
	const lastCounts: DiagMap = new Map();

	// Helper: evaluate diagnostics and play sound if a NEW error appears
	const handleDiagnostics = async (uri?: vscode.Uri) => {
		// If uri provided, check that single resource, otherwise check all
		const toCheck = uri ? [uri] : vscode.languages.getDiagnostics().map(d => d[0]).filter(Boolean) as vscode.Uri[];

		// If there are no URIs from getDiagnostics (older API shape), scan workspaceTextDocuments
		if (toCheck.length === 0) {
			for (const doc of vscode.workspace.textDocuments) {
				toCheck.push(doc.uri);
			}
		}

		for (const u of toCheck) {
			const diags = vscode.languages.getDiagnostics(u);
			const errCount = diags.filter(d => d.severity === vscode.DiagnosticSeverity.Error).length;
			const key = u.toString();
			const prev = lastCounts.get(key) || 0;
			if (errCount > prev) {
				// new error(s) appeared
				await playSound(context);
			}
			lastCounts.set(key, errCount);
		}
	};

	// Listen for diagnostic changes (editor/language errors)
	const diagListener = vscode.languages.onDidChangeDiagnostics(async (e) => {
		try {
			// e.uris holds affected resources in newer versions
			if ((e as any).uris) {
				for (const u of (e as any).uris as vscode.Uri[]) {
					await handleDiagnostics(u);
				}
			} else {
				await handleDiagnostics();
			}
		} catch (err) {
			console.error('Error handling diagnostics', err);
		}
	});
	context.subscriptions.push(diagListener);

	// Listen for tasks that end with non-zero exit code (build/test failures)
	const taskListener = vscode.tasks.onDidEndTaskProcess(async (e) => {
		try {
			if (typeof e.exitCode === 'number' && e.exitCode !== 0) {
				await playSound(context);
			}
		} catch (err) {
			console.error('Error handling task end', err);
		}
	});
	context.subscriptions.push(taskListener);

	// Expose a tiny test API so unit tests can observe play attempts
	const api = {
		getLastPlayed: () => context.globalState.get<number>('faahh.lastPlayed')
	};

	return api;
}

export function deactivate() {}
