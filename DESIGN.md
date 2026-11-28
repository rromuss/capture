---
version: alpha
name: Capture
colors:
  background: "#0d0f14"
  panel: "#14161e"
  border: "#2b303c"
  text: "#e8eaf0"
  accent: "#3b1a68"
  recording: "#ff5d6c"
typography:
  body:
    fontFamily: "Open Sauce Two, system-ui, sans-serif"
    fontSize: 14px
  metadata:
    fontFamily: "Space Mono, ui-monospace, monospace"
    fontSize: 11px
rounded:
  dialog: 18px
  button: 6px
spacing:
  toolbar-gap: 14px
  panel-divider: 7px
---

## Overview

Capture is a compact recording console. Video stays central, audio lives below, and the side panels show capture settings and export. [main.css](styles/main.css) owns the shared tokens and their light and high-contrast variants.

## Colors

Keep the dark neutral surfaces and reserve purple for recorder controls. Treat the recording indicator as a semantic status alongside its text and timer. In the Chrome extension popup, the Add action uses green and Cancel uses the neutral surface.

## Typography

Keep the existing sans-serif and monospaced stacks, including their system fallbacks for Cyrillic. Use short translations on dense controls. Give icon-only and abbreviated actions a full accessible name or tooltip. Adjust type size locally when an essential label is still too wide.

## Layout

Keep the resizable panel widths, button padding, and toolbar rhythm across English and Russian. The language selector uses the existing settings dialog and its segmented buttons. At narrow widths the panel sizes follow the existing 1100 px breakpoint and the user's resize settings.

The settings dialog also contains the Simple and Advanced mode switch. Simple is the default and shows the capture settings needed for recording. Advanced adds manual bitrate, speaker hotkeys, and time-lapse in the source inspector.

Linked audio settings sit directly below their video's settings in the inspector. The audio bar and its resize handle appear when standalone audio is present. Name fields wrap and grow vertically within the existing panel width.
