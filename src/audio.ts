import * as vscode from 'vscode';
import player = require('play-sound');
import * as fs from 'fs';
import * as path from 'path';

const play = player();

/**
 * Attempt to play a sound file. If file is missing, do nothing but record attempt.
 * Update global state `faahh.lastPlayed` so tests can observe the play attempt.
 */
export async function playSound(context: vscode.ExtensionContext, overridePath?: string) {
  const config = vscode.workspace.getConfiguration();
  const configured = overridePath || config.get<string>('faahOnError.soundFile') || '';

  // Resolve the path: if it's relative, assume extension's root
  let filePath = configured;
  if (!filePath) {
    // default bundled file location inside extension
    filePath = context.asAbsolutePath(path.join('media', 'faah.mp3'));
  } else if (!path.isAbsolute(filePath)) {
    filePath = context.asAbsolutePath(filePath);
  }

  const now = Date.now();
  try {
    // Record attempt so tests can assert a play occurred
    await context.globalState.update('faahh.lastPlayed', now);

    // Only attempt to play if file exists
    if (fs.existsSync(filePath)) {
      play.play(filePath, (err: any) => {
        if (err) {
          console.error('Faahh sound play error:', err);
        }
      });
    } else {
      console.warn('Faahh sound file not found at', filePath);
    }
  } catch (e) {
    console.error('Faahh playSound error', e);
  }
}
