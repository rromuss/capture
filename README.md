# Capture — multi-stream screen & audio recorder

**English** · [Русский](README.ru.md)

A zero-build **static site** that records **multiple video streams and multiple
audio streams independently and simultaneously** in the browser. Recording,
storage, and export take place on your device.

This is the RomuS fork of Capture by Magma Labs. [Upstream repository](https://github.com/magmalabsdev/capture)

## Run it

Capture needs a local HTTP or HTTPS origin. Clone this fork and start the
bundled dev server with Python 3.

```bash
git clone https://github.com/rromuss/capture.git
cd capture
python3 serve.py
```

Open the recorder in a recent **Chrome or Edge** for the best screen and
tab-audio support. The available sources depend on the browser, OS, and
permissions. [Open Capture](http://127.0.0.1:8000/app/)

The web app also runs on a static HTTPS host. Use **Settings → Language** to
choose English or Russian in the app.

### Install on macOS

Download the DMG for your Mac. Open it, drag `Capture.app` to **Applications**,
and launch it. [Apple Silicon](https://github.com/rromuss/capture/releases/latest/download/Capture-mac-arm64.dmg) · [Intel](https://github.com/rromuss/capture/releases/latest/download/Capture-mac-x64.dmg)

Use macOS 13 or later for current Chrome. Follow Apple's instructions if macOS
asks you to confirm the first launch. [Chrome system requirements](https://support.google.com/chrome/a/answer/7100626) · [Opening downloaded apps on macOS](https://support.apple.com/en-us/102445)

Capture starts its local server and opens the recorder in Google Chrome at
`http://127.0.0.1:8000/app/`. Approve the macOS Automation request when Capture
first asks to control Chrome. If port `8000` is in use, finish and save any
recordings before stopping the previous Capture server, then select **Retry**.
Use the same Chrome profile and address to access existing settings and recordings.

Click Capture in the macOS menu bar to see the server status. **Open** selects
the existing recorder tab or creates one. **Finish** closes that tab and stops
the server. If you cancel a Chrome warning during recording or export, Capture
keeps running. You can also quit from the Capture menu or press **⌘Q** while
Capture is active.

Choose **Check for Updates** in the menu bar to see the latest stable version
and its changes. **Download DMG** opens the download for your Mac in the browser.
To install it, finish recording and exporting, quit Capture, then replace
`Capture.app` in **Applications** with the app from the new image.
[Release history](https://github.com/rromuss/capture/releases) · [Changelog](CHANGELOG.md)

#### Install the bundled Chrome extension

1. Right-click the **Capture** icon in the Dock and choose **Chrome Extension**.
2. Copy the path shown in the Capture window, then click **Open Extensions**.
3. In Chrome, turn on **Developer mode** and click **Load unpacked**.
4. In the folder picker, press **⌘⇧G**, paste the path, and select the folder.

Capture prepares the extension in `~/Library/Application Support/Capture/chrome-extension`.
**Open Folder** shows that copy in Finder. Keep the folder in place so Chrome
can load the extension from it. [Build the macOS images](BUILD.md)

If Chrome already uses a copy from a different folder, disable that copy and
load this folder once.

For later updates, replace Capture and choose **Chrome Extension** again
to refresh the files. Click the reload icon on Capture’s extension card in Chrome
and reload the recorder tab. [Reloading a Chrome extension](https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world#reload-the-extension)

### Name sources from Chrome tabs

The extension requires **Chrome 116+** and connects to the local recorder at
`localhost` or `127.0.0.1` on port `8000` or `8001`.

1. Open `chrome://extensions`, enable **Developer mode**, and use **Load unpacked** to select the folder prepared by the macOS app or [`chrome-extension/`](chrome-extension/) from the repository.
2. Open or reload Capture at `http://127.0.0.1:8000/app/`.
3. On each tab you want to record, click **Capture — Chrome Tabs** in Chrome’s extensions menu. Enter a name and select **Add**. Use the copy icon for the full tab title, or select part of the title to copy it. Capture uses the name for both tracks and puts the track type first.

**Link video and audio tracks** is on by default. The video's recording
controls operate the pair and **Save** includes the tab's recorded audio.
Clear the checkbox to manage the two sources separately.

The extension requests the tab stream when you select **Add**. The regular
**Screen** button can also capture displays, windows, and tabs.

## What it can record

| Source | How to add it |
| --- | --- |
| Webcam or external camera | Choose a device in **Camera**. |
| Screen, window, or browser tab | Choose the source in the **Screen** picker. |
| Connected phone | Set it up as a webcam (Continuity Camera or USB), then use **Camera**. |
| Built-in or external microphone | Choose a device in **Mic**. |
| Desktop or tab audio | Enable **Share audio** when the **Screen** picker offers it. Capture adds the audio as a separate track. |

**Quick start** opens the screen picker, adds any shared audio, and tries to
add the default microphone as a separate track.

## Layout

- **Center** — all video tracks in a Zoom-style **Grid** or **Speaker** view
  (toggle top-right). Each tile shows resolution, fps, elapsed time and
  recording state, with start / pause-resume / finish controls in the corner.
  A paused track turns **red**. In Speaker view, use **Set as main** (⛶) to
  enlarge a video.
- **Bottom bar** — standalone audio tracks, each with a live level meter and
  its own recording controls.
- **Left** — settings and statistics for the selected track. A video's linked
  audio settings appear below it. **Advanced** adds manual bitrate, focus
  shortcuts, and time-lapse controls.
- **Right** — export settings.

## Recording

Each track records on its own `MediaRecorder`. Use its own controls or
**Record all**, **Pause all**, and **Stop all** in the toolbar. Capture prefers
**MP4 (H.264/AAC)** where supported and falls back to **WebM**.

Choose **Target resolution** and frame rate before recording. For a screen or
tab, a preset such as `480p` limits the height of the recorded frames while
keeping the source's proportions. A setting changed after stopping applies to
the next recording.

The cross on a linked video removes both tracks from the session after
confirmation. Footage already recorded is available in the Export panel.

In **Settings → Low-end hardware**, new tabs added with Capture — Chrome Tabs
1.3.0 start at 480p and 30 fps. You can change either setting per tab before
recording. While recording, click **Show preview** on a tile to check the picture.
Changing this mode during a take updates the previews immediately. The capture
settings take effect for the next recording.

### Reliability (long sessions)

- **Durable storage** — chunks stream to **IndexedDB** as they're captured.
  This helps preserve footage if the browser evicts in-memory blobs or the tab
  crashes.
- **Crash recovery** — if a session ends unexpectedly, the next load shows a
  recovery banner in the Export panel when you open the same address in the
  same browser profile.
- **Auto-segmenting** — recordings are checkpointed into 5-minute segments
  that can be joined without re-encoding on export.
- **Drop detection + recovery** — a muted/ended track or a stalled recorder is
  surfaced immediately and footage is preserved. Use **Re-capture source** in
  the inspector to resume a dropped screen/desktop-audio source in the same take.
- **Graceful export** — if one track is unreadable, the others still export with
  a precise warning about what was skipped.

## Export modes

The default **Simple** mode shows **Save**. Each video is saved under its
title, with spaces and valid punctuation preserved. Its recorded linked audio
is included automatically. Multiple videos are saved together in a ZIP when
possible.

**Advanced** mode offers all three choices.

- **Single** — when exactly one video source exists, its recording is combined
  with a mix of **all** recorded audio tracks.
- **Export all** — downloads the recorded video and audio tracks as separate
  files or together in a ZIP.
- **Merge** — manually assign one or more audio tracks to each video, then
  export each video as its own combined file.

Standard combined exports use local **ffmpeg.wasm** to copy the video stream
and mix the selected audio (AAC for MP4, Opus for WebM). The output container
follows the recorded video. Speed changes in Advanced mode can require
re-encoding.

Use **Download location** to choose a folder in a supported browser.
**Auto-export** can save ZIP clips on a timer while recording continues. The
remaining footage goes into the next manual export.

The Export panel lists **recovered recordings** and **removed tracks with
recordings**. Save or delete them individually, or use the red trash icon in
either header to delete every recording in that block after confirmation.

## Project layout

```
index.html              landing page (hero animation, features, comparison)
app/index.html          recorder app shell + mount points
styles/main.css         interface styles and themes
serve.py                static dev server (correct MIME types)
chrome-extension/      Chrome tab capture extension
vendor/ffmpeg/          vendored ffmpeg.wasm (single-thread core, ~32 MB)
src/
  app.js                entry: wiring, render loop, timers
  state.js              observable store
  sources.js            getUserMedia / getDisplayMedia, device handling
  recorder.js           per-source MediaRecorder (MIME, pause/resume, timing)
  videoRecording.js     scales frames for the selected recording resolution
  audioMeter.js         shared AudioContext + level metering
  export/
    ffmpeg.js           lazy ffmpeg.wasm loader
    exporters.js        single / all / merge export + muxing
  ui/
    toolbar.js          add sources, quick start, global controls, view toggle
    videoStage.js       grid + speaker layouts
    audioBar.js         audio lane + VU meters
    inspector.js        left config panel
    exportPanel.js      right export panel
  util/{dom,format}.js  helpers
```

ffmpeg.wasm is vendored under `vendor/ffmpeg/` and loaded lazily on the first
combined export, so the recorder works fully offline.

## Development and project docs

The web version uses HTML, CSS and native JavaScript modules. The desktop
version uses Electron 42.5.0 and electron-builder 26.15.3.
[Locked dependency versions](package-lock.json)

For desktop development, use Node.js 22.12.0 or newer and run `npm ci` and
`npm start`. The desktop CI workflow uses Node.js 22.x starting at 22.12.0.
[Desktop build commands](BUILD.md)

- [Product specification](SPEC.md)
- [Project rules](AGENTS.md)
- [Technical references](docs/README.md)
- [Interface conventions](DESIGN.md)
- [Project memory](memory/dolgosrochnaya-pamyat.md)
- [Decisions to revisit](spornoe.md)
- [Deferred decisions](docs/otlozhennye-resheniya.md)

## Browser notes

- **System or tab audio** depends on the browser and OS. Select a source that
  offers **Share audio** in the picker and enable it.
- The browser's native picker handles selection of displays, windows, and tabs
  when you use **Screen**.
- Keep the recorder tab visible during long sessions if your browser throttles
  background tabs.

## License

[GNU Affero General Public License v3](LICENSE)
