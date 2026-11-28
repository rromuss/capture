---
source_url: "https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/"
downloaded_on: "2026-11-28"
---

[[W3C](https://www.w3.org/StyleSheets/TR/2021/logos/W3C)](https://www.w3.org/)

# MediaStream Recording {#title}

> Local snapshot converted to Markdown.

[W3C Working Draft](https://www.w3.org/standards/types/#WD), 16 March 2026

More details about this document

This version:
: <https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/>

Latest published version:
: <https://www.w3.org/TR/mediastream-recording/>

Editor\'s Draft:
: <https://w3c.github.io/mediacapture-record/>

Previous Versions:
: <https://www.w3.org/TR/2025/WD-mediastream-recording-20250417/>

History:
: <https://www.w3.org/standards/history/mediastream-recording/>

Feedback:
: [public-webrtc@w3.org](mailto:public-webrtc@w3.org?subject=%5Bmediastream-recording%5D%20YOUR%20TOPIC%20HERE) with subject line "\[mediastream-recording\] *... message topic ...*" ([archives](https://lists.w3.org/Archives/Public/public-webrtc/))
: [GitHub](https://github.com/w3c/mediacapture-record/issues/)

Editor:
: [Miguel Casas-Sanchez](mailto:mcasas@google.com) (Google Inc.)

Former Editors:
: Jim Barnett (Genesis)
: [Travis Leithead](mailto:travis.leithead@microsoft.com) (Microsoft Corp.)

Participate:
: [Mailing list](https://lists.w3.org/Archives/Public/public-webrtc/)
: [GitHub repo](https://github.com/w3c/mediacapture-record) ([new issue](https://github.com/w3c/mediacapture-record/issues/new), [open issues](https://github.com/w3c/mediacapture-record/issues))

Implementation:
: [Can I use Media Recording?](http://caniuse.com/#feat=mediarecorder)
: [Chromium Encode Acceleration Support](https://github.com/miguelao/mediacapture-record-implementation-status/blob/master/chromium.md)

[Copyright](https://www.w3.org/policies/#copyright) © 2026 [World Wide Web Consortium](https://www.w3.org/). W3C^®^ [liability](https://www.w3.org/policies/#Legal_Disclaimer), [trademark](https://www.w3.org/policies/#W3C_Trademarks) and [permissive document license](https://www.w3.org/copyright/software-license/ "W3C Software and Document License") rules apply.

------------------------------------------------------------------------

## Abstract

This document defines a recording API for use with [`MediaStream`](https://www.w3.org/TR/mediacapture-streams/#dom-mediastream)s.

## Status of this document {#sotd}

*This section describes the status of this document at the time of its publication. A list of current W3C publications and the latest revision of this technical report can be found in the [W3C technical reports index.](https://www.w3.org/TR/)*

This document was published by the [Web Real-Time Communications Working Group](https://www.w3.org/groups/wg/webrtc) as a Working Draft using the [Recommendation track](https://www.w3.org/policies/process/20250818/#recs-and-notes). This document is intended to become a W3C Recommendation.

If you wish to make comments regarding this document, please send them to [public-webrtc@w3.org](mailto:public-webrtc@w3.org?Subject=%5Bmediastream-recording%5D%20PUT%20SUBJECT%20HERE) ([subscribe](mailto:public-webrtc-request@w3.org?subject=subscribe), [archives](https://lists.w3.org/Archives/Public/public-webrtc/)). When sending e-mail, please put the text "mediastream-recording" in the subject, preferably like this: "\[mediastream-recording\] *...summary of comment...*". All comments are welcome.

Publication as a Working Draft does not imply endorsement by W3C and its Members. This is a draft document and may be updated, replaced, or obsoleted by other documents at any time. It is inappropriate to cite this document as other than a work in progress.

This document was produced by a group operating under the [W3C Patent Policy](https://www.w3.org/policies/patent-policy/). W3C maintains a [public list of any patent disclosures](https://www.w3.org/2004/01/pp-impl/47318/status) made in connection with the deliverables of the group; that page also includes instructions for disclosing a patent. An individual who has actual knowledge of a patent that the individual believes contains [Essential Claim(s)](https://www.w3.org/policies/patent-policy/#def-essential) must disclose the information in accordance with [section 6 of the W3C Patent Policy](https://www.w3.org/policies/patent-policy/#sec-Disclosure).

This document is governed by the [18 August 2025 W3C Process Document](https://www.w3.org/policies/process/20250818/).

## Table of Contents {#contents}

1.  [1 Overview](#overview)
2.  [2 Media Recorder API](#mediarecorder-api)
    1.  [2.1 Constructors](#mediarecorder-constructor)
    2.  [2.2 Attributes](#mediarecorder-attributes)
    3.  [2.3 Methods](#mediarecorder-methods)
    4.  [2.4 Data handling](#data-handling)
    5.  [2.5 MediaRecorderOptions](#mediarecorderoptions-section)
        1.  [2.5.1 Members](#mediarecorderoptions-members)
    6.  [2.6 BitrateMode](#bitratemode)
        1.  [2.6.1 Values](#bitratemode-values)
    7.  [2.7 RecordingState](#recordingstate)
        1.  [2.7.1 Values](#recordingstate-values)
3.  [3 Blob Event](#blobevent-section)
    1.  [3.1 Constructors](#blobevent-constructor)
    2.  [3.2 Attributes](#blobevent-attributes)
    3.  [3.3 BlobEventInit](#blobeventinit)
        1.  [3.3.1 Members](#blobeventinit-members)
4.  [4 Error handling](#error-handling)
    1.  [4.1 General principles](#error-handling-principles)
    2.  [4.2 Error events](#errorevent-section)
    3.  [4.3 Exception Summary](#exception-summary)
5.  [5 Event summary](#event-summary)
6.  [6 Privacy and Security Considerations](#privacy-and-security)
    1.  [6.1 Resource exhaustion](#resource-exhaustion)
    2.  [6.2 Fingerprinting](#fingerprinting)
7.  [7 Examples](#examples)
    1.  [7.1 Check for `MediaRecorder` and content types](#example1)
    2.  [7.2 Recording webcam video and audio](#example2)
8.  [ Index](#index)
    1.  [ Terms defined by this specification](#index-defined-here)
    2.  [ Terms defined by reference](#index-defined-elsewhere)
9.  [ References](#references)
    1.  [ Normative References](#normative)
    2.  [ Informative References](#informative)
10. [ IDL Index](#idl-index)

## 1. Overview

This API attempts to make basic recording very simple, while still allowing for more complex use cases. In the simplest case, the application instantiates a [`MediaRecorder`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#mediarecorder) object, calls [`start()`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-start) and then calls [`stop()`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-stop) or waits for the [`MediaStreamTrack`](https://www.w3.org/TR/mediacapture-streams/#dom-mediastreamtrack)(s) [\[GETUSERMEDIA\]](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#biblio-getusermedia "Media Capture and Streams") to be ended. The contents of the recording will be made available in the platform's default encoding via the [`ondataavailable`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-ondataavailable) event. Functions are available to query the platform's available set of encodings, and to select the desired ones if the author wishes. The application can also choose how much data it wants to receive at one time. By default a [`Blob`](https://www.w3.org/TR/FileAPI/#dfn-Blob) containing the entire recording is returned when the recording finishes. However the application can choose to receive smaller buffers of data at regular intervals.

## 2. Media Recorder API {#mediarecorder-api}

``` webidl
[Exposed=Window]
interface MediaRecorder : EventTarget {
  constructor(MediaStream stream, optional MediaRecorderOptions options = {});
  readonly attribute MediaStream stream;
  readonly attribute DOMString mimeType;
  readonly attribute RecordingState state;
  attribute EventHandler onstart;
  attribute EventHandler onstop;
  attribute EventHandler ondataavailable;
  attribute EventHandler onpause;
  attribute EventHandler onresume;
  attribute EventHandler onerror;
  readonly attribute unsigned long videoBitsPerSecond;
  readonly attribute unsigned long audioBitsPerSecond;
  readonly attribute BitrateMode audioBitrateMode;

  undefined start(optional unsigned long timeslice);
  undefined stop();
  undefined pause();
  undefined resume();
  undefined requestData();

  static boolean isTypeSupported(DOMString type);
};
```

### 2.1. Constructors {#mediarecorder-constructor}

`MediaRecorder(MediaStream stream, optional MediaRecorderOptions options = {})`
: When the [`MediaRecorder()`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-mediarecorder) constructor is invoked, the User Agent MUST run the following steps:
  1.  Let `stream` be the constructor's first argument.
  2.  Let `options` be the constructor's second argument.
  3.  Let `type` be `options`' [`mimeType`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorderoptions-mimetype).
  4.  If invoking [is type supported](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#abstract-opdef-is-type-supported) with `type` and the value true returns false, throw a [`NotSupportedError`](https://webidl.spec.whatwg.org/#notsupportederror) [`DOMException`](https://webidl.spec.whatwg.org/#idl-DOMException) and abort these steps.
  5.  Let `recorder` be a newly constructed [`MediaRecorder`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#mediarecorder) object.
  6.  Let `recorder` have a \[\[ConstrainedMimeType\]\] internal slot, initialized to the value of `options`' [`mimeType`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorderoptions-mimetype) member.
  7.  Let `recorder` have a \[\[ConstrainedBitsPerSecond\]\] internal slot, initialized to the value of `options`' [`bitsPerSecond`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorderoptions-bitspersecond) member if it is present, otherwise `null`.
  8.  Let `recorder` have a \[\[VideoKeyFrameIntervalDuration\]\] internal slot, initialized to the value of `options`' [`videoKeyFrameIntervalDuration`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorderoptions-videokeyframeintervalduration) member if it is present, otherwise `null`.
  9.  Let `recorder` have a \[\[VideoKeyFrameIntervalCount\]\] internal slot, initialized to the value of `options`' [`videoKeyFrameIntervalCount`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorderoptions-videokeyframeintervalcount) member if it is present, otherwise `null`.
  10. Initialize `recorder`'s [`stream`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-stream) attribute to `stream`.
  11. Initialize `recorder`'s [`mimeType`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-mimetype) attribute to the value of `recorder`'s [\[\[ConstrainedMimeType\]\]](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#constrainedmimetype) slot.
  12. Initialize `recorder`'s [`state`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-state) attribute to [`inactive`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-recordingstate-inactive).
  13. Initialize `recorder`'s [`videoBitsPerSecond`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-videobitspersecond) attribute to the value of `options`' [`videoBitsPerSecond`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorderoptions-videobitspersecond) member, if it is present. Otherwise, choose a target value the User Agent deems reasonable for video.
  14. Initialize `recorder`'s [`audioBitsPerSecond`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-audiobitspersecond) attribute to the value of `options`' [`audioBitsPerSecond`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorderoptions-audiobitspersecond) member, if it is present. Otherwise, choose a target value the User Agent deems reasonable for audio.
  15. If `recorder`'s [\[\[ConstrainedBitsPerSecond\]\]](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#constrainedbitspersecond) slot is not `null`, set `recorder`'s [`videoBitsPerSecond`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-videobitspersecond) and [`audioBitsPerSecond`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-audiobitspersecond) attributes to values the User Agent deems reasonable for the respective media types, such that the sum of [`videoBitsPerSecond`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-videobitspersecond) and [`audioBitsPerSecond`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-audiobitspersecond) is close to the value of `recorder`'s [\[\[ConstrainedBitsPerSecond\]\]](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#constrainedbitspersecond) slot.
  16. If `recorder` supports the [`BitrateMode`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#enumdef-bitratemode) specified by the value of `options`' [`audioBitrateMode`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorderoptions-audiobitratemode) member, then initialize `recorder`'s [`audioBitrateMode`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-audiobitratemode) attribute to the value of `options`' [`audioBitrateMode`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorderoptions-audiobitratemode) member, else initialize `recorder`'s [`audioBitrateMode`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-audiobitratemode) attribute to the value \"variable\".
  17. Return `recorder`.

### 2.2. Attributes {#mediarecorder-attributes}

`stream`,  of type [MediaStream](https://www.w3.org/TR/mediacapture-streams/#dom-mediastream), readonly
: The [`MediaStream`](https://www.w3.org/TR/mediacapture-streams/#dom-mediastream) [\[GETUSERMEDIA\]](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#biblio-getusermedia "Media Capture and Streams") to be recorded.

`mimeType`,  of type [DOMString](https://webidl.spec.whatwg.org/#idl-DOMString), readonly
: The MIME type [\[RFC2046\]](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#biblio-rfc2046 "Multipurpose Internet Mail Extensions (MIME) Part Two: Media Types") used by the [`MediaRecorder`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#mediarecorder) object. The User Agent SHOULD be able to play back any of the MIME types it supports for recording. For example, it should be able to display a video recording in the HTML \<video\> tag.
  [`mimeType`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-mimetype) specifies the media type and container format for the recording via a type/subtype combination, with the codecs and/or profiles parameters [\[RFC6381\]](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#biblio-rfc6381 "The 'Codecs' and 'Profiles' Parameters for "Bucket" Media Types") specified where ambiguity might arise. Individual codecs might have further optional specific parameters.

`state`,  of type [RecordingState](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#enumdef-recordingstate), readonly
: The current state of the [`MediaRecorder`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#mediarecorder) object.

`onstart`,  of type [EventHandler](https://html.spec.whatwg.org/multipage/webappapis.html#eventhandler)
: Called to handle the [start](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#eventdef-mediarecorder-start) event.

`onstop`,  of type [EventHandler](https://html.spec.whatwg.org/multipage/webappapis.html#eventhandler)
: Called to handle the [stop](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#eventdef-mediarecorder-stop) event.

`ondataavailable`,  of type [EventHandler](https://html.spec.whatwg.org/multipage/webappapis.html#eventhandler)
: Called to handle the [dataavailable](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#eventdef-mediarecorder-dataavailable) event. The [`Blob`](https://www.w3.org/TR/FileAPI/#dfn-Blob) of recorded data is contained in this event and can be accessed via its [`data`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-blobevent-data) attribute.

`onpause`,  of type [EventHandler](https://html.spec.whatwg.org/multipage/webappapis.html#eventhandler)
: Called to handle the [pause](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#eventdef-mediarecorder-pause) event.

`onresume`,  of type [EventHandler](https://html.spec.whatwg.org/multipage/webappapis.html#eventhandler)
: Called to handle the [resume](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#eventdef-mediarecorder-resume) event.

`onerror`,  of type [EventHandler](https://html.spec.whatwg.org/multipage/webappapis.html#eventhandler)
: Called to handle an [`ErrorEvent`](https://html.spec.whatwg.org/multipage/webappapis.html#errorevent).

`videoBitsPerSecond`,  of type [unsigned long](https://webidl.spec.whatwg.org/#idl-unsigned-long), readonly
: The target bitrate used to encode video tracks.

`audioBitsPerSecond`,  of type [unsigned long](https://webidl.spec.whatwg.org/#idl-unsigned-long), readonly
: The target bitrate used to encode audio tracks.

`audioBitrateMode`,  of type [BitrateMode](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#enumdef-bitratemode), readonly
: The [`BitrateMode`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#enumdef-bitratemode) used to encode audio tracks.

### 2.3. Methods {#mediarecorder-methods}

For historical reasons, the following methods alter [`state`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-state) synchronously and fire events asynchronously.

`start(optional unsigned long timeslice)`

: When a [`MediaRecorder`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#mediarecorder) object's [`start()`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-start) method is invoked, the UA MUST run the following steps:

  1.  Let `recorder` be the [`MediaRecorder`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#mediarecorder) object on which the method was invoked.

  2.  Let `timeslice` be the method's first argument, if provided, or `undefined`.

  3.  Let `stream` be the value of `recorder`'s [`stream`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-stream) attribute.

  4.  Let `tracks` be the set of [`live`](https://www.w3.org/TR/mediacapture-streams/#idl-def-MediaStreamTrackState.live) tracks in `stream`'s [track set](https://www.w3.org/TR/mediacapture-streams/#dfn-track-set).

  5.  If the value of `recorder`'s [`state`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-state) attribute is not [`inactive`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-recordingstate-inactive), throw an [`InvalidStateError`](https://webidl.spec.whatwg.org/#invalidstateerror) [`DOMException`](https://webidl.spec.whatwg.org/#idl-DOMException) and abort these steps.

  6.  If the [isolation properties](https://www.w3.org/TR/webrtc-identity/#isolated-media-streams) of `stream` disallow access from `recorder`, throw a [`SecurityError`](https://webidl.spec.whatwg.org/#securityerror) [`DOMException`](https://webidl.spec.whatwg.org/#idl-DOMException) and abort these steps.

  7.  If `stream` is [inactive](https://www.w3.org/TR/mediacapture-streams/#stream-inactive), throw a [`NotSupportedError`](https://webidl.spec.whatwg.org/#notsupportederror) [`DOMException`](https://webidl.spec.whatwg.org/#idl-DOMException) and abort these steps.

  8.  If the [\[\[ConstrainedMimeType\]\]](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#constrainedmimetype) slot specifies a media type, container, or codec, then constrain the configuration of `recorder` to the media type, container, and codec specified in the [\[\[ConstrainedMimeType\]\]](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#constrainedmimetype) slot.

  9.  If `recorder`'s [\[\[ConstrainedBitsPerSecond\]\]](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#constrainedbitspersecond) slot is not `null`, set `recorder`'s [`videoBitsPerSecond`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-videobitspersecond) and [`audioBitsPerSecond`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-audiobitspersecond) attributes to values the User Agent deems reasonable for the respective media types, for recording all tracks in `tracks`, such that the sum of [`videoBitsPerSecond`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-videobitspersecond) and [`audioBitsPerSecond`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-audiobitspersecond) is close to the value of `recorder`'s [\[\[ConstrainedBitsPerSecond\]\]](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#constrainedbitspersecond) slot.

  10. Let `videoBitrate` be the value of `recorder`'s [`videoBitsPerSecond`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-videobitspersecond) attribute, and constrain the configuration of `recorder` to target an aggregate bitrate of `videoBitrate` bits per second for all video tracks `recorder` will be recording. `videoBitrate` is a hint for the encoder and the value might be surpassed, not achieved, or only be achieved over a long period of time.

  11. Let `audioBitrate` be the value of `recorder`'s [`audioBitsPerSecond`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-audiobitspersecond) attribute, and constrain the configuration of `recorder` to target an aggregate bitrate of `audioBitrate` bits per second for all audio tracks `recorder` will be recording. `audioBitrate` is a hint for the encoder and the value might be surpassed, not achieved, or only be achieved over a long period of time.

  12. Let `videoKeyFrameIntervalDuration` be `recorder`.[\[\[VideoKeyFrameIntervalDuration\]\]](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#videokeyframeintervalduration), and let `videoKeyFrameIntervalCount` be `recorder`.[\[\[VideoKeyFrameIntervalCount\]\]](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#videokeyframeintervalcount). The UA SHOULD constrain the configuration of `recorder` so that the video encoder follows the below rules:

      - If `videoKeyFrameIntervalDuration` is not `null` and `videoKeyFrameIntervalCount` is `null`, the video encoder produces a keyframe on the first frame arriving after `videoKeyFrameIntervalDuration` milliseconds elapsed since the last key frame.
      - If `videoKeyFrameIntervalCount` is not `null` and `videoKeyFrameIntervalDuration` is `null`, the video encoder produces a keyframe on the first frame arriving after `videoKeyFrameIntervalCount` frames passed since the last key frame.
      - If both `videoKeyFrameIntervalDuration` and `videoKeyFrameIntervalCount` are not `null`, then throw a [`NotSupportedError`](https://webidl.spec.whatwg.org/#notsupportederror) [`DOMException`](https://webidl.spec.whatwg.org/#idl-DOMException) and abort these steps.
      - If both `videoKeyFrameIntervalDuration` and `videoKeyFrameIntervalCount` are `null`, the User Agent may emit key frames as it deems fit.

      Note that encoders will sometimes make independent decisions about when to emit key frames.

  13. Constrain the configuration of `recorder` to encode using the [`BitrateMode`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#enumdef-bitratemode) specified by the value of `recorder`'s [`audioBitrateMode`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-audiobitratemode) attribute for all audio tracks `recorder` will be recording.

  14. For each track in `tracks`, if the User Agent cannot record the track using the current configuration, then throw a [`NotSupportedError`](https://webidl.spec.whatwg.org/#notsupportederror) [`DOMException`](https://webidl.spec.whatwg.org/#idl-DOMException) and abort these steps.

  15. Set `recorder`'s [`state`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-state) to [`recording`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-recordingstate-recording), and run the following steps [in parallel](https://html.spec.whatwg.org/multipage/infrastructure.html#in-parallel):
      1.  If the container and codecs to use for the recording have not yet been fully specified, the User Agent specifies them in `recorder`'s current configuration. The User Agent MAY take the sources of the tracks in `tracks` into account when deciding which container and codecs to use.
          By looking at the sources of the tracks in `tracks` when recording starts, the User Agent could choose a configuration that avoids re-encoding track content. For example, if the MediaStreamTrack is a remote track sourced from an RTCPeerConnection, the User Agent could pick the same codec as is used for the MediaStreamTrack's RTP stream, should it be known. However, if the codec of the RTP stream changes while recording, the User Agent has to be prepared to re-encode it to avoid interruptions.

      2.  If the User Agent does not support the specified combination of media type/subtype, codecs and container, then it MUST abort the remaining steps and queue a task, using the DOM manipulation task source, that runs the following steps:
          1.  [Inactivate the recorder](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#abstract-opdef-inactivate-the-recorder) with `recorder`.
          2.  [Fire an error event](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#fire-an-error-event) named [`NotSupportedError`](https://webidl.spec.whatwg.org/#notsupportederror) at `recorder`.
          3.  [Fire an event](https://dom.spec.whatwg.org/#concept-event-fire) named [stop](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#eventdef-mediarecorder-stop) at `recorder`.

      3.  Start recording all tracks in `tracks` using the `recorder`'s current configuration and gather the data into a [`Blob`](https://www.w3.org/TR/FileAPI/#dfn-Blob) `blob`. Queue a task, using the DOM manipulation task source, to run the following steps:
          1.  Let `extendedMimeType` be the value of `recorder`'s [\[\[ConstrainedMimeType\]\]](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#constrainedmimetype) slot.
          2.  Modify `extendedMimeType` by adding media type, subtype and codecs parameter reflecting the configuration used by the MediaRecorder to record all tracks in `tracks`, if not already present. This MAY include the profiles parameter [\[RFC6381\]](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#biblio-rfc6381 "The 'Codecs' and 'Profiles' Parameters for "Bucket" Media Types") or further codec-specific parameters.
          3.  Set `recorder`'s [`mimeType`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-mimetype) attribute to `extendedMimeType`.
          4.  [Fire an event](https://dom.spec.whatwg.org/#concept-event-fire) named [start](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#eventdef-mediarecorder-start) at `recorder`.

      4.  If at any point `stream`'s [isolation properties](https://www.w3.org/TR/webrtc-identity/#isolated-media-streams) change so that [`MediaRecorder`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#mediarecorder) is no longer allowed access to it, the UA MUST stop gathering data, discard any data that it has gathered, and queue a task, using the DOM manipulation task source, that runs the following steps:
          1.  [Inactivate the recorder](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#abstract-opdef-inactivate-the-recorder) with `recorder`.
          2.  [Fire an error event](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#fire-an-error-event) named [`SecurityError`](https://webidl.spec.whatwg.org/#securityerror) at `recorder`.
          3.  [Fire a blob event](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#fire-a-blob-event) named [dataavailable](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#eventdef-mediarecorder-dataavailable) at `recorder` with `blob`.
          4.  [Fire an event](https://dom.spec.whatwg.org/#concept-event-fire) named [stop](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#eventdef-mediarecorder-stop) at `recorder`.

      5.  If at any point, a track is added to or removed from `stream`'s [track set](https://www.w3.org/TR/mediacapture-streams/#dfn-track-set), the UA MUST stop gathering data, and queue a task, using the DOM manipulation task source, that runs the following steps:
          1.  [Inactivate the recorder](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#abstract-opdef-inactivate-the-recorder) with `recorder`.
          2.  [Fire an error event](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#fire-an-error-event) named [`InvalidModificationError`](https://webidl.spec.whatwg.org/#invalidmodificationerror) at `recorder`.
          3.  [Fire a blob event](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#fire-a-blob-event) named [dataavailable](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#eventdef-mediarecorder-dataavailable) at `recorder` with `blob`.
          4.  [Fire an event](https://dom.spec.whatwg.org/#concept-event-fire) named [stop](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#eventdef-mediarecorder-stop) at `recorder`.

      6.  If the UA at any point is unable to continue gathering data for reasons other than [isolation properties](https://www.w3.org/TR/webrtc-identity/#isolated-media-streams) or `stream`'s [track set](https://www.w3.org/TR/mediacapture-streams/#dfn-track-set), it MUST stop gathering data, and queue a task, using the DOM manipulation task source, that runs the following steps:
          1.  [Inactivate the recorder](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#abstract-opdef-inactivate-the-recorder) with `recorder`.
          2.  [Fire an error event](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#fire-an-error-event) named [`UnknownError`](https://webidl.spec.whatwg.org/#unknownerror) at `recorder`.
          3.  [Fire a blob event](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#fire-a-blob-event) named [dataavailable](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#eventdef-mediarecorder-dataavailable) at `recorder` with `blob`.
          4.  [Fire an event](https://dom.spec.whatwg.org/#concept-event-fire) named [stop](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#eventdef-mediarecorder-stop) at `recorder`.

      7.  If `timeslice` is not `undefined`, then once a minimum of `timeslice` milliseconds of data have been collected, or some minimum time slice imposed by the UA, whichever is greater, start gathering data into a new [`Blob`](https://www.w3.org/TR/FileAPI/#dfn-Blob) `blob`, and queue a task, using the DOM manipulation task source, that [fires a blob event](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#fire-a-blob-event) named [dataavailable](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#eventdef-mediarecorder-dataavailable) at `recorder` with `blob`.

          Note that an `undefined` value of `timeslice` will be understood as the largest `unsigned long` value.

      8.  If all recorded tracks become [`ended`](https://www.w3.org/TR/mediacapture-streams/#idl-def-MediaStreamTrackState.ended), then stop gathering data, and queue a task, using the DOM manipulation task source, that runs the following steps:
          1.  [Inactivate the recorder](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#abstract-opdef-inactivate-the-recorder) with `recorder`.
          2.  [Fire a blob event](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#fire-a-blob-event) named [dataavailable](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#eventdef-mediarecorder-dataavailable) at `recorder` with `blob`.
          3.  [Fire an event](https://dom.spec.whatwg.org/#concept-event-fire) named [stop](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#eventdef-mediarecorder-stop) at `recorder`.

  Note that [`stop()`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-stop), [`requestData()`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-requestdata), and [`pause()`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-pause) also affect the recording behavior.

  The UA MUST record [`stream`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-stream) in such a way that the original Tracks can be retrieved at playback time. When multiple [`Blob`](https://www.w3.org/TR/FileAPI/#dfn-Blob)s are returned (because of [`timeslice`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-start-timeslice-timeslice) or [`requestData()`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-requestdata)), the individual Blobs need not be playable, but the combination of all the Blobs from a completed recording MUST be playable.

  If any Track within the [`MediaStream`](https://www.w3.org/TR/mediacapture-streams/#dom-mediastream) is [`muted`](https://www.w3.org/TR/mediacapture-streams/#dom-mediastreamtrack-muted) or not [`enabled`](https://www.w3.org/TR/mediacapture-streams/#dom-mediastreamtrack-enabled) at any time, the UA will only record black frames or silence since that is the content produced by the Track.

  The Inactivate the recorder algorithm given a `recorder`, is as follows:

  1.  Set `recorder`'s [`mimeType`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-mimetype) attribute to the value of the [\[\[ConstrainedMimeType\]\]](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#constrainedmimetype) slot.
  2.  Set `recorder`'s [`state`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-state) attribute to [`inactive`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-recordingstate-inactive).
  3.  If `recorder`'s [\[\[ConstrainedBitsPerSecond\]\]](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#constrainedbitspersecond) slot is not `undefined`, set `recorder`'s [`videoBitsPerSecond`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-videobitspersecond) and [`audioBitsPerSecond`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-audiobitspersecond) attributes to values the User Agent deems reasonable for the respective media types, such that the sum of [`videoBitsPerSecond`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-videobitspersecond) and [`audioBitsPerSecond`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-audiobitspersecond) is close to the value of `recorder`'s [\[\[ConstrainedBitsPerSecond\]\]](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#constrainedbitspersecond) slot.

`stop()`
: When a [`MediaRecorder`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#mediarecorder) object's [`stop()`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-stop) method is invoked, the UA MUST run the following steps:
  1.  Let `recorder` be the [`MediaRecorder`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#mediarecorder) object on which the method was invoked.
  2.  If `recorder`'s [`state`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-state) attribute is [`inactive`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-recordingstate-inactive), abort these steps.
  3.  [Inactivate the recorder](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#abstract-opdef-inactivate-the-recorder) with `recorder`.
  4.  Queue a task, using the DOM manipulation task source, that runs the following steps:
      1.  Stop gathering data.
      2.  Let `blob` be the Blob of collected data so far, then [fire a blob event](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#fire-a-blob-event) named [dataavailable](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#eventdef-mediarecorder-dataavailable) at `recorder` with `blob`.
      3.  [Fire an event](https://dom.spec.whatwg.org/#concept-event-fire) named [stop](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#eventdef-mediarecorder-stop) at `recorder`.
  5.  return `undefined`.

`pause()`
: When a [`MediaRecorder`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#mediarecorder) object's [`pause()`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-pause) method is invoked, the UA MUST run the following steps:
  1.  If [`state`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-state) is [`inactive`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-recordingstate-inactive), throw an [`InvalidStateError`](https://webidl.spec.whatwg.org/#invalidstateerror) [`DOMException`](https://webidl.spec.whatwg.org/#idl-DOMException) and abort these steps.
  2.  If [`state`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-state) is [`paused`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-recordingstate-paused), abort these steps.
  3.  Set [`state`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-state) to [`paused`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-recordingstate-paused), and queue a task, using the DOM manipulation task source, that runs the following steps:
      1.  Stop gathering data into `blob` (but keep it available so that recording can be resumed in the future).
      2.  Let `target` be the MediaRecorder context object. [Fire an event](https://dom.spec.whatwg.org/#concept-event-fire) named [pause](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#eventdef-mediarecorder-pause) at `target`.
  4.  return `undefined`.

`resume()`
: When a [`MediaRecorder`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#mediarecorder) object's [`resume()`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-resume) method is invoked, the UA MUST run the following steps:
  1.  If [`state`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-state) is [`inactive`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-recordingstate-inactive), throw an [`InvalidStateError`](https://webidl.spec.whatwg.org/#invalidstateerror) [`DOMException`](https://webidl.spec.whatwg.org/#idl-DOMException) and abort these steps.
  2.  If [`state`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-state) is [`recording`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-recordingstate-recording), abort these steps.
  3.  Set [`state`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-state) to [`recording`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-recordingstate-recording), and queue a task, using the DOM manipulation task source, that runs the following steps:
      1.  Resume (or continue) gathering data into the current `blob`.
      2.  Let `target` be the MediaRecorder context object. [Fire an event](https://dom.spec.whatwg.org/#concept-event-fire) named [resume](https://www.w3.org/TR/webdriver-bidi/#resume) at `target`.
  4.  return `undefined`.

`requestData()`
: When a [`MediaRecorder`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#mediarecorder) object's [`requestData()`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-requestdata) method is invoked, the UA MUST run the following steps:
  1.  If [`state`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-state) is [`inactive`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-recordingstate-inactive) throw an [`InvalidStateError`](https://webidl.spec.whatwg.org/#invalidstateerror) [`DOMException`](https://webidl.spec.whatwg.org/#idl-DOMException) and terminate these steps. Otherwise the UA MUST queue a task, using the DOM manipulation task source, that runs the following steps:
      1.  Let `blob` be the [`Blob`](https://www.w3.org/TR/FileAPI/#dfn-Blob) of collected data so far and let `target` be the [`MediaRecorder`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#mediarecorder) context object, then [fire a blob event](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#fire-a-blob-event) named [dataavailable](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#eventdef-mediarecorder-dataavailable) at `target` with `blob`. (Note that `blob` will be empty if no data has been gathered yet.)
      2.  Create a new Blob and gather subsequent data into it.
  2.  return `undefined`.

`isTypeSupported(DOMString type) `
: This method is deprecated; it exists for legacy compatibility reasons only. The list of synchronously exposed codec identifiers is: `"vp8"`, `"vp9"`, `"h264"` aka `"avc1"`, `"av1"` aka `"av01"`, `"hvc1"`, `"hev1"`, `"avc1"`, `"avc3"`, `"opus"`, and `"pcm"`.
  Due to the difficulty of detecting hardware support synchronously, precise answers can be timing dependent. Users are expected to discover specific profile levels and newer codecs through [`MediaCapabilities`](https://www.w3.org/TR/media-capabilities/#mediacapabilities) instead:
  ``` text
  const {supported} = await navigator.mediaCapabilities.encodingInfo({
    type: "record",
    video: {
      contentType: "video/webm;codecs=av01.0.19M.08",
      width: 640,
      height: 480,
      framerate: 30,
      bitrate: 300000,
    }
  });
  ```
: Check to see whether a [`MediaRecorder`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#mediarecorder) can record in a specified MIME type. If true is returned from this method, it only indicates that the [`MediaRecorder`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#mediarecorder) implementation is capable of recording [`Blob`](https://www.w3.org/TR/FileAPI/#dfn-Blob) objects for the specified MIME type. Recording may still fail if sufficient resources are not available to support the concrete media encoding. When this method is invoked, the User Agent must return the result of [is type supported](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#abstract-opdef-is-type-supported), with the method's first argument and the value false.
: The is type supported algorithm, given a `type` and a boolean `deferNewerCodecsCheck`, consists of the following steps.
  1.  If `type` is an empty string, then return true (note that this case is essentially equivalent to leaving up to the UA the choice of both container and codecs).
  2.  If `type` is not a valid MIME type string, then return false.
  3.  If the MediaRecorder does not support the combination of media type/subtype, and container specified in `type` then return false.
  4.  Let `codecStrings` be the [list](https://infra.spec.whatwg.org/#list) result of [strictly splitting](https://infra.spec.whatwg.org/#strictly-split) on `","` the string after `codecs=` if present in `type`, or an empty [list](https://infra.spec.whatwg.org/#list) otherwise.
  5.  If `codecStrings` contains more than one audio codec or more than one video codec, then return false.
  6.  Let `codecIdentifiers` be an empty [list](https://infra.spec.whatwg.org/#list).
  7.  For each `codecString` in `codecStrings`, run the following steps:
      1.  Let `codecIdentifier` be the [ASCII lowercase](https://infra.spec.whatwg.org/#ascii-lowercase) of the first part of [strictly splitting](https://infra.spec.whatwg.org/#strictly-split) `codecString` on `"."`.
      2.  [Append](https://infra.spec.whatwg.org/#list-append) `codecIdentifier` to `codecIdentifiers`.

      The remainder of this algorithm only tests against the identifier part of the codec specifier (e.g. `"av01"`), ignoring any part after a period (e.g. `"av01.0.19M.08"`).
  8.  For each `codecIdentifier` in `codecIdentifiers` that [is synchronously exposed](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#abstract-opdef-is-synchronously-exposed), run the following step:
      1.  If the MediaRecorder does not support `codecIdentifier` in combination with the media type/subtype and container specified in `type`, then return false.
  9.  If any `codecIdentifier` in `codecIdentifiers` is not [synchronously exposed](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#abstract-opdef-is-synchronously-exposed), then return `deferNewerCodecsCheck`.
  10. Return true.
: The is synchronously exposed algorithm, given a `codecIdentifier`, consists of the following steps:
  1.  Return true if any item in the [list of synchronously exposed codec identifiers](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#list-of-synchronously-exposed-codec-identifiers) is an exact match for `codecIdentifier`, otherwise false.

### 2.4. Data handling

To fire a blob event with a [`Blob`](https://www.w3.org/TR/FileAPI/#dfn-Blob) `blob` means to [fire an event](https://dom.spec.whatwg.org/#concept-event-fire) at `target` using a [`BlobEvent`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#blobevent) with its [`data`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-blobevent-data) attribute initialized to `blob`.

Usually `blob` will be the data gathered by the UA after the last transition to [`recording`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-recordingstate-recording) [`state`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-state).

### 2.5. MediaRecorderOptions {#mediarecorderoptions-section}

``` webidl
dictionary MediaRecorderOptions {
  DOMString mimeType = "";
  unsigned long audioBitsPerSecond;
  unsigned long videoBitsPerSecond;
  unsigned long bitsPerSecond;
  BitrateMode audioBitrateMode = "variable";
  DOMHighResTimeStamp videoKeyFrameIntervalDuration;
  unsigned long videoKeyFrameIntervalCount;
};
```

#### 2.5.1. Members {#mediarecorderoptions-members}

`mimeType`,  of type [DOMString](https://webidl.spec.whatwg.org/#idl-DOMString), defaulting to `""`
: The container and codec format(s) [\[RFC2046\]](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#biblio-rfc2046 "Multipurpose Internet Mail Extensions (MIME) Part Two: Media Types") for the recording, which may include any parameters that are defined for the format.
  [`mimeType`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorderoptions-mimetype) specifies the media type and container format for the recording via a type/subtype combination, with the codecs and/or profiles parameters [\[RFC6381\]](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#biblio-rfc6381 "The 'Codecs' and 'Profiles' Parameters for "Bucket" Media Types") specified where ambiguity might arise. Individual codecs might have further optional or mandatory specific parameters.

`audioBitsPerSecond`,  of type [unsigned long](https://webidl.spec.whatwg.org/#idl-unsigned-long)
: Aggregate target bits per second for encoding of the Audio track(s), if any.

`videoBitsPerSecond`,  of type [unsigned long](https://webidl.spec.whatwg.org/#idl-unsigned-long)
: Aggregate target bits per second for encoding of the Video track(s), if any.

`bitsPerSecond`,  of type [unsigned long](https://webidl.spec.whatwg.org/#idl-unsigned-long)
: Aggregate target bits per second for encoding of all Video and Audio Track(s) present. This member overrides either [`audioBitsPerSecond`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorderoptions-audiobitspersecond) or [`videoBitsPerSecond`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorderoptions-videobitspersecond) if present, and might be distributed among the present track encoders as the UA sees fit.

`audioBitrateMode`,  of type [BitrateMode](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#enumdef-bitratemode), defaulting to `"variable"`
: Specifes the [`BitrateMode`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#enumdef-bitratemode) that should be used to encode the Audio track(s).

`videoKeyFrameIntervalDuration`,  of type [DOMHighResTimeStamp](https://www.w3.org/TR/hr-time-3/#typedefdef-domhighrestimestamp)
: Specifies the nominal interval in time between key frames in the encoded video stream. The UA controls key frame generation considering this dictionary member as well as [`videoKeyFrameIntervalCount`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorderoptions-videokeyframeintervalcount).

`videoKeyFrameIntervalCount`,  of type [unsigned long](https://webidl.spec.whatwg.org/#idl-unsigned-long)
: Specifies the interval in number of frames between key frames in the encoded video stream. The UA controls key frame generation considering this dictionary member as well as [`videoKeyFrameIntervalDuration`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorderoptions-videokeyframeintervalduration).

### 2.6. BitrateMode

``` webidl
enum BitrateMode {
  "constant",
  "variable"
};
```

#### 2.6.1. Values {#bitratemode-values}

`constant`
: Encode at a constant bitrate.

`variable`
: Encode using a variable bitrate, allowing more space to be used for complex signals and less space for less complex signals.

### 2.7. RecordingState

``` webidl
enum RecordingState {
  "inactive",
  "recording",
  "paused"
};
```

#### 2.7.1. Values {#recordingstate-values}

`inactive`
: Recording is not occuring: Either it has not been started or it has been stopped.

`recording`
: Recording has been started and the UA is capturing data.

`paused`
: Recording has been started, then paused, and not yet stopped or resumed.

## 3. Blob Event {#blobevent-section}

``` webidl
[Exposed=Window]
interface BlobEvent : Event {
  constructor(DOMString type, BlobEventInit eventInitDict);
  [SameObject] readonly attribute Blob data;
  readonly attribute DOMHighResTimeStamp timecode;
};
```

### 3.1. Constructors {#blobevent-constructor}

`BlobEvent(DOMString type, BlobEventInit eventInitDict)`

: 

### 3.2. Attributes {#blobevent-attributes}

`data`,  of type [Blob](https://www.w3.org/TR/FileAPI/#dfn-Blob), readonly
: The encoded [`Blob`](https://www.w3.org/TR/FileAPI/#dfn-Blob) whose [`type`](https://www.w3.org/TR/FileAPI/#dfn-type) attribute indicates the encoding of the blob data.

`timecode`,  of type [DOMHighResTimeStamp](https://www.w3.org/TR/hr-time-3/#typedefdef-domhighrestimestamp), readonly
: For a MediaRecorder instance, the [`timecode`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-blobevent-timecode) in the first produced [`BlobEvent`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#blobevent) MUST contain 0. Subsequent [`BlobEvent`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#blobevent)'s [`timecode`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-blobevent-timecode) contain the difference of the timestamp of creation of the first chunk in said [`BlobEvent`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#blobevent) and the timestamp of the first chunk of the first produced [`BlobEvent`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#blobevent), as [`DOMHighResTimeStamp`](https://www.w3.org/TR/hr-time-3/#typedefdef-domhighrestimestamp) [\[HR-TIME\]](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#biblio-hr-time "High Resolution Time").

### 3.3. BlobEventInit

``` webidl
dictionary BlobEventInit : EventInit {
  required Blob data;
  DOMHighResTimeStamp timecode;
};
```

#### 3.3.1. Members {#blobeventinit-members}

`data`,  of type [Blob](https://www.w3.org/TR/FileAPI/#dfn-Blob)
: A [`Blob`](https://www.w3.org/TR/FileAPI/#dfn-Blob) object containing the data to deliver via [`BlobEvent`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#blobevent).

`timecode`,  of type [DOMHighResTimeStamp](https://www.w3.org/TR/hr-time-3/#typedefdef-domhighrestimestamp)
: The timecode to be used in initializing [`BlobEvent`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#blobevent).

## 4. Error handling

### 4.1. General principles {#error-handling-principles}

*This section is non-normative.*

The UA will throw a [`DOMException`](https://webidl.spec.whatwg.org/#idl-DOMException) when the error can be detected at the time that the call is made. In all other cases the UA will [fire an error event](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#fire-an-error-event). If recording has been started and not yet stopped when the error occurs, let `blob` be the [`Blob`](https://www.w3.org/TR/FileAPI/#dfn-Blob) of collected data so far; after raising the error, the UA will [fire a dataavailable event](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#fire-a-blob-event) with `blob`; immediately after the UA will then [fire an event](https://dom.spec.whatwg.org/#concept-event-fire) named [stop](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#eventdef-mediarecorder-stop). The UA may set platform-specific limits, such as those for the minimum and maximum [`Blob`](https://www.w3.org/TR/FileAPI/#dfn-Blob) size that it will support, or the number of [`MediaStreamTrack`](https://www.w3.org/TR/mediacapture-streams/#dom-mediastreamtrack)s it will record at once. It will signal a fatal error if these limits are exceeded.

### 4.2. Error events {#errorevent-section}

To fire an error event means to [fire an event](https://dom.spec.whatwg.org/#concept-event-fire) using [`ErrorEvent`](https://html.spec.whatwg.org/multipage/webappapis.html#errorevent) as `eventConstructor`.

### 4.3. Exception Summary

Each of the exceptions defined in this document is a [`DOMException`](https://webidl.spec.whatwg.org/#idl-DOMException) with a specific type.

| Name | Description |
|----|----|
| [`InvalidStateError`](https://webidl.spec.whatwg.org/#invalidstateerror) | An operation was called on an object on which it is not allowed or at a time when it is not allowed, or if a request is made on a source object that has been deleted or removed. |
| [`NotSupportedError`](https://webidl.spec.whatwg.org/#notsupportederror) | An operation could not be performed because the MIME type was not supported or the set of tracks could not be recorded by the MIME type. User agents should provide as much additional information as possible in the `message` attribute. |
| [`SecurityError`](https://webidl.spec.whatwg.org/#securityerror) | The [isolation properties](https://www.w3.org/TR/webrtc-identity/#isolated-media-streams) of the [`MediaStream`](https://www.w3.org/TR/mediacapture-streams/#dom-mediastream) do not allow the MediaRecorder access to it. |
| [`InvalidModificationError`](https://webidl.spec.whatwg.org/#invalidmodificationerror) | The set of [`MediaStreamTrack`](https://www.w3.org/TR/mediacapture-streams/#dom-mediastreamtrack)s of the recoded [`MediaStream`](https://www.w3.org/TR/mediacapture-streams/#dom-mediastream) has changed, preventing any further recording. |

## 5. Event summary

The following additional events fire on [`MediaRecorder`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#mediarecorder) objects:

| Event name | Interface | [Fired](https://dom.spec.whatwg.org/#concept-event-fire) when\... |
|----|----|----|
| `start` | [`Event`](https://dom.spec.whatwg.org/#event) | The UA has started recording data from the MediaStream. |
| `stop` | [`Event`](https://dom.spec.whatwg.org/#event) | The UA has stopped recording data from the MediaStream. |
| `dataavailable` | [`BlobEvent`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#blobevent) | The UA generates this event to return data to the application. The [`data`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-blobevent-data) attribute of this event contains a [`Blob`](https://www.w3.org/TR/FileAPI/#dfn-Blob) of recorded data. |
| `pause` | [`Event`](https://dom.spec.whatwg.org/#event) | The UA has paused recording data from the MediaStream. |
| `resume` | [`Event`](https://dom.spec.whatwg.org/#event) | The UA has resumed recording data from the MediaStream. |
| `error` | [`ErrorEvent`](https://html.spec.whatwg.org/multipage/webappapis.html#errorevent) | An error has occurred, e.g. out of memory or a modification to the [`stream`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-stream) has occurred that makes it impossible to continue recording (e.g. a Track has been added to or removed from the said [`stream`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-stream) while recording is occurring). |

## 6. Privacy and Security Considerations {#privacy-and-security}

*This section is non-normative*.

Given that the source of data for [`MediaRecorder`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#mediarecorder) is always going to be a [`MediaStream`](https://www.w3.org/TR/mediacapture-streams/#dom-mediastream), a large part of the security is essentially offloaded onto the [\[GETUSERMEDIA\]](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#biblio-getusermedia "Media Capture and Streams") and its \"Privacy and Security Consideration\" Section. In particular, the source [`MediaStream`](https://www.w3.org/TR/mediacapture-streams/#dom-mediastream) is assumed to be coming from a [secure context](https://html.spec.whatwg.org/multipage/webappapis.html#secure-context).

### 6.1. Resource exhaustion

Video and audio encoding can consume a great deal of resources. A malicious website could try to block or bring down the UA by configuring too large a workload, e.g. encoding large frame resolutions and/or framerates.

[`MediaRecorder`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#mediarecorder) can be configured to hold on to the encoded data for a certain period of time upon [`start()`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-start) by means of the [`timeslice`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-start-timeslice-timeslice) parameter. Too large a time slice parameter can force the UA to buffer a large amount of data, causing jankiness and otherwise memory exhaustion.

UAs should take measures to avoid the encoding and buffering process from exhausting the resources.

### 6.2. Fingerprinting

[`MediaRecorder`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#mediarecorder) provides information regarding the supported video and audio MIME types via the [`isTypeSupported()`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-istypesupported) method. It will also select the most appropriate codec and bandwidth allocation combination when these are not defined in the [`MediaRecorderOptions`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dictdef-mediarecorderoptions), and make this information available via the [`type`](https://www.w3.org/TR/FileAPI/#dfn-type) attribute of the `event`'s `data` received in [`ondataavailable`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-ondataavailable). It will also try to honour the [`MediaRecorderOptions`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dictdef-mediarecorderoptions) if specified.

A malicious website could try to use this information for [active fingerprinting](https://www.w3.org/TR/fingerprinting-guidance/#dfn-active-fingerprinting) in a number of ways, e.g. it might try to

- Infer the device and hardware characteristics or determine the operating system vendor and/or version differences by means of identifying the user agent capabilities: a UA might provide use of a certain codec and/or hardware encoding accelerator only on a given platform (or generation thereof), or those might have a resolution/frame rate limit, making it vulnerable to fingerprinting.

- Infer any of the above by statistical measurements of system performance: e.g. the UA might provide different by-default bandwidth allocations depending on the hardware capabilities, or the UA could try measuring the system load when encoding different resolutions of certain input vectors.

The UAs should take measures to mitigate this [fingerprinting surface](https://www.w3.org/TR/fingerprinting-guidance/#dfn-fingerprinting-surface) increase by e.g. implementing broad support for a given codec or MIME type and not making it dependent on e.g. architecture or hardware revisions nor OS/ version support, to prevent device/hardware characteristics inference through browser functionality. The UA should also take steps for making the default values that limit the amount and identifiability of the UA capabilities.

## 7. Examples

Slightly modified versions of these examples can be found in e.g. [this codepen collection](https://codepen.io/collection/XjkNbN/).

### 7.1. Check for [`MediaRecorder`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#mediarecorder) and content types {#example1}

This example checks if the implementation supports a few popular codec/container combinations.

The following example can also be found in e.g. [this codepen](https://codepen.io/miguelao/pen/edqNab?editors=0010) with minimal modifications.

``` text
if (window.MediaRecorder == undefined) {
  console.error('MediaRecorder not supported, boo');
} else {
  var contentTypes = ["video/webm",
                      "video/webm;codecs=vp8",
                      "video/x-matroska;codecs=avc1",
                      "audio/webm",
                      "video/mp4;codecs=avc1",
                      "video/invalid"];
  contentTypes.forEach(contentType => {
    console.log(contentType + ' is '
        + (MediaRecorder.isTypeSupported(contentType) ?
            'supported' : 'NOT supported '));
  });
}
```

### 7.2. Recording webcam video and audio {#example2}

This example captures an video+audio [`MediaStream`](https://www.w3.org/TR/mediacapture-streams/#dom-mediastream) using [`getUserMedia()`](https://www.w3.org/TR/mediacapture-streams/#dom-mediadevices-getusermedia), plugs it into a `<video>` tag and tries to record it, retrieving the recorded chunks via the [`ondataavailable`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-ondataavailable) event. Note that the recording will go on forever until either MediaRecorder is [`stop()`](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-stop)ed or all the [`MediaStreamTrack`](https://www.w3.org/TR/mediacapture-streams/#dom-mediastreamtrack)s of the recorded [`MediaStream`](https://www.w3.org/TR/mediacapture-streams/#dom-mediastream) are [`ended`](https://www.w3.org/TR/mediacapture-streams/#idl-def-MediaStreamTrackState.ended).

The following example can also be found in e.g. [this codepen](https://codepen.io/miguelao/pen/wzVMJb?editors=0010) with minimal modifications.

``` text
<html>
<body>
<video autoplay/>
<script>
  var recordedChunks = [];

  function gotMedia(stream) {
    // |video| shows a live view of the captured MediaStream.
    var video = document.querySelector('video');
    video.src = URL.createObjectURL(stream);

    var recorder = null;
    try {
      recorder = new MediaRecorder(stream, {mimeType: "video/webm"});
    } catch (e) {
      console.error('Exception while creating MediaRecorder: ' + e);
      return;
    }

    recorder.ondataavailable = (event) => {
      console.log(' Recorded chunk of size ' + event.data.size + "B");
      recordedChunks.push(event.data);
    };

    recorder.start(100);
  }

  navigator.mediaDevices.getUserMedia({video: true, audio: true})
      .then(gotMedia)
      .catch(e => { console.error('getUserMedia() failed: ' + e); });
</script>
</body>
</html>
```

The `recordedChunks` can be saved to a file using e.g. the function `download()` in the [MediaRecorder Web Fundamentals article](https://developers.google.com/web/updates/2016/01/mediarecorder).

## Index

### Terms defined by this specification {#index-defined-here}

- audioBitrateMode
  - [attribute for MediaRecorder](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-audiobitratemode), in § 2.2
  - [dict-member for MediaRecorderOptions](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorderoptions-audiobitratemode), in § 2.5.1
- audioBitsPerSecond
  - [attribute for MediaRecorder](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-audiobitspersecond), in § 2.2
  - [dict-member for MediaRecorderOptions](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorderoptions-audiobitspersecond), in § 2.5.1
- [BitrateMode](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#enumdef-bitratemode), in § 2.6
- [bitsPerSecond](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorderoptions-bitspersecond), in § 2.5.1
- [BlobEvent](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#blobevent), in § 3
- [BlobEventInit](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dictdef-blobeventinit), in § 3.3
- [BlobEvent(type, eventInitDict)](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-blobevent-blobevent), in § 3.1
- [\"constant\"](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-bitratemode-constant), in § 2.6.1
- [constant](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-bitratemode-constant), in § 2.6.1
- [\[\[ConstrainedBitsPerSecond\]\]](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#constrainedbitspersecond), in § 2.1
- [\[\[ConstrainedMimeType\]\]](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#constrainedmimetype), in § 2.1
- [constructor(stream)](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-mediarecorder), in § 2.1
- [constructor(stream, options)](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-mediarecorder), in § 2.1
- [constructor(type, eventInitDict)](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-blobevent-blobevent), in § 3.1
- data
  - [attribute for BlobEvent](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-blobevent-data), in § 3.2
  - [dict-member for BlobEventInit](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-blobeventinit-data), in § 3.3.1
- [dataavailable](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#eventdef-mediarecorder-dataavailable), in § 5
- [error](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#eventdef-mediarecorder-error), in § 5
- [fire a blob event](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#fire-a-blob-event), in § 2.4
- [fire an error event](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#fire-an-error-event), in § 4.2
- [Inactivate the recorder](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#abstract-opdef-inactivate-the-recorder), in § 2.3
- [\"inactive\"](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-recordingstate-inactive), in § 2.7.1
- [inactive](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-recordingstate-inactive), in § 2.7.1
- [is synchronously exposed](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#abstract-opdef-is-synchronously-exposed), in § 2.3
- [is type supported](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#abstract-opdef-is-type-supported), in § 2.3
- [isTypeSupported(type)](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-istypesupported), in § 2.3
- [list of synchronously exposed codec identifiers](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#list-of-synchronously-exposed-codec-identifiers), in § 2.3
- [MediaRecorder](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#mediarecorder), in § 2
- [MediaRecorderOptions](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dictdef-mediarecorderoptions), in § 2.5
- [MediaRecorder(stream)](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-mediarecorder), in § 2.1
- [MediaRecorder(stream, options)](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-mediarecorder), in § 2.1
- mimeType
  - [attribute for MediaRecorder](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-mimetype), in § 2.2
  - [dict-member for MediaRecorderOptions](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorderoptions-mimetype), in § 2.5.1
- [ondataavailable](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-ondataavailable), in § 2.2
- [onerror](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-onerror), in § 2.2
- [onpause](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-onpause), in § 2.2
- [onresume](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-onresume), in § 2.2
- [onstart](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-onstart), in § 2.2
- [onstop](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-onstop), in § 2.2
- [pause](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#eventdef-mediarecorder-pause), in § 5
- [pause()](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-pause), in § 2.3
- [\"paused\"](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-recordingstate-paused), in § 2.7.1
- [paused](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-recordingstate-paused), in § 2.7.1
- [\"recording\"](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-recordingstate-recording), in § 2.7.1
- [recording](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-recordingstate-recording), in § 2.7.1
- [RecordingState](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#enumdef-recordingstate), in § 2.7
- [requestData()](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-requestdata), in § 2.3
- [resume](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#eventdef-mediarecorder-resume), in § 5
- [resume()](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-resume), in § 2.3
- [start](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#eventdef-mediarecorder-start), in § 5
- [start()](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-start), in § 2.3
- [start(timeslice)](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-start), in § 2.3
- [state](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-state), in § 2.2
- [stop](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#eventdef-mediarecorder-stop), in § 5
- [stop()](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-stop), in § 2.3
- [stream](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-stream), in § 2.2
- timecode
  - [attribute for BlobEvent](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-blobevent-timecode), in § 3.2
  - [dict-member for BlobEventInit](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-blobeventinit-timecode), in § 3.3.1
- [\"variable\"](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-bitratemode-variable), in § 2.6.1
- [variable](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-bitratemode-variable), in § 2.6.1
- videoBitsPerSecond
  - [attribute for MediaRecorder](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorder-videobitspersecond), in § 2.2
  - [dict-member for MediaRecorderOptions](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorderoptions-videobitspersecond), in § 2.5.1
- [\[\[VideoKeyFrameIntervalCount\]\]](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#videokeyframeintervalcount), in § 2.1
- [videoKeyFrameIntervalCount](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorderoptions-videokeyframeintervalcount), in § 2.5.1
- [\[\[VideoKeyFrameIntervalDuration\]\]](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#videokeyframeintervalduration), in § 2.1
- [videoKeyFrameIntervalDuration](https://www.w3.org/TR/2026/WD-mediastream-recording-20260316/#dom-mediarecorderoptions-videokeyframeintervalduration), in § 2.5.1

### Terms defined by reference {#index-defined-elsewhere}

- \[\] defines the following terms:
  - active fingerprinting
  - inactive
  - isolation properties
- \[DOM\] defines the following terms:
  - Event
  - EventInit
  - EventTarget
  - fire an event
- \[FileAPI\] defines the following terms:
  - Blob
  - type
- \[FINGERPRINTING-GUIDANCE\] defines the following terms:
  - fingerprinting surface
- \[GETUSERMEDIA\] defines the following terms:
  - MediaStream
  - MediaStreamTrack
  - enabled
  - ended
  - getUserMedia()
  - live
  - muted
  - track set
- \[HR-TIME\] defines the following terms:
  - DOMHighResTimeStamp
- \[HTML\] defines the following terms:
  - ErrorEvent
  - EventHandler
  - in parallel
  - secure context
- \[INFRA\] defines the following terms:
  - append
  - ASCII lowercase
  - list
  - strictly split
- \[MEDIA-CAPABILITIES\] defines the following terms:
  - MediaCapabilities
- \[WEBDRIVER-BIDI\] defines the following terms:
  - resume
- \[WEBIDL\] defines the following terms:
  - DOMException
  - DOMString
  - Exposed
  - InvalidModificationError
  - InvalidStateError
  - NotSupportedError
  - SameObject
  - SecurityError
  - UnknownError
  - boolean
  - undefined
  - unsigned long

## References

### Normative References {#normative}

\[DOM\]
: Anne van Kesteren. [DOM Standard](https://dom.spec.whatwg.org/). Living Standard. URL: <https://dom.spec.whatwg.org/>

\[FileAPI\]
: Marijn Kruisselbrink. [File API](https://www.w3.org/TR/FileAPI/). 3 December 2025. WD. URL: <https://www.w3.org/TR/FileAPI/>

\[FINGERPRINTING-GUIDANCE\]
: Nick Doty; Tom Ritter. [Mitigating Browser Fingerprinting in Web Specifications](https://www.w3.org/TR/fingerprinting-guidance/). 25 September 2025. NOTE. URL: <https://www.w3.org/TR/fingerprinting-guidance/>

\[GETUSERMEDIA\]
: Cullen Jennings; et al. [Media Capture and Streams](https://www.w3.org/TR/mediacapture-streams/). 9 October 2025. CRD. URL: <https://www.w3.org/TR/mediacapture-streams/>

\[HR-TIME\]
: Yoav Weiss. [High Resolution Time](https://www.w3.org/TR/hr-time-3/). 2 March 2026. WD. URL: <https://www.w3.org/TR/hr-time-3/>

\[HTML\]
: Anne van Kesteren; et al. [HTML Standard](https://html.spec.whatwg.org/multipage/). Living Standard. URL: <https://html.spec.whatwg.org/multipage/>

\[INFRA\]
: Anne van Kesteren; Domenic Denicola. [Infra Standard](https://infra.spec.whatwg.org/). Living Standard. URL: <https://infra.spec.whatwg.org/>

\[RFC2046\]
: N. Freed; N. Borenstein. [Multipurpose Internet Mail Extensions (MIME) Part Two: Media Types](https://www.rfc-editor.org/rfc/rfc2046). November 1996. Draft Standard. URL: <https://www.rfc-editor.org/rfc/rfc2046>

\[WEBDRIVER-BIDI\]
: James Graham; Alex Rudenko; Maksim Sadym. [WebDriver BiDi](https://www.w3.org/TR/webdriver-bidi/). 9 March 2026. WD. URL: <https://www.w3.org/TR/webdriver-bidi/>

\[WEBIDL\]
: Edgar Chen; Timothy Gu. [Web IDL Standard](https://webidl.spec.whatwg.org/). Living Standard. URL: <https://webidl.spec.whatwg.org/>

### Informative References {#informative}

\[MEDIA-CAPABILITIES\]
: Jean-Yves Avenard; Mark Foltz. [Media Capabilities](https://www.w3.org/TR/media-capabilities/). 16 March 2026. WD. URL: <https://www.w3.org/TR/media-capabilities/>

\[RFC6381\]
: R. Gellens; D. Singer; P. Frojdh. [The \'Codecs\' and \'Profiles\' Parameters for \"Bucket\" Media Types](https://www.rfc-editor.org/rfc/rfc6381). August 2011. Proposed Standard. URL: <https://www.rfc-editor.org/rfc/rfc6381>

## IDL Index

``` webidl
[Exposed=Window]
interface MediaRecorder : EventTarget {
  constructor(MediaStream stream, optional MediaRecorderOptions options = {});
  readonly attribute MediaStream stream;
  readonly attribute DOMString mimeType;
  readonly attribute RecordingState state;
  attribute EventHandler onstart;
  attribute EventHandler onstop;
  attribute EventHandler ondataavailable;
  attribute EventHandler onpause;
  attribute EventHandler onresume;
  attribute EventHandler onerror;
  readonly attribute unsigned long videoBitsPerSecond;
  readonly attribute unsigned long audioBitsPerSecond;
  readonly attribute BitrateMode audioBitrateMode;

  undefined start(optional unsigned long timeslice);
  undefined stop();
  undefined pause();
  undefined resume();
  undefined requestData();

  static boolean isTypeSupported(DOMString type);
};

dictionary MediaRecorderOptions {
  DOMString mimeType = "";
  unsigned long audioBitsPerSecond;
  unsigned long videoBitsPerSecond;
  unsigned long bitsPerSecond;
  BitrateMode audioBitrateMode = "variable";
  DOMHighResTimeStamp videoKeyFrameIntervalDuration;
  unsigned long videoKeyFrameIntervalCount;
};

enum BitrateMode {
  "constant",
  "variable"
};

enum RecordingState {
  "inactive",
  "recording",
  "paused"
};

[Exposed=Window]
interface BlobEvent : Event {
  constructor(DOMString type, BlobEventInit eventInitDict);
  [SameObject] readonly attribute Blob data;
  readonly attribute DOMHighResTimeStamp timecode;
};

dictionary BlobEventInit : EventInit {
  required Blob data;
  DOMHighResTimeStamp timecode;
};
```
