# Building the Capture desktop app

Capture uses **Electron** for desktop builds. The installed macOS app runs a
loopback server and opens the recorder in Chrome. The Windows and Linux builds
and the desktop development command run the recorder inside Electron. Fonts,
icons, and ffmpeg.wasm are bundled locally.

## Prerequisites
- Node.js 22.12.0 or newer and npm. Use Node.js 22.x to match CI.
- `npm ci` (installs the versions pinned in `package-lock.json`)

## Run in development
```bash
npm start          # generates the version, launches Electron
```

> If your shell exports `ELECTRON_RUN_AS_NODE=1`, unset it first
> (`unset ELECTRON_RUN_AS_NODE`) or Electron will run as plain Node.

## Build installers / executables
Each command writes artifacts to `dist/`:

```bash
npm run dist:mac:local # → dist/Capture-<version>-universal.dmg (Apple Silicon and Intel)
npm run dist:mac:release # → dist/Capture-mac-arm64.dmg and dist/Capture-mac-x64.dmg
npm run dist:mac     # → dist/*.dmg, *.zip            (run on macOS)
npm run dist:win     # → dist/*.exe (NSIS + portable)  (run on Windows)
npm run dist:linux   # → dist/*.AppImage, *.deb        (run on Linux)
npm run dist         # build for the current OS
```

The local macOS command builds the universal DMG with an ad hoc signature. Copy
`Capture.app` from the image to **Applications**. The **Chrome Extension** menu
command prepares the bundled extension in `~/Library/Application Support/Capture/chrome-extension`.
[Installation instructions](README.md#install-on-macos)

The release command builds two separate DMGs from the same checkout. Use the
`package.json` version in the release tag (for example `v1.0.0`). Check both
images, put the corresponding notes from [CHANGELOG.md](CHANGELOG.md) in the
GitHub release, then publish both DMGs with their original names. Capture reads
the latest stable release to show the notes and select a download for the Mac.

electron-builder can only reliably build for the OS it runs on (Windows needs
Wine, Linux needs its toolchain). To produce **all three** at once, use the
included GitHub Actions workflow:

- `.github/workflows/desktop-build.yml` builds macOS, Windows and Linux on their
  native runners and uploads the executables as artifacts. Trigger it from the
  Actions tab ("Desktop builds" → Run workflow) or by pushing a `v*` tag.

## What's bundled (no web dependencies)
| Dependency        | Was                              | Now (local)                          |
|-------------------|----------------------------------|--------------------------------------|
| Font Awesome 6.5  | cdnjs                            | `vendor/fontawesome/`                |
| Space Mono        | Google Fonts                     | `vendor/fonts/spacemono/`            |
| Open Sauce Two    | jsdelivr (dead link)             | `vendor/fonts/opensauce/`            |
| ffmpeg.wasm       | already local                    | `vendor/ffmpeg/`                     |
| Version number    | GitHub REST API at runtime       | baked at build (`electron/build-version.json`) |

The macOS launcher serves the bundled recorder on `127.0.0.1:8000`. Chrome
owns capture permissions and stores the recordings and settings for that
address in the selected profile. The embedded Electron renderer uses a private
`app://capture` origin with its own storage.

## Notes
- **Code signing:** builds are unsigned by default. On macOS users may need to
  right-click → Open the first time (Gatekeeper). Add an Apple Developer ID +
  `CSC_LINK`/`CSC_KEY_PASSWORD` (and notarization creds) to sign; on Windows add
  a code-signing cert. Camera/mic/screen entitlements are in
  `build/entitlements.mac.plist`.
- **Screen capture:** The macOS launcher uses Chrome's screen and tab capture.
  The embedded Electron recorder uses the OS picker where available and falls
  back to the primary screen. Its fallback provides loopback audio on Windows
  and Linux.
