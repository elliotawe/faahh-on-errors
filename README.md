# Faahh !!

Plays a short sound whenever a new diagnostic error appears or a task (build/test) exits with a non-zero code.

Usage

- Configure optional setting `faahOnError.soundFile` to point to a sound file. If you leave it empty the extension will use `media/faah.mp3` inside the extension.
- Run builds/tests as usual — when a failure or new error appears you'll hear the sound (or the extension will attempt to play it and record the attempt).

Development

```bash
pnpm install
pnpm run compile
# Press F5 in VS Code to launch the Extension Development Host
```

Testing

```bash
pnpm test
```

Notes

- The extension uses the `play-sound` package to play audio via the OS player (works on macOS via `afplay`).
- For testability the extension records the last play attempt in global state under `faahh.lastPlayed` (timestamp). Tests assert that this value changes when errors are emitted.

Provide your own `media/faah.mp3` or set `faahOnError.soundFile` to a valid file path in settings.

Enjoy!

    "onCommand:fahhh---.helloWorld",
