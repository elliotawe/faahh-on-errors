import * as assert from 'assert';
import * as vscode from 'vscode';

suite('Faahh Extension Test Suite', () => {
	test('Diagnostics cause play attempt', async function () {
		this.timeout(5000);

		const ext = vscode.extensions.getExtension('faahh.fahhh---');
		assert.ok(ext, 'Extension is found');
		const api = await ext!.activate();

		// Ensure no previous play recorded
		const before = api.getLastPlayed();

		// Create a diagnostic collection and add an error
		const uri = vscode.Uri.parse('untitled:faahh-test.ts');
		const collection = vscode.languages.createDiagnosticCollection('faahh-test');
		const diag = new vscode.Diagnostic(new vscode.Range(0, 0, 0, 1), 'Test error', vscode.DiagnosticSeverity.Error);
		collection.set(uri, [diag]);

		// Wait for extension to process diagnostics
		await new Promise(resolve => setTimeout(resolve, 700));

		const after = api.getLastPlayed();
		assert.ok(after && (!before || after > before), 'A play attempt should have been recorded');

		collection.clear();
		collection.dispose();
	});

	test('Custom sound config is read and play attempted', async function () {
		this.timeout(5000);

		const ext = vscode.extensions.getExtension('faahh.fahhh---');
		assert.ok(ext);
		const api = await ext!.activate();

		// Set a custom path (non-existent is fine for the test; extension records attempts)
		const cfg = vscode.workspace.getConfiguration();
		await cfg.update('faahOnError.soundFile', 'media/faah.mp3', vscode.ConfigurationTarget.Global);

		const uri = vscode.Uri.parse('untitled:faahh-test-2.ts');
		const collection = vscode.languages.createDiagnosticCollection('faahh-test-2');
		const diag = new vscode.Diagnostic(new vscode.Range(0, 0, 0, 1), 'Test error 2', vscode.DiagnosticSeverity.Error);
		collection.set(uri, [diag]);

		await new Promise(resolve => setTimeout(resolve, 700));

		const last = api.getLastPlayed();
		assert.ok(last, 'Play attempt should be recorded after config change');

		collection.clear();
		collection.dispose();
	});
});
