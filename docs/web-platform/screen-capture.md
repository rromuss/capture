---
source_url: "https://www.w3.org/TR/2026/WD-screen-capture-20260827/"
downloaded_on: "2026-11-28"
---

[[W3C](https://www.w3.org/StyleSheets/TR/2021/logos/W3C)](https://www.w3.org/)

# Screen Capture {#title}

> Local snapshot converted to Markdown.

[W3C Working Draft](https://www.w3.org/standards/types#WD) 27 August 2026

More details about this document

This version:
: <https://www.w3.org/TR/2026/WD-screen-capture-20260827/>

Latest published version:
: <https://www.w3.org/TR/screen-capture/>

Latest editor\'s draft:
: <https://w3c.github.io/mediacapture-screen-share/>

History:
: <https://www.w3.org/standards/history/screen-capture/>
: [Commit history](https://github.com/w3c/mediacapture-screen-share/commits/)

Editors:
: Jan-Ivar Bruaroey (Mozilla)
: Elad Alon (Google)

Former editors:
: Martin Thomson (Mozilla)
: Keith Griffin (Cisco)
: Suhas Nandakumar (Cisco)
: Henrik Boström (Google)

Feedback:
: [GitHub w3c/mediacapture-screen-share](https://github.com/w3c/mediacapture-screen-share/) ([pull requests](https://github.com/w3c/mediacapture-screen-share/pulls/), [new issue](https://github.com/w3c/mediacapture-screen-share/issues/new/choose), [open issues](https://github.com/w3c/mediacapture-screen-share/issues/))
: [public-webrtc@w3.org](mailto:public-webrtc@w3.org?subject=%5Bscreen-capture%5D%20YOUR%20TOPIC%20HERE) with subject line \[screen-capture\] *... message topic ...* ([archives](https://lists.w3.org/Archives/Public/public-webrtc))

Participate
: [Mailing list](https://lists.w3.org/Archives/Public/public-webrtc/)

[Copyright](https://www.w3.org/policies/#copyright) © 2015-2026 [World Wide Web Consortium](https://www.w3.org/). W3C^®^ [liability](https://www.w3.org/policies/#Legal_Disclaimer), [trademark](https://www.w3.org/policies/#W3C_Trademarks) and [permissive document license](https://www.w3.org/copyright/software-license-2023/ "W3C Software and Document Notice and License") rules apply.

------------------------------------------------------------------------

## Abstract

This document defines how a user\'s display, or parts thereof, can be used as the source of a media stream using [`getDisplayMedia`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-mediadevices-getdisplaymedia), an extension to the Media Capture API \[[GETUSERMEDIA](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#bib-getusermedia "Media Capture and Streams")\].

## Status of This Document

*This section describes the status of this document at the time of its publication. A list of current W3C publications and the latest revision of this technical report can be found in the [W3C standards and drafts index](https://www.w3.org/TR/).*

This document is not complete. It is subject to major changes and, while early experimentations are encouraged, it is therefore not intended for implementation.

This document was published by the [Web Real-Time Communications Working Group](https://www.w3.org/groups/wg/webrtc) as a Working Draft using the [Recommendation track](https://www.w3.org/policies/process/20250818/#recs-and-notes).

Publication as a Working Draft does not imply endorsement by W3C and its Members.

This is a draft document and may be updated, replaced, or obsoleted by other documents at any time. It is inappropriate to cite this document as other than a work in progress.

This document was produced by a group operating under the [W3C Patent Policy](https://www.w3.org/policies/patent-policy/). W3C maintains a [public list of any patent disclosures](https://www.w3.org/groups/wg/webrtc/ipr) made in connection with the deliverables of the group; that page also includes instructions for disclosing a patent. An individual who has actual knowledge of a patent that the individual believes contains [Essential Claim(s)](https://www.w3.org/policies/patent-policy/#def-essential) must disclose the information in accordance with [section 6 of the W3C Patent Policy](https://www.w3.org/policies/patent-policy/#sec-Disclosure).

This document is governed by the [18 August 2025 W3C Process Document](https://www.w3.org/policies/process/20250818/).

## Table of Contents

1.  [Abstract](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#abstract)
2.  [Status of This Document](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#sotd)
3.  [1. Introduction](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#intro)
4.  [2. Conformance](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#conformance)
5.  [3. Example](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#example)
6.  [4. Terminology](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#terminology)
7.  [5. Capturing Displayed Media](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#capturing-displayed-media)
    1.  [5.1 `MediaDevices` Additions](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#mediadevices-additions)
    2.  [5.2 Closed and Minimized Display Surfaces](#hidden-display-surfaces)
    3.  [5.3 Unconstrained Display Surface Selection](#constraints)
    4.  [5.4 Constrainable Properties for Captured Display Surfaces](#constrainable-properties)
        1.  [5.4.1 Downscaling and Frame Decimation](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#downscaling-and-frame-decimation)
        2.  [5.4.2 `CaptureStartFocusBehavior`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#capturestartfocusbehavior)
        3.  [5.4.3 `CaptureController`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#capturecontroller)
        4.  [5.4.4 `SelfCapturePreferenceEnum`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#selfcapturepreferenceenum)
        5.  [5.4.5 `SystemAudioPreferenceEnum`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#systemaudiopreferenceenum)
        6.  [5.4.6 `WindowAudioPreferenceEnum`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#windowaudiopreferenceenum)
        7.  [5.4.7 `SurfaceSwitchingPreferenceEnum`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#surfaceswitchingpreferenceenum)
        8.  [5.4.8 `MonitorTypeSurfacesEnum`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#monitortypesurfacesenum)
        9.  [5.4.9 `AudioSelectionPreferenceEnum`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#audioselectionpreferenceenum)
        10. [5.4.10 DisplayMediaStreamOptions](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#displaymediastreamoptions)
        11. [5.4.11 Extensions to `MediaTrackSupportedConstraints`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#extensions-to-mediatracksupportedconstraints)
        12. [5.4.12 Extensions to `MediaTrackConstraintSet`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#extensions-to-mediatrackconstraintset)
        13. [5.4.13 Extensions to `MediaTrackSettings`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#extensions-to-mediatracksettings)
        14. [5.4.14 Extensions to `MediaTrackCapabilities`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#extensions-to-mediatrackcapabilities)
        15. [5.4.15 `DisplayCaptureSurfaceType`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#displaycapturesurfacetype)
        16. [5.4.16 `CursorCaptureConstraint`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#cursorcaptureconstraint)
    5.  [5.5 Device Identifiers](#deviceId)
8.  [6. Permissions Integration](#permissions-intergration)
9.  [7. Permissions Policy Integration](#feature-policy-integration)
10. [8. Privacy Indicator Requirements](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#privacy-indicator-requirements)
11. [9. Security and Permissions](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#security-and-permissions)
    1.  [9.1 Capturing Logical or Visible Display Surfaces](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#capturing-logical-or-visible-display-surfaces)
        1.  [9.1.1 Capturing Audio](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#capturing-audio)
    2.  [9.2 Authorizing Display Capture](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#authorizing-display-capture)
        1.  [9.2.1 Active User Consent](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#active-user-consent)
        2.  [9.2.2 Elevated Permissions](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#elevated-permissions)
        3.  [9.2.3 Capabilities Depending on Elevated Permissions](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#capabilities-depending-on-elevated-permissions)
    3.  [9.3 Feedback and Interface During Capture](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#feedback-and-interface-during-capture)
12. [A. References](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#references)
    1.  [A.1 Normative references](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#normative-references)
    2.  [A.2 Informative references](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#informative-references)

## 1. Introduction {#x1-introduction}

*This section is non-normative.*

This document describes an extension to the Media Capture API \[[GETUSERMEDIA](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#bib-getusermedia "Media Capture and Streams")\] that enables the acquisition of a user\'s display, or part thereof, in the form of a video track. In some cases system, application or window audio is also captured which is presented in the form of an audio track. This enables a number of applications, including screen sharing using WebRTC \[[WEBRTC](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#bib-webrtc "WebRTC: Real-Time Communication in Browsers")\].

This feature has signficant security implications. Applications that use this API to access information that is displayed to users could access confidential information from other origins if that information is under the control of the application. This includes content that would otherwise be inaccessible due to the protections offered by the user agent sandbox.

This document concerns itself primarily with the capture of video and audio \[[GETUSERMEDIA](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#bib-getusermedia "Media Capture and Streams")\], but the general mechanisms defined here could be extended to other types of media, of which depth \[[MEDIACAPTURE-DEPTH](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#bib-mediacapture-depth "Media Capture Depth Stream Extensions")\] is currently defined.

## 2. Conformance {#x2-conformance}

As well as sections marked as non-normative, all authoring guidelines, diagrams, examples, and notes in this specification are non-normative. Everything else in this specification is normative.

The key words *MAY*, *MUST*, *MUST NOT*, and *SHOULD* in this document are to be interpreted as described in [BCP 14](https://www.rfc-editor.org/info/bcp14) \[[RFC2119](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#bib-rfc2119 "Key words for use in RFCs to Indicate Requirement Levels")\] \[[RFC8174](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#bib-rfc8174 "Ambiguity of Uppercase vs Lowercase in RFC 2119 Key Words")\] when, and only when, they appear in all capitals, as shown here.

This specification defines conformance criteria that apply to a single product: the user agent that implements the interfaces that it contains.

Implementations that use ECMAScript \[[ECMA-262](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#bib-ecma-262 "ECMAScript Language Specification")\] to implement the APIs defined in this specification must implement them in a manner consistent with the ECMAScript Bindings defined in the Web IDL specification \[[WEBIDL](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#bib-webidl "Web IDL Standard")\], as this specification uses that specification and terminology.

## 3. Example {#x3-example}

The following example demonstrates a request for display capture using the `navigator.mediaDevices.getDisplayMedia` method defined in this document.

[Example 1](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#example-1)

``` javascript
try {
  let mediaStream = await navigator.mediaDevices.getDisplayMedia({video:true});
  videoElement.srcObject = mediaStream;
} catch (e) {
  console.log('Unable to acquire screen capture: ' + e);
}
```

## 4. Terminology {#x4-terminology}

This document uses the definition of [`MediaStream`](https://www.w3.org/TR/mediacapture-streams/#dom-mediastream), [`MediaStreamTrack`](https://www.w3.org/TR/mediacapture-streams/#dom-mediastreamtrack) and [`ConstrainablePattern`](https://www.w3.org/TR/mediacapture-streams/#dom-constrainablepattern) from \[[GETUSERMEDIA](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#bib-getusermedia "Media Capture and Streams")\].

Screen capture encompasses the capture of several different types of screen-based surfaces. Collectively, these are referred to as display surfaces, of which this document defines the following types:

- A monitor [display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface) represents a physical display. Some systems have multiple [monitor](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-monitor)s, which can be identified separately. Multiple [monitor](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-monitor)s might also be aggregated into a single logical [monitor](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-monitor). An aggregated [display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface) is captured as a single [`MediaStreamTrack`](https://www.w3.org/TR/mediacapture-streams/#dom-mediastreamtrack).
- A window [display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface) is a single contiguous surface that is used by a single application.
- A browser [display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface) is the rendered form of a [browsing context](https://html.spec.whatwg.org/multipage/document-sequences.html#browsing-context). This is not strictly limited to HTML \[[HTML](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#bib-html "HTML Standard")\] documents, though the discussion in this document will address some specific concerns with the capture of HTML.

This document draws a distinction between two variants of each type of display surface:

- A logical display surface is the surface that an operating system makes available to an application for the purposes of rendering.
- a visible display surface is the portion of a [logical display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-logical-display-surface) that is rendered to a [monitor](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-monitor).

Some operating systems permit windows from different applications to occlude other windows, in whole or part, so the [visible display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-visible-display-surface) is a strict subset of the [logical display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-logical-display-surface).

The source pixel ratio of a [display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface) is 1/96th of 1 inch divided by its vertical pixel size.

The devicechange event is defined in \[[GETUSERMEDIA](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#bib-getusermedia "Media Capture and Streams")\].

## 5. Capturing Displayed Media {#x5-capturing-displayed-media}

Capture of displayed media is enabled through the addition of a new [`getDisplayMedia`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-mediadevices-getdisplaymedia) method on the [`MediaDevices`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-mediadevices) interface, that is similar to [`getUserMedia`](https://www.w3.org/TR/mediacapture-streams/#dom-mediadevices-getusermedia)`()` , except that it acquires media from one display device chosen by the end-user each time.

### 5.1 `MediaDevices` Additions {#x5-1-mediadevices-additions}

``` webidl
WebIDLpartial interface MediaDevices {
  Promise<MediaStream> getDisplayMedia(optional DisplayMediaStreamOptions options = {});
};
```

`getDisplayMedia`

: Prompts the user for permission to live-capture their display.

  The user agent *MUST* let the end-user choose which [display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface) to share out of all available choices every time, and *MUST NOT* use any [`MediaTrackConstraints`](https://www.w3.org/TR/mediacapture-streams/#dom-mediatrackconstraints) in `options`.`video` or `options`.`audio` to limit that choice.

  The user agent *MAY* use the presence of the [`displaySurface`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-displaysurface) constraint and its value to influence the presentation to the user of the sources to pick from. The user agent *MUST* still offer the user unlimited choice of any [display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface). The user agent is strongly recommended to steer users away from sharing a monitor, as this poses [risks to user privacy](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#security-and-permissions).

  Any [`MediaTrackConstraints`](https://www.w3.org/TR/mediacapture-streams/#dom-mediatrackconstraints) in `options`.`video` or `options`.`audio` *MUST* be applied to the media chosen by the user only after the user has made their selection.

  In the case of audio, the user agent *MAY* present the end-user with audio sources to share. Which choices are available to choose from is up to the user agent, and the audio source(s) are not necessarily the same as the video source(s). An audio source may be a particular [window](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-window), [browser](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-browser), the entire system audio or any combination thereof. Unlike [`getUserMedia`](https://www.w3.org/TR/mediacapture-streams/#dom-mediadevices-getusermedia)`()` with regards to audio+video, the user agent is allowed not to return audio even if the audio constraint is present. If the user agent knows no audio will be shared for the lifetime of the stream it *MUST NOT* include an audio track in the resulting stream. The user agent *MAY* accept a request for audio and video by only returning a video track in the resulting stream, or it *MAY* accept the request by returning both an audio track and a video track in the resulting stream. The user agent *MUST* reject audio-only requests.

  In addition to drawing from a different set of sources and requiring user selection, [`getDisplayMedia`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-mediadevices-getdisplaymedia) also differs from [`getUserMedia`](https://www.w3.org/TR/mediacapture-streams/#dom-mediadevices-getusermedia)`()` in that \"[`granted`](https://www.w3.org/TR/permissions/#dom-permissionstate-granted)\" permissions cannot be persisted.

  When the [`getDisplayMedia`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-mediadevices-getdisplaymedia)`()` method is called, the user agent *MUST* run the following steps:

  1.  Let `mediaDevices` be [this](https://webidl.spec.whatwg.org/#this).

  2.  Let `controller` be `options`.`controller` if present, or `null` otherwise.

  3.  If `controller` is not `null`, run the following steps:

      1.  If `controller`.[`[[IsBound]]`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-isbound) is `true`, return a promise [rejected](https://webidl.spec.whatwg.org/#reject) with a [`DOMException`](https://webidl.spec.whatwg.org/#idl-DOMException) object whose [`name`](https://webidl.spec.whatwg.org/#dom-domexception-name) attribute has the value [`InvalidStateError`](https://webidl.spec.whatwg.org/#invalidstateerror).

      2.  Set `controller`.[`[[IsBound]]`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-isbound) to `true`.

  4.  If the [relevant global object](https://html.spec.whatwg.org/multipage/webappapis.html#concept-relevant-global) of [this](https://webidl.spec.whatwg.org/#this) does not have [transient activation](https://html.spec.whatwg.org/multipage/interaction.html#transient-activation), return a promise [rejected](https://webidl.spec.whatwg.org/#reject) with a [`DOMException`](https://webidl.spec.whatwg.org/#idl-DOMException) object whose [`name`](https://webidl.spec.whatwg.org/#dom-domexception-name) attribute has the value [`InvalidStateError`](https://webidl.spec.whatwg.org/#invalidstateerror).

  5.  Let `options` be the method\'s first argument.

  6.  Let `constraints` be `[``options`.`audio`, `options`.`video``]`.

  7.  If `constraints.video` is `false`, return a promise [rejected](https://webidl.spec.whatwg.org/#reject) with a newly [created](https://webidl.spec.whatwg.org/#dfn-create-exception) [`TypeError`](https://webidl.spec.whatwg.org/#exceptiondef-typeerror).

  8.  For each [existing](https://infra.spec.whatwg.org/#map-exists) member in `constraints` whose value, `CS`, is a dictionary, run the following steps:

      1.  If `CS` contains a member named `advanced`, return a promise [rejected](https://webidl.spec.whatwg.org/#reject) with a newly [created](https://webidl.spec.whatwg.org/#dfn-create-exception) [`TypeError`](https://webidl.spec.whatwg.org/#exceptiondef-typeerror).

      2.  If `CS` contains a member whose name specifies a constrainable property applicable to [display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface)s, and whose value in turn is a dictionary containing a member named either `min` or `exact`, return a promise [rejected](https://webidl.spec.whatwg.org/#reject) with a newly [created](https://webidl.spec.whatwg.org/#dfn-create-exception) [`TypeError`](https://webidl.spec.whatwg.org/#exceptiondef-typeerror).

      3.  If `CS` contains a member whose name specifies a constrainable property applicable to [display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface)s, and whose value in turn is a dictionary containing a member named `max`, and that member\'s value in turn is less than the constrainable property\'s [floor value](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-floor-value), then let `failedConstraint` be the name of the member, let `message` be either `undefined` or an informative human-readable message, and return a promise [rejected](https://webidl.spec.whatwg.org/#reject) with a new `OverconstrainedError` created by calling `OverconstrainedError(``failedConstraint``, ``message``)`.

  9.  Let `requestedMediaTypes` be the set of media types in `constraints` with either a dictionary value or a value of `true`.

  10. If the [current settings object](https://html.spec.whatwg.org/multipage/webappapis.html#current-settings-object)\'s [relevant global object](https://html.spec.whatwg.org/multipage/webappapis.html#concept-relevant-global)\'s [associated `Document`](https://html.spec.whatwg.org/multipage/nav-history-apis.html#concept-document-window) is NOT [fully active](https://html.spec.whatwg.org/multipage/document-sequences.html#fully-active) or does NOT [have focus](https://html.spec.whatwg.org/multipage/#gains-focus), return a promise [rejected](https://webidl.spec.whatwg.org/#reject) with a [`DOMException`](https://webidl.spec.whatwg.org/#idl-DOMException) object whose [`name`](https://webidl.spec.whatwg.org/#dom-domexception-name) attribute has the value [`InvalidStateError`](https://webidl.spec.whatwg.org/#invalidstateerror).

  11. [Consume user activation](https://html.spec.whatwg.org/multipage/interaction.html#consume-user-activation) with [this](https://webidl.spec.whatwg.org/#this)\'s [relevant global object](https://html.spec.whatwg.org/multipage/webappapis.html#concept-relevant-global).

  12. Let `p` be a new promise.

  13. Run the following steps [in parallel](https://html.spec.whatwg.org/multipage/infrastructure.html#in-parallel):

      1.  For each media type `T` in `requestedMediaTypes`,

          1.  If no sources of type `T` are available, [queue a task](https://html.spec.whatwg.org/multipage/webappapis.html#queue-a-task) on the [user interaction task source](https://html.spec.whatwg.org/multipage/webappapis.html#user-interaction-task-source) to [reject](https://webidl.spec.whatwg.org/#reject) `p` with a new [`DOMException`](https://webidl.spec.whatwg.org/#idl-DOMException) object whose [`name`](https://webidl.spec.whatwg.org/#dom-domexception-name) attribute has the value [`NotFoundError`](https://webidl.spec.whatwg.org/#notfounderror), and abort these steps.

          2.  Read the current [permission state](https://www.w3.org/TR/permissions/#dfn-permission-state) for obtaining sources of type `T` in the current browsing context. If the permission state is \"[`denied`](https://www.w3.org/TR/permissions/#dom-permissionstate-denied)\", jump to the step labeled *PermissionFailure* below.

      2.  Optionally, e.g., based on a previously-established user preference, for security reasons, or due to platform limitations, jump to the step labeled *Permission Failure* below.

      3.  [Prompt the user to choose](https://www.w3.org/TR/permissions/#dfn-prompt-the-user-to-choose) a display device, for a [`PermissionDescriptor`](https://www.w3.org/TR/permissions/#dom-permissiondescriptor) with its [`name`](https://www.w3.org/TR/permissions/#dom-permissiondescriptor-name) set to \"display-capture\", resulting in a set of provided media.

          The provided media *MUST* include precisely one video track.

          The provided media *MUST* include at most one audio track. This audio track *MUST NOT* be included if audio was not specified in `requestedMediaTypes`, or if it was specified as `false`.

          The devices chosen *MUST* be the ones determined by the user. Once selected, the source of a [`MediaStreamTrack`](https://www.w3.org/TR/mediacapture-streams/#dom-mediastreamtrack) *MUST NOT* change, unless the user permits it through their interaction with the user agent.

          User agents are encouraged to warn users against sharing [browser](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-browser) display devices as well as [monitor](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-monitor) display devices where browser windows are visible, or otherwise try to discourage their selection on the basis that these represent a significantly higher risk when shared.

          If the result of the request is \"[`granted`](https://www.w3.org/TR/permissions/#dom-permissionstate-granted)\", then for each device that is sourcing the provided media, using a stable and private id for the device, `deviceId`, set \[\[devicesLiveMap\]\]`[deviceId]` to `true`, if it isn't already `true`, and set the \[\[devicesAccessibleMap\]\]`[deviceId]` to `true`, if it isn't already `true`.

          The user agent *MUST NOT* store a \"[`granted`](https://www.w3.org/TR/permissions/#dom-permissionstate-granted)\" permission entry.

          If the result is \"[`denied`](https://www.w3.org/TR/permissions/#dom-permissionstate-denied)\", jump to the step labeled *Permission Failure* below. If the user never responds, this algorithm stalls on this step.

          If the user grants permission but a hardware error such as an OS/program/webpage lock prevents access, [queue a task](https://html.spec.whatwg.org/multipage/webappapis.html#queue-a-task) on the [user interaction task source](https://html.spec.whatwg.org/multipage/webappapis.html#user-interaction-task-source) to [reject](https://webidl.spec.whatwg.org/#reject) `p` with a new [`DOMException`](https://webidl.spec.whatwg.org/#idl-DOMException) object whose [`name`](https://webidl.spec.whatwg.org/#dom-domexception-name) attribute has the value [`NotReadableError`](https://webidl.spec.whatwg.org/#notreadableerror), and abort these steps.

          If the result is \"[`granted`](https://www.w3.org/TR/permissions/#dom-permissionstate-granted)\" but device access fails for any reason other than those listed above, [queue a task](https://html.spec.whatwg.org/multipage/webappapis.html#queue-a-task) on the [user interaction task source](https://html.spec.whatwg.org/multipage/webappapis.html#user-interaction-task-source) to [reject](https://webidl.spec.whatwg.org/#reject) `p` with a new [`DOMException`](https://webidl.spec.whatwg.org/#idl-DOMException) object whose [`name`](https://webidl.spec.whatwg.org/#dom-domexception-name) attribute has the value [`AbortError`](https://webidl.spec.whatwg.org/#aborterror), and abort these steps.

      4.  Let `stream` be a [`MediaStream`](https://www.w3.org/TR/mediacapture-streams/#dom-mediastream) object.

      5.  For each `source` that the user granted permission to, run the following steps:

          1.  Let `track` be the result of [creating a MediaStreamTrack](https://www.w3.org/TR/mediacapture-streams/#dfn-create-a-mediastreamtrack) with `source` and `mediaDevices`.

          2.  Add `track` to `stream`\'s track set.

          3.  [Tie track source to MediaDevices](https://www.w3.org/TR/mediacapture-streams/#dfn-tie-track-source-to-mediadevices) with `source` and `mediaDevices`.

      6.  Run the [ApplyConstraints algorithm](https://www.w3.org/TR/mediacapture-streams/#dfn-applyconstraints-algorithm) on all tracks in `stream` with the appropriate constraints. Should this fail, let `failedConstraint` be the result of the algorithm that failed, and let `message` be either `undefined` or an informative human-readable message, and then [queue a task](https://html.spec.whatwg.org/multipage/webappapis.html#queue-a-task) on the [user interaction task source](https://html.spec.whatwg.org/multipage/webappapis.html#user-interaction-task-source) to [reject](https://webidl.spec.whatwg.org/#reject) `p` with a new `OverconstrainedError` created by calling `OverconstrainedError(``failedConstraint``, ``message``)`, and abort these steps.

      7.  This invocation of [`getDisplayMedia`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-mediadevices-getdisplaymedia)`()` is now considered to have produced a new capture-session.

      8.  [Queue a task](https://html.spec.whatwg.org/multipage/webappapis.html#queue-a-task) on the [user interaction task source](https://html.spec.whatwg.org/multipage/webappapis.html#user-interaction-task-source) to run the following steps:

          1.  If `controller` is not `null`, run the following steps:

              1.  Set `controller`.[`[[Source]]`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-source) to `stream`\'s video track\'s [\[\[Source\]\]](https://www.w3.org/TR/mediacapture-streams/#dfn-source-0).

              2.  Set `controller`.[`[[DisplaySurfaceType]]`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-displaysurfacetype) to the to `stream`\'s video track\'s [`DisplayCaptureSurfaceType`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-displaycapturesurfacetype).

          2.  Set the [last activation timestamp](https://html.spec.whatwg.org/multipage/#last-activation-timestamp) to the [current high resolution time](https://www.w3.org/TR/hr-time-3/#dfn-current-high-resolution-time).

          3.  [Resolve](https://webidl.spec.whatwg.org/#resolve) `p` with `stream`.

      9.  If `controller` is not `null`, [queue a task](https://html.spec.whatwg.org/multipage/webappapis.html#queue-a-task) on the [user interaction task source](https://html.spec.whatwg.org/multipage/webappapis.html#user-interaction-task-source) to run the [finalize focus decision algorithm](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-finalize-focus-decision-algorithm) on `controller`.

      10. Abort these steps.

      11. *Permission Failure*: [Queue a task](https://html.spec.whatwg.org/multipage/webappapis.html#queue-a-task) on the [user interaction task source](https://html.spec.whatwg.org/multipage/webappapis.html#user-interaction-task-source) to [reject](https://webidl.spec.whatwg.org/#reject) `p` with a new [`DOMException`](https://webidl.spec.whatwg.org/#idl-DOMException) object whose [`name`](https://webidl.spec.whatwg.org/#dom-domexception-name) attribute has the value [`NotAllowedError`](https://webidl.spec.whatwg.org/#notallowederror).

  14. Return `p`.

  When the top-level document loses focus, run the following steps on all [`CaptureController`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-capturecontroller) objects in that document and in documents of its nested [browsing contexts](https://html.spec.whatwg.org/multipage/document-sequences.html#browsing-context):

  1.  If [`[[Source]]`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-source) is `undefined`, abort these steps.

  2.  Set [`[[FocusChangeDisabled]]`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-focuschangedisabled) to `true`.

  The [user agent](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-user-agents) *MUST NOT* capture content that\'s behind a partially transparent captured [display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface).

  For the newly created [`MediaStreamTrack`](https://www.w3.org/TR/mediacapture-streams/#dom-mediastreamtrack), the [user agent](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-user-agents) *MUST NOT* capture the prompt that was shown to the user.

  Information that is not currently rendered to the screen *SHOULD* be obscured in captures unless the application has been specifically authorized to access that content (e.g. through means such as [elevated permissions](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-elevated-permissions)).

  The [user agent](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-user-agents) *MUST NOT* share audio without [active user consent](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-active-user-consent), for example if the capture of the video of a [window](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-window) is accompanied by capture of the audio of the entire system, including applications unrelated to that window.

### 5.2 Closed and Minimized Display Surfaces {#hidden-display-surfaces}

A [display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface) that is being shared may temporarily or permanently become inaccessible to the application because of actions taken by the operating system or user agent. What makes a [display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface) considered inaccesible is outside the scope of this specification, but examples *MAY* include a [monitor](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-monitor) disconnecting, [window](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-window) or [browser](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-browser) closing or becoming minimized, or due to an incoming call on a phone.

Note

User agents ultimately control what inaccesible means in this context, but are encouraged to only fire mute and unmute events for interruptions that have external reasons.

When [display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface) enters an inaccessible state that is not necessarily permanent, the user agent *MUST* [queue a task](https://html.spec.whatwg.org/multipage/webappapis.html#queue-a-task) on the [user interaction task source](https://html.spec.whatwg.org/multipage/webappapis.html#user-interaction-task-source) that [sets the muted state](https://www.w3.org/TR/mediacapture-streams/#set-track-muted) of the corresponding media track to `true`.

When [display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface) exits an inaccessible state and becomes accessible, the user agent *MUST* [queue a task](https://html.spec.whatwg.org/multipage/webappapis.html#queue-a-task) on the [user interaction task source](https://html.spec.whatwg.org/multipage/webappapis.html#user-interaction-task-source) that [sets the muted state](https://www.w3.org/TR/mediacapture-streams/#set-track-muted) of the corresponding media track to `false`.

When a [display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface) enters an inaccessible state that is permanent (such as the source [window](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-window) closing), the user agent *MUST* [queue a task](https://html.spec.whatwg.org/multipage/webappapis.html#queue-a-task) on the [user interaction task source](https://html.spec.whatwg.org/multipage/webappapis.html#user-interaction-task-source) that [ends](https://www.w3.org/TR/mediacapture-streams/#track-ended) the corresponding media track.

A stream that was just returned by [`getDisplayMedia`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-mediadevices-getdisplaymedia) *MAY* contain tracks that are muted by default. Audio and video tracks belonging to the same stream *MAY* be muted/unmuted independently of one another.

### 5.3 Unconstrained Display Surface Selection {#constraints}

Not accepting constraints for source selection means that [`getDisplayMedia`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-mediadevices-getdisplaymedia) only provides fingerprinting surface that exposes whether audio, video or audio and video display sources are present. [(This is a fingerprinting vector.)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/images/fingerprint.png)

Note that accepting the [`displaySurface`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-displaysurface) constraint does not limit user selection.

### 5.4 Constrainable Properties for Captured Display Surfaces {#constrainable-properties}

Constraints serve a different purpose in [`getDisplayMedia`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-mediadevices-getdisplaymedia) than they do in [`getUserMedia`](https://www.w3.org/TR/mediacapture-streams/#dom-mediadevices-getusermedia)`()`. They do not aid discovery, instead they are applied only after user-selection.

This section define which constraints apply to [`getDisplayMedia`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-mediadevices-getdisplaymedia) tracks; constraints defined for [`getUserMedia`](https://www.w3.org/TR/mediacapture-streams/#dom-mediadevices-getusermedia)`()` do not apply unless listed here.

Some of these constraints enable user agent processing like downscaling and frame decimation, as well as display-specific features. Others enable observation of inherent properties of a user-selected [display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface), as capabilities and settings.

The following new and existing [`MediaStreamTrack`](https://www.w3.org/TR/mediacapture-streams/#dom-mediastreamtrack) [Constrainable Properties](https://www.w3.org/TR/mediacapture-streams/#constrainable-properties) are defined to apply to the user-selected video [display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface), with the following behavior:

+-----------------------+----------------------------------------------------------------------+--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| Property Name         | Type                                                                 | Behavior                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
+=======================+======================================================================+==============================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================+
| width                 | [`unsigned long`](https://webidl.spec.whatwg.org/#idl-unsigned-long) | The width, in pixels. As a capability, max *MUST* reflect the [display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface)\'s width, and min *MUST* reflect the width of the smallest aspect-preserving representation available through downscaling by the user agent.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
+-----------------------+----------------------------------------------------------------------+--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| height                | [`unsigned long`](https://webidl.spec.whatwg.org/#idl-unsigned-long) | The height, in pixels. As a capability, max *MUST* reflect the [display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface)\'s height, and min *MUST* reflect the height of the smallest aspect-preserving representation available through downscaling by the user agent.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
+-----------------------+----------------------------------------------------------------------+--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| frameRate             | [`double`](https://webidl.spec.whatwg.org/#idl-double)               | The frame rate (frames per second). As a capability, max *MUST* reflect the [display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface)\'s frame rate, and min *MUST* reflect the lowest frame rate available through frame decimation by the user agent.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
+-----------------------+----------------------------------------------------------------------+--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| aspectRatio           | [`double`](https://webidl.spec.whatwg.org/#idl-double)               | The exact aspect ratio (width in pixels divided by height in pixels, represented as a double rounded to the tenth decimal place) or aspect ratio range. As a setting, represents `width / height`. As a capability, min and max both *MUST* be the current setting value, rendering this property immutable from the application viewpoint.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
+-----------------------+----------------------------------------------------------------------+--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| resizeMode            | [`DOMString`](https://webidl.spec.whatwg.org/#idl-DOMString)         | This string is one of the members of [`VideoResizeModeEnum`](https://www.w3.org/TR/mediacapture-streams/#dom-videoresizemodeenum). As a setting, \"[`none`](https://www.w3.org/TR/mediacapture-streams/#idl-def-VideoResizeModeEnum.none)\" means the [`MediaStreamTrack`](https://www.w3.org/TR/mediacapture-streams/#dom-mediastreamtrack) contains all bits needed to render the display in full detail, which if the [`source pixel ratio`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-source-pixel-ratio)` > 1`, means `width` and `height` will be larger than the display\'s appearance from an end-user viewpoint would suggest, whereas \"[`crop-and-scale`](https://www.w3.org/TR/mediacapture-streams/#idl-def-VideoResizeModeEnum.cropandscale)\" means the [`MediaStreamTrack`](https://www.w3.org/TR/mediacapture-streams/#dom-mediastreamtrack) contains an aspect-preserved representation of the [display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface) that has been downscaled by the user agent, but not cropped. As a capability, the values \"[`none`](https://www.w3.org/TR/mediacapture-streams/#idl-def-VideoResizeModeEnum.none)\" and \"[`crop-and-scale`](https://www.w3.org/TR/mediacapture-streams/#idl-def-VideoResizeModeEnum.cropandscale)\" both *MUST* be present. |
+-----------------------+----------------------------------------------------------------------+--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| deviceId              | [`DOMString`](https://webidl.spec.whatwg.org/#idl-DOMString)         | The identifier of the surface being captured.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
|                       |                                                                      |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
|                       |                                                                      | As a setting, identifies the [display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface) that is being captured. The identifier *MUST* be uniquely generated for each [document](https://dom.spec.whatwg.org/#concept-document).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
|                       |                                                                      |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
|                       |                                                                      | As a capability, the setting value *MUST* be the lone value present, rendering this property immutable from the application viewpoint.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
+-----------------------+----------------------------------------------------------------------+--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| displaySurface        | [`DOMString`](https://webidl.spec.whatwg.org/#idl-DOMString)         | This string is one of the members of [`DisplayCaptureSurfaceType`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-displaycapturesurfacetype).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
|                       |                                                                      |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
|                       |                                                                      | As a setting, indicates the type of [display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface) that is being captured.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
|                       |                                                                      |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
|                       |                                                                      | As a capability, the setting value *MUST* be the lone value present, rendering this property immutable from the application viewpoint.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
|                       |                                                                      |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
|                       |                                                                      | As a constraint, the value signals the application\'s preference of a particular [display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface) type to the user agent; the user agent *MAY* reorder the options offered to the user according to that preference. This constraint is ignored for all other purposes, and can therefore not cause any side effects (such as being the cause of `OverconstrainedError`).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
+-----------------------+----------------------------------------------------------------------+--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| logicalSurface        | [`boolean`](https://webidl.spec.whatwg.org/#idl-boolean)             | As a setting, a value of `true` indicates capture of a [logical display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-logical-display-surface), whereas a value of `false` indicates a capture of a [visible display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-visible-display-surface). As a capability, this same value *MUST* be the lone value present, rendering this property immutable from the application viewpoint.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
+-----------------------+----------------------------------------------------------------------+--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| cursor                | [`DOMString`](https://webidl.spec.whatwg.org/#idl-DOMString)         | This string is one of the members of [`CursorCaptureConstraint`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-cursorcaptureconstraint). As a setting, indicates if and when the cursor is included in the captured [display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface). As a capability, the user agent *MUST* include only the set of values from [`CursorCaptureConstraint`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-cursorcaptureconstraint) it is capable of supporting for this [display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
+-----------------------+----------------------------------------------------------------------+--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| screenPixelRatio      | [`double`](https://webidl.spec.whatwg.org/#idl-double)               | As a setting, it is the result of dividing the size of a [CSS pixel](https://www.w3.org/TR/css-values-4/#px) at a [page zoom](https://www.w3.org/TR/cssom-view-1/#page-zoom) of 1.0 and using a [scale factor](https://www.w3.org/TR/css-viewport-1/#scale-factor) of 1.0 by the vertical size of a pixel from the [display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface). It cannot be used as a constraint or capability.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
+-----------------------+----------------------------------------------------------------------+--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+

The following new and existing [`MediaStreamTrack`](https://www.w3.org/TR/mediacapture-streams/#dom-mediastreamtrack) [Constrainable Properties](https://www.w3.org/TR/mediacapture-streams/#constrainable-properties) are defined to apply to the user-selected audio sources, with the following behavior:

+----------------------------+----------------------------------------------------------+-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| Property Name              | Type                                                     | Behavior                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
+============================+==========================================================+===========================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================================+
| restrictOwnAudio           | [`boolean`](https://webidl.spec.whatwg.org/#idl-boolean) | As a setting, this value indicates whether or not the user agent is applying [own audio restriction](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-own-audio-restriction) to the source.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
|                            |                                                          |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
|                            |                                                          | As a constraint, this property can be constrained resulting in a source with [own audio restriction](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-own-audio-restriction) enabled or disabled.                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
|                            |                                                          |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
|                            |                                                          | When own audio restriction is applied, the user agent *MUST* attempt to remove any audio from the audio being captured that was produced by the document that performed [`getDisplayMedia`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-mediadevices-getdisplaymedia). If the user agent is not able to remove the audio through processing it *SHOULD* remove the audio by excluding the document\'s audio from being captured. If this results in no audio being captured, the user agent *MUST* keep the track muted until it is able to capture audio again.                                                                                                           |
+----------------------------+----------------------------------------------------------+-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| suppressLocalAudioPlayback | [`boolean`](https://webidl.spec.whatwg.org/#idl-boolean) | As a setting, this value indicates whether or not the application instructed the user agent to apply [local audio playback suppression](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-local-audio-playback-suppression) to the source.                                                                                                                                                                                                                                                                                                                                                                                                                                       |
|                            |                                                          |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
|                            |                                                          | As a constraint, this value is only meaningful if the user selects capturing a [browser](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-browser) [display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface). In that case, a value of `true` indicates that the user agent *SHOULD* perform [local audio playback suppression](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-local-audio-playback-suppression) on the captured [browser](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-browser) [display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface).                   |
|                            |                                                          |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
|                            |                                                          | When local audio playback suppression is applied, the user agent *SHOULD* stop relaying audio to the local speakers, but that audio *MUST* still be captured by any ongoing audio-capturing [capture-sessions](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-capture-session). This suppression *MUST NOT* be observable to the captured document. Furthermore, the capturing document may only observe whether it is applying [suppressLocalAudioPlayback](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-suppresslocalaudioplayback); not whether that suppression is having an effect (i.e. can\'t observe if the user is overriding this in the user agent). |
|                            |                                                          |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
|                            |                                                          | When a [browser](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-browser) [display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface) is subject to multiple concurrent captures, [local audio playback suppression](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-local-audio-playback-suppression) *SHOULD* be applied as long as at least one active audio-capturing [capture-session](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-capture-session) is constraining [suppressLocalAudioPlayback](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-suppresslocalaudioplayback) to `true`.            |
+----------------------------+----------------------------------------------------------+-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+

When inherent properties of the underlying source of a user-selected [display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface) change, for example in response to the end-user resizing a captured window, and these changes render the capabilities and/or settings of one or more constrainable properties outdated, the user agent *MUST* [queue a task](https://html.spec.whatwg.org/multipage/webappapis.html#queue-a-task) on the [user interaction task source](https://html.spec.whatwg.org/multipage/webappapis.html#user-interaction-task-source) to run the following step:

1.  Update all affected constrainable properties at the same time.

    If this causes an \"overconstrained\" situation, then the user agent *MUST* ignore the culprit constraints for as long as they overconstrain. The user agent *MUST NOT* mute the track.

Note

While min and exact constraints produce TypeError on getDisplayMedia(), this specification does not alter the track.applyConstraints() method. Therefore, they may instead produce OverconstrainedError or succeed depending on values, and therefore potentially be present to cause this \"overconstrained\" situation. The max constraint may also cause this, e.g. with aspectRatio. This spec considers these to be edge cases that aren\'t useful.

#### 5.4.1 Downscaling and Frame Decimation {#x5-4-1-downscaling-and-frame-decimation}

For the purposes of the [SelectSettings](https://www.w3.org/TR/mediacapture-streams/#dfn-selectsettings) algorithm, the user agent *SHOULD* consider all possible combinations of downscaled dimensions that preserve the aspect ratio of the original [display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface) (to the nearest pixel), and frame rates available through frame decimation, as available [settings dictionaries](https://www.w3.org/TR/mediacapture-streams/#dfn-settings-dictionary).

The downscaling and decimation effects of constraints is then effectively governed by the [fitness distance](https://www.w3.org/TR/mediacapture-streams/#dfn-fitness-distance) algorithm.

The intent is for the user agent to produce output that is close to the ideal `width`, ideal `height`, and/or ideal `frameRate` when these are specified, while at all times preserving the aspect ratio of the original [display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface).

The user agent *SHOULD* downscale by the [source pixel ratio](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-source-pixel-ratio) by default, unless otherwise directed by applied constraints.

The user agent *MUST NOT* crop the captured output.

The user agent *MUST NOT* upscale the captured output, or create additional frames, except as needed to preserve high resolutions and frame rates in an aggregated [display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface).

Note

The max constraint type lets a web application provide a maximum envelope for constrainable properties like width and height. This is helpful to limit extreme aspect ratios, should the end-user resize a [window](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-window) or [browser](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-browser) surface to such an extreme while it is being captured.

For each constrainable property of positive numeric type in this specification, the user agent *MUST* establish a floor value, representing the smallest allowable value supported by the user agent regardless of source. This value *MUST* be constant and *MUST* be greater than `0`. The user agent is encouraged to support all values above the [floor value](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-floor-value) regardless of source.

Note

The purpose of the [floor value](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-floor-value) is to help user agents avoid failing [`getDisplayMedia`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-mediadevices-getdisplaymedia)`()` with `OverconstrainedError` after the user has already been prompted, and avoid leaking information about the user\'s system.

#### 5.4.2 `CaptureStartFocusBehavior` {#x5-4-2-capturestartfocusbehavior}

Describes whether an application invoking [`setFocusBehavior`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-capturecontroller-setfocusbehavior)`()` would like the user agent to focus the [display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface) associated with that [`CaptureController`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-capturecontroller)\'s [capture-session](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-capture-session).

``` webidl
WebIDLenum CaptureStartFocusBehavior {
  "focus-capturing-application",
  "focus-captured-surface",
  "no-focus-change"
};
```

+-------------------------------+----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| Enumeration description                                                                                                                                                                                                                                                                                                                                                                              |
+-------------------------------+----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| `focus-capturing-application` | The application prefers to be focused.                                                                                                                                                                                                                                                                                                                               |
+-------------------------------+----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| `focus-captured-surface`      | The application prefers that the [display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface) associated with this [`CaptureController`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-capturecontroller)\'s [capture-session](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-capture-session) be focused. |
+-------------------------------+----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| `no-focus-change`             | The application prefers that the user agent not change focus, leaving focus with whichever surface last had focus following the user\'s interaction with the user agent and/or operating system.                                                                                                                                                                     |
+-------------------------------+----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+

Note

The Working Group is investigating the possibility of deprecating \"[`no-focus-change`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#idl-def-CaptureStartFocusBehavior.no-focus-change)\".

#### 5.4.3 `CaptureController` {#x5-4-3-capturecontroller}

A [`CaptureController`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-capturecontroller) object may be associated with a [capture-session](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-capture-session). It would be used to expose functionality that\'s associated with the [capture-session](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-capture-session) itself, rather than with the call to [`getDisplayMedia`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-mediadevices-getdisplaymedia)`()` or its resulting stream or tracks.

Any given [capture-session](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-capture-session) is associated with at most one [`CaptureController`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-capturecontroller).

At most one [`CaptureController`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-capturecontroller) is associated with any given [capture-session](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-capture-session).

``` webidl
WebIDL[Exposed=Window, SecureContext]
interface CaptureController : EventTarget {
  constructor();
  undefined setFocusBehavior(CaptureStartFocusBehavior focusBehavior);
};
```

(Feature at Risk) Issue 1

[`CaptureController`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-capturecontroller) does not yet define event handlers, so it is not required to inherit from [`EventTarget`](https://dom.spec.whatwg.org/#eventtarget). This is for the benefit of future specifications that extend [`CaptureController`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-capturecontroller) with event handler attributes; if inheritance is not used, it can be removed.

`constructor`

: Create a new [`CaptureController`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-capturecontroller) object with the following internal slots:

  | Internal Slot | Initial value | Description (*non-normative*) |
  |----|----|----|
  | \[\[IsBound\]\] | `false` | Whether an application has attempted to associate [this](https://webidl.spec.whatwg.org/#this) with a [capture-session](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-capture-session). |
  | \[\[Source\]\] | `null` | The source of the associated [capture-session](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-capture-session). |
  | \[\[DisplaySurfaceType\]\] | `null` | Once capture starts, this will be set to the type of the captured [display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface). |
  | \[\[FocusChangeDisabled\]\] | `false` | Whether focus-change has been disabled by an external event or a user agent consideration. |
  | \[\[FocusDecisionFinalized\]\] | `false` | Set to true when the focus decision is finalized. |
  | \[\[FocusBehavior\]\] | `null` | The focus behavior desired by the application. |

  The user agent *MAY* set [`[[FocusChangeDisabled]]`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-focuschangedisabled) to `true` at any moment based on its own logic.

`setFocusBehavior`

: Run the following steps:

  1.  Let `focusBehavior` be the method\'s first argument.

  2.  If [this](https://webidl.spec.whatwg.org/#this).[`[[Source]]`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-source) is `null`, set [this](https://webidl.spec.whatwg.org/#this).[`[[FocusBehavior]]`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-focusbehavior) to `focusBehavior` and abort these steps.

  3.  If [this](https://webidl.spec.whatwg.org/#this).[`[[Source]]`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-source) has been [stopped](https://www.w3.org/TR/mediacapture-streams/#source-stopped), [throw](https://webidl.spec.whatwg.org/#dfn-throw) an \"[`InvalidStateError`](https://webidl.spec.whatwg.org/#invalidstateerror)\" [`DOMException`](https://webidl.spec.whatwg.org/#idl-DOMException).

  4.  If [this](https://webidl.spec.whatwg.org/#this).[`[[DisplaySurfaceType]]`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-displaysurfacetype) is neither \"[`browser`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#idl-def-DisplayCaptureSurfaceType.browser)\" nor \"[`window`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#idl-def-DisplayCaptureSurfaceType.window)\", [throw](https://webidl.spec.whatwg.org/#dfn-throw) an \"[`InvalidStateError`](https://webidl.spec.whatwg.org/#invalidstateerror)\" [`DOMException`](https://webidl.spec.whatwg.org/#idl-DOMException).

  5.  If [this](https://webidl.spec.whatwg.org/#this).[`[[FocusDecisionFinalized]]`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-focusdecisionfinalized) is `true`, [throw](https://webidl.spec.whatwg.org/#dfn-throw) an \"[`InvalidStateError`](https://webidl.spec.whatwg.org/#invalidstateerror)\" [`DOMException`](https://webidl.spec.whatwg.org/#idl-DOMException).

  6.  Set [this](https://webidl.spec.whatwg.org/#this).[`[[FocusBehavior]]`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-focusbehavior) to `focusBehavior`.

  7.  Run the [finalize focus decision algorithm](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-finalize-focus-decision-algorithm) on [this](https://webidl.spec.whatwg.org/#this).

The finalize focus decision algorithm, given a `controller`, consists of running the following steps:

1.  If too much time has elapsed since the [capture-session](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-capture-session) started, the user agent *SHOULD* set [`[[FocusDecisionFinalized]]`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-focusdecisionfinalized) to `true`. The timespan is left up to the user agent, but it is recommended that a value of one second be used.

2.  If `controller`.[`[[FocusDecisionFinalized]]`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-focusdecisionfinalized) is `true`, abort these steps.

3.  Set `controller`.[`[[FocusDecisionFinalized]]`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-focusdecisionfinalized) to `true`.

4.  If `controller`.[`[[FocusChangeDisabled]]`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-focuschangedisabled) is `true`, abort these steps.

5.  If `controller`.[`[[DisplaySurfaceType]]`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-displaysurfacetype) is neither \"[`browser`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#idl-def-DisplayCaptureSurfaceType.browser)\" nor \"[`window`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#idl-def-DisplayCaptureSurfaceType.window)\", abort these steps.

6.  Let `focusBehavior` be `controller`.[`[[FocusBehavior]]`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-focusbehavior).

7.  Run the following steps [in parallel](https://html.spec.whatwg.org/multipage/infrastructure.html#in-parallel):

    1.  If `focusBehavior` is \"[`focus-capturing-application`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#idl-def-CaptureStartFocusBehavior.focus-capturing-application)\", focus the [display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface) representing the capturing document.

    2.  If `focusBehavior` is \"[`focus-captured-surface`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#idl-def-CaptureStartFocusBehavior.focus-captured-surface)\", focus the [display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface) referred to by `controller`.[`[[Source]]`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-source).

#### 5.4.4 `SelfCapturePreferenceEnum` {#x5-4-4-selfcapturepreferenceenum}

Describes the different hints an application can provide about whether the [display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface) the application is in, should be among the choices offered to the user.

``` webidl
WebIDLenum SelfCapturePreferenceEnum {
  "include",
  "exclude"
};
```

| Enum value | Description |
|----|----|
| `include` | The application prefers the surface be included among the choices offered. |
| `exclude` | The application prefers the surface be excluded from the choices offered. |

#### 5.4.5 `SystemAudioPreferenceEnum` {#x5-4-5-systemaudiopreferenceenum}

Describes whether an application invoking [`getDisplayMedia`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-mediadevices-getdisplaymedia)`()` would like the user agent to include system audio among the audio sources offered to the user for [monitor](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-monitor) [display surfaces](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface). Does not apply to any other type of [display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface).

``` webidl
WebIDLenum SystemAudioPreferenceEnum {
  "include",
  "exclude"
};
```

+--------------+-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| Enumeration description                                                                                                                                                                                                                                                                |
+--------------+-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| `include`    | The application prefers that options to share system audio be offered to the user for [monitor](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-monitor) [display surfaces](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface).     |
+--------------+-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| `exclude`    | The application prefers that options to share system audio not be offered to the user for [monitor](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-monitor) [display surfaces](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface). |
+--------------+-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+

#### 5.4.6 `WindowAudioPreferenceEnum` {#x5-4-6-windowaudiopreferenceenum}

Describes whether an application invoking [`getDisplayMedia`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-mediadevices-getdisplaymedia)`()` would like the user agent to include window or system audio among the audio sources offered to the user for [window](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-window) [display surfaces](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface).

``` webidl
WebIDLenum WindowAudioPreferenceEnum {
  "system",
  "window",
  "exclude"
};
```

+--------------+-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| Enumeration description                                                                                                                                                                                                                                                          |
+--------------+-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| `system`     | The application prefers that options to share system audio be offered to the user for [window](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-window) [display surfaces](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface). |
+--------------+-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| `window`     | The application prefers that options to share window audio be offered to the user for [window](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-window) [display surfaces](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface). |
+--------------+-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| `exclude`    | The application prefers that options to share audio not be offered to the user for [window](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-window) [display surfaces](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface).    |
+--------------+-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+

#### 5.4.7 `SurfaceSwitchingPreferenceEnum` {#x5-4-7-surfaceswitchingpreferenceenum}

Describes whether an application invoking [`getDisplayMedia`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-mediadevices-getdisplaymedia)`()` would like the user agent to offer the user an option to dynamically switch the source [display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface) during the capture.

``` webidl
WebIDLenum SurfaceSwitchingPreferenceEnum {
  "include",
  "exclude"
};
```

+--------------+----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| Enumeration description                                                                                                                                                                                                             |
+--------------+----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| `include`    | The application prefers that an option to dynamically switch the source [display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface) during the capture be offered to the user.     |
+--------------+----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| `exclude`    | The application prefers that an option to dynamically switch the source [display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface) during the capture NOT be offered to the user. |
+--------------+----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+

#### 5.4.8 `MonitorTypeSurfacesEnum` {#x5-4-8-monitortypesurfacesenum}

Describes whether the application would like the user agent to offer the user the option to choose [display surfaces](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface) whose type is [monitor](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-monitor).

``` webidl
WebIDLenum MonitorTypeSurfacesEnum {
  "include",
  "exclude"
};
```

+--------------+------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| Enumeration description                                                                                                                                                                                                                                                   |
+--------------+------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| `include`    | The application prefers that the [display surfaces](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface) presented to the user include those of type [monitor](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-monitor). |
+--------------+------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+
| `exclude`    | The application prefers that the [display surfaces](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface) presented to the user exclude those of type [monitor](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-monitor). |
+--------------+------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------+

#### 5.4.9 `AudioSelectionPreferenceEnum` {#x5-4-9-audioselectionpreferenceenum}

Describes whether an application invoking [`getDisplayMedia`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-mediadevices-getdisplaymedia)`()` would like the user agent to prefer capturing audio along with the video.

``` webidl
WebIDLenum AudioSelectionPreferenceEnum {
  "preferred"
};
```

+--------------+----------------------------------------------------------------------------------------------+
| Enumeration description                                                                                     |
+--------------+----------------------------------------------------------------------------------------------+
| `preferred`  | The application prefers that the user agent prioritize capturing audio along with the video. |
+--------------+----------------------------------------------------------------------------------------------+

#### 5.4.10 DisplayMediaStreamOptions {#x5-4-10-displaymediastreamoptions}

The `DisplayMediaStreamOptions` dictionary is used to instruct the user agent what sort of [`MediaStreamTrack`](https://www.w3.org/TR/mediacapture-streams/#dom-mediastreamtrack)s may be included in the [`MediaStream`](https://www.w3.org/TR/mediacapture-streams/#dom-mediastream) returned by [`getDisplayMedia`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-mediadevices-getdisplaymedia).

``` webidl
WebIDLdictionary DisplayMediaStreamOptions {
  (boolean or MediaTrackConstraints) video = true;
  (boolean or MediaTrackConstraints) audio = false;
  CaptureController controller;
  SelfCapturePreferenceEnum selfBrowserSurface;
  SystemAudioPreferenceEnum systemAudio;
  WindowAudioPreferenceEnum windowAudio;
  SurfaceSwitchingPreferenceEnum surfaceSwitching;
  MonitorTypeSurfacesEnum monitorTypeSurfaces;
  AudioSelectionPreferenceEnum audioSelection;
};
```

##### Dictionary [`DisplayMediaStreamOptions`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-displaymediastreamoptions) Members

`video` of type `(boolean or `[`MediaTrackConstraints`](https://www.w3.org/TR/mediacapture-streams/#dom-mediatrackconstraints)`)`, defaulting to `true`

: If `true`, it requests that the returned [`MediaStream`](https://www.w3.org/TR/mediacapture-streams/#dom-mediastream) contain a video track. If a `Constraints` structure is provided, it further specifies desired processing options to be applied to the video track rendition of the display surface chosen by the user. If `false`, the request will be [rejected](https://webidl.spec.whatwg.org/#reject) with a [`TypeError`](https://webidl.spec.whatwg.org/#exceptiondef-typeerror), as per the [getDisplayMedia algorithm](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-mediadevices-getdisplaymedia).

`audio` of type `(boolean or `[`MediaTrackConstraints`](https://www.w3.org/TR/mediacapture-streams/#dom-mediatrackconstraints)`)`, defaulting to `false`

: If `true`, it signals an interest that the returned [`MediaStream`](https://www.w3.org/TR/mediacapture-streams/#dom-mediastream) contain an audio track, if supported and audio is available for display surface chosen by the user. If a `Constraints` structure is provided, it further specifies desired processing options to be applied to the audio track. If `false`, the [`MediaStream`](https://www.w3.org/TR/mediacapture-streams/#dom-mediastream) will not contain an audio track.

`controller` of type [`CaptureController`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-capturecontroller)

: If present, this [`CaptureController`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-capturecontroller) object will be associated with the [capture-session](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-capture-session). Through the methods exposed on this object, the [capture-session](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-capture-session) can be manipulated.

`selfBrowserSurface` of type [`SelfCapturePreferenceEnum`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-selfcapturepreferenceenum)
: If present, signals application preference for whether the [browser](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-browser) [display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface) which is associated with [this](https://webidl.spec.whatwg.org/#this)\'s [relevant global object](https://html.spec.whatwg.org/multipage/webappapis.html#concept-relevant-global)\'s [associated Document](https://html.spec.whatwg.org/multipage/nav-history-apis.html#concept-document-window)\'s [top-level browsing context](https://html.spec.whatwg.org/multipage/document-sequences.html#top-level-browsing-context), should be among the choices offered to the user. The user agent *MAY* ignore this hint.

`systemAudio` of type [`SystemAudioPreferenceEnum`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-systemaudiopreferenceenum)
: If present, signals whether the application would like system audio to be included among the possible audio sources offered to the user for [monitor](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-monitor) [display surfaces](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface). The user agent *MAY* ignore this hint.

`windowAudio` of type [`WindowAudioPreferenceEnum`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-windowaudiopreferenceenum)
: If present, signals whether the application would like window or system audio among the possible audio sources offered to the user for [window](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-window) [display surfaces](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface). The user agent *MAY* ignore this hint.

`surfaceSwitching` of type [`SurfaceSwitchingPreferenceEnum`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-surfaceswitchingpreferenceenum)
: If present, signals whether the application would like the user agent to offer the user an option to dynamically switch the captured [display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface). The user agent *MAY* ignore this hint.

`monitorTypeSurfaces` of type [`MonitorTypeSurfacesEnum`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-monitortypesurfacesenum)

: If present, signals whether the application would like the user agent to include [display surfaces](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface) whose type is [monitor](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-monitor) among the choices offered to the user. The user agent *MAY* ignore this hint.

  Note

  The user agent may still offer to the user the option to capture [display surfaces](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface) of type [monitor](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-monitor). Applications are therefore encouraged to still check the [`displaySurface`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-mediatracksettings-displaysurface) setting of the tracks they receive.

`audioSelection` of type [`AudioSelectionPreferenceEnum`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-audioselectionpreferenceenum)

: If present, signals whether the application would like the user agent to steer the user towards sharing audio along with the video. The user agent *MAY* ignore this hint.

#### 5.4.11 Extensions to [`MediaTrackSupportedConstraints`](https://www.w3.org/TR/mediacapture-streams/#dom-mediatracksupportedconstraints) {#x5-4-11-extensions-to-mediatracksupportedconstraints}

[`MediaTrackSupportedConstraints`](https://www.w3.org/TR/mediacapture-streams/#dom-mediatracksupportedconstraints) is extended here with the list of constraints that a user agent recognizes.

``` webidl
WebIDLpartial dictionary MediaTrackSupportedConstraints {
  boolean displaySurface = true;
  boolean logicalSurface = true;
  boolean cursor = true;
  boolean restrictOwnAudio = true;
  boolean suppressLocalAudioPlayback = true;
};
```

`displaySurface` of type [`boolean`](https://webidl.spec.whatwg.org/#idl-boolean), defaulting to `true`

: Whether [`displaySurface`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-displaysurface) constraint is recognized.

`logicalSurface` of type [`boolean`](https://webidl.spec.whatwg.org/#idl-boolean), defaulting to `true`

: Whether [`logicalSurface`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-logicalsurface) constraint is recognized.

`cursor` of type [`boolean`](https://webidl.spec.whatwg.org/#idl-boolean), defaulting to `true`

: Whether [`cursor`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-cursor) constraint is recognized.

`restrictOwnAudio` of type [`boolean`](https://webidl.spec.whatwg.org/#idl-boolean), defaulting to `true`

: Whether [`restrictOwnAudio`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-restrictownaudio) constraint is recognized.

`suppressLocalAudioPlayback` of type [`boolean`](https://webidl.spec.whatwg.org/#idl-boolean), defaulting to `true`

: Whether [`suppressLocalAudioPlayback`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-suppresslocalaudioplayback) constraint is recognized.

#### 5.4.12 Extensions to [`MediaTrackConstraintSet`](https://www.w3.org/TR/mediacapture-streams/#dom-mediatrackconstraintset) {#x5-4-12-extensions-to-mediatrackconstraintset}

[`MediaTrackConstraintSet`](https://www.w3.org/TR/mediacapture-streams/#dom-mediatrackconstraintset) is used for reading the current status of constraints.

``` webidl
WebIDLpartial dictionary MediaTrackConstraintSet {
  ConstrainDOMString displaySurface;
  ConstrainBoolean logicalSurface;
  ConstrainDOMString cursor;
  ConstrainBoolean restrictOwnAudio;
  ConstrainBoolean suppressLocalAudioPlayback;
};
```

`displaySurface` of type [`ConstrainDOMString`](https://www.w3.org/TR/mediacapture-streams/#dom-constraindomstring)

: The type of [display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface) that is being captured. This assumes values from the [`DisplayCaptureSurfaceType`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-displaycapturesurfacetype) enumeration.

`logicalSurface` of type [`ConstrainBoolean`](https://www.w3.org/TR/mediacapture-streams/#dom-constrainboolean)

: A value of `true` indicates capture of a [logical display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-logical-display-surface); a value of `false` indicates a capture of a [visible display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-visible-display-surface).

`cursor` of type [`ConstrainDOMString`](https://www.w3.org/TR/mediacapture-streams/#dom-constraindomstring)

: Assumes values from the [`CursorCaptureConstraint`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-cursorcaptureconstraint) enumeration that determines if and when the cursor is included in the captured display surface.

`restrictOwnAudio` of type [`ConstrainBoolean`](https://www.w3.org/TR/mediacapture-streams/#dom-constrainboolean)

: This constraint is only applicable to audio tracks. See [`restrictOwnAudio`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-restrictownaudio).

`suppressLocalAudioPlayback` of type [`ConstrainBoolean`](https://www.w3.org/TR/mediacapture-streams/#dom-constrainboolean)

: This constraint is only applicable to audio tracks. See [`suppressLocalAudioPlayback`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-suppresslocalaudioplayback).

#### 5.4.13 Extensions to [`MediaTrackSettings`](https://www.w3.org/TR/mediacapture-streams/#dom-mediatracksettings) {#x5-4-13-extensions-to-mediatracksettings}

When the [`getSettings`](https://www.w3.org/TR/mediacapture-streams/#dom-mediastreamtrack-getsettings)`()` method is invoked on a video stream track, the user agent must return the extended [`MediaTrackSettings`](https://www.w3.org/TR/mediacapture-streams/#dom-mediatracksettings) dictionary, representing the current status of the underlying user agent.

``` webidl
WebIDLpartial dictionary MediaTrackSettings {
  DOMString displaySurface;
  boolean logicalSurface;
  DOMString cursor;
  boolean restrictOwnAudio;
  boolean suppressLocalAudioPlayback;
  double screenPixelRatio;
};
```

`displaySurface` of type [`DOMString`](https://webidl.spec.whatwg.org/#idl-DOMString)

: The type of [display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface) that is being captured. This assumes values from the [`DisplayCaptureSurfaceType`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-displaycapturesurfacetype) enumeration.

`logicalSurface` of type [`boolean`](https://webidl.spec.whatwg.org/#idl-boolean)

: A value of `true` indicates capture of a [logical display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-logical-display-surface); a value of `false` indicates a capture capture of a [visible display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-visible-display-surface).

`cursor` of type [`DOMString`](https://webidl.spec.whatwg.org/#idl-DOMString)

: Assumes values from the [`CursorCaptureConstraint`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-cursorcaptureconstraint) enumeration that determines if and when the cursor is included in the captured display surface.

`restrictOwnAudio` of type [`boolean`](https://webidl.spec.whatwg.org/#idl-boolean)

: Indicates whether the [restrictOwnAudio](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-restrictownaudio) constraint is applied (`true`) or not (`false`).

`suppressLocalAudioPlayback` of type [`boolean`](https://webidl.spec.whatwg.org/#idl-boolean)

: Indicates whether or not the application instructed the user agent to apply [local audio playback suppression](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-local-audio-playback-suppression) to the source.

`screenPixelRatio` of type [`double`](https://webidl.spec.whatwg.org/#idl-double)

: The screen pixel ratio of of the [display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface) being captured.

#### 5.4.14 Extensions to [`MediaTrackCapabilities`](https://www.w3.org/TR/mediacapture-streams/#dom-mediatrackcapabilities) {#x5-4-14-extensions-to-mediatrackcapabilities}

When the [`getCapabilities`](https://www.w3.org/TR/mediacapture-streams/#dom-mediastreamtrack-getcapabilities)`()` method is invoked on a video stream track, the user agent must return the extended [`MediaTrackCapabilities`](https://www.w3.org/TR/mediacapture-streams/#dom-mediatrackcapabilities) dictionary, representing the capabilities of the underlying user agent.

``` webidl
WebIDLpartial dictionary MediaTrackCapabilities {
  DOMString displaySurface;
  boolean logicalSurface;
  sequence<DOMString> cursor;
};
```

`displaySurface` of type [`DOMString`](https://webidl.spec.whatwg.org/#idl-DOMString)

: *MUST* be the same value as is returned by [`getSettings`](https://www.w3.org/TR/mediacapture-streams/#dom-mediastreamtrack-getsettings)`()`, rendering this property immutable from the application\'s viewpoint.

`logicalSurface` of type [`boolean`](https://webidl.spec.whatwg.org/#idl-boolean)

: *MUST* be the same value as is returned by [`getSettings`](https://www.w3.org/TR/mediacapture-streams/#dom-mediastreamtrack-getsettings)`()`, rendering this property immutable from the application\'s viewpoint.

`cursor` of type sequence\<DOMString\>

: *MUST* consist of exactly the set of values from [`CursorCaptureConstraint`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-cursorcaptureconstraint) that the user agent is capable of supporting for this track.

#### 5.4.15 `DisplayCaptureSurfaceType` {#x5-4-15-displaycapturesurfacetype}

The [`DisplayCaptureSurfaceType`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-displaycapturesurfacetype) enumeration describes the different types of display surface.

``` webidl
WebIDLenum DisplayCaptureSurfaceType {
  "monitor",
  "window",
  "browser"
};
```

| Enum value | Description |
|----|----|
| `monitor` | a [monitor](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-monitor) [display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface), physical display, or collection of physical displays |
| `window` | a [window](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-window) [display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface), or single application window |
| `browser` | a [browser](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-browser) [display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface), or single browser window |

#### 5.4.16 `CursorCaptureConstraint` {#x5-4-16-cursorcaptureconstraint}

The [`CursorCaptureConstraint`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-cursorcaptureconstraint) enumerates the conditions under which the cursor is captured.

``` webidl
WebIDLenum CursorCaptureConstraint {
  "never",
  "always",
  "motion"
};
```

| Enum value | Description |
|----|----|
| `never` | a \"[`never`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#idl-def-CursorCaptureConstraint.never)\" cursor capture constraint omits the cursor from the captured display surface. |
| `always` | a \"[`always`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#idl-def-CursorCaptureConstraint.always)\" cursor capture constraint includes the cursor in the captured display surface. |
| `motion` | a \"[`motion`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#idl-def-CursorCaptureConstraint.motion)\" cursor capture constraint includes the cursor in the captured display surface when the cursor/pointer is moved. The captured cursor is removed when there is no further movement of the pointer/cursor for certain period of time, as determined by the [user agent](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-user-agents). |

### 5.5 Device Identifiers {#deviceId}

Each potential source of capture is treated by this API as a discrete media source. However, display capture sources *MUST NOT* be enumerated by [`enumerateDevices`](https://www.w3.org/TR/mediacapture-streams/#dom-mediadevices-enumeratedevices)`()`, since this would reveal too much information about the host system.

Display capture sources therefore cannot be selected with the [`deviceId`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-deviceid) constraint, since their [`deviceId`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-deviceid)s are not exposed.

Note

This is not to be confused with the stable and private id of the same name used in algorithms to implement privacy indicators.

## 6. Permissions Integration {#permissions-intergration}

Screen Capture is a [powerful feature](https://www.w3.org/TR/permissions/#dfn-powerful-feature) which is identified by the [name](https://www.w3.org/TR/permissions/#dfn-name) \"display-capture\", requiring [express permission](https://www.w3.org/TR/permissions/#dfn-express-permission) to be used.

As required for integration with the [Permissions](https://www.w3.org/TR/permissions/) specification, this specification defines the following:

[permission state constraints](https://www.w3.org/TR/permissions/#dfn-permission-state-constraints)
: Valid values for this descriptor\'s [permission state](https://www.w3.org/TR/permissions/#dfn-permission-state) are \"[`prompt`](https://www.w3.org/TR/permissions/#dom-permissionstate-prompt)\" and \"[`denied`](https://www.w3.org/TR/permissions/#dom-permissionstate-denied)\". The user agent *MUST NOT* ever set this descriptor\'s [permission state](https://www.w3.org/TR/permissions/#dfn-permission-state) to \"[`granted`](https://www.w3.org/TR/permissions/#dom-permissionstate-granted)\".

## 7. Permissions Policy Integration {#feature-policy-integration}

This specification defines a [policy-controlled feature](https://www.w3.org/TR/permissions-policy-1/#policy-controlled-feature) identified by the string `"display-capture"`. Its [default allowlist](https://www.w3.org/TR/permissions-policy-1/#policy-controlled-feature-default-allowlist) is `"self"`.

Note

A [document](https://dom.spec.whatwg.org/#concept-document)\'s [permissions policy](https://html.spec.whatwg.org/multipage/dom.html#concept-document-permissions-policy) determines whether any content in that document is allowed to use [`getDisplayMedia`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-mediadevices-getdisplaymedia). If disabled in any document, no content in the document will be [allowed to use](https://html.spec.whatwg.org/multipage/iframe-embed-object.html#allowed-to-use) [`getDisplayMedia`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-mediadevices-getdisplaymedia). This is enforced by the [prompt the user to choose](https://www.w3.org/TR/permissions/#dfn-prompt-the-user-to-choose) algorithm.

## 8. Privacy Indicator Requirements {#x8-privacy-indicator-requirements}

This specification extends the [Privacy Indicator Requirements](https://www.w3.org/TR/mediacapture-streams/#privacy-indicator-requirements) of [`getUserMedia`](https://www.w3.org/TR/mediacapture-streams/#dom-mediadevices-getusermedia)`()` to include [`getDisplayMedia`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-mediadevices-getdisplaymedia).

References in this specification to \[\[devicesLiveMap\]\], \[\[devicesAccessibleMap\]\], and \[\[kindsAccessibleMap\]\] refer to the definitions already created to support Privacy Indicator Requirements for [`getUserMedia`](https://www.w3.org/TR/mediacapture-streams/#dom-mediadevices-getusermedia)`()`.

For each `kind` of device that [`getDisplayMedia`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-mediadevices-getdisplaymedia) exposes, using a stable and private id for the device, `deviceId`, set `kind` to `"Display"` + `kind`, and do the following:

- Define `any<kind>Accessible` (e.g. `anyDisplayVideoAccessible`) as the logical OR of the \[\[kindsAccessibleMap\]\]`[kind]` value and all the \[\[devicesAccessibleMap\]\]`[deviceId]` values for devices of that kind, and initialize all values to `false`.
- Define `any<kind>Accessible` (e.g. `anyDisplayVideoAccessible`) as the logical OR of the \[\[kindsAccessibleMap\]\]`[kind]` value and all the \[\[devicesAccessibleMap\]\]`[deviceId]` values for devices of that kind, and initialize all values to `false`.
- Define any`<kind>Live` (e.g. `anyDisplayVideoLive`) to be the logical OR of all the \[\[devicesLiveMap\]\]`[deviceId]` values for devices of that kind.

Then, given the new definitions above, the requirements on the user agent are those specified in [Privacy Indicator Requirements](https://www.w3.org/TR/mediacapture-streams/#privacy-indicator-requirements) of [`getUserMedia`](https://www.w3.org/TR/mediacapture-streams/#dom-mediadevices-getusermedia)`()`.

Note

Even though there\'s a single permission descriptor for [`getDisplayMedia`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-mediadevices-getdisplaymedia), the above definitions distinguish by kind to enable user agents to implement privacy indicators that show the end-user the specific kinds of display sources that are being shared at any point.

Note

Since this specification forbids user agents from persisting \"[`granted`](https://www.w3.org/TR/permissions/#dom-permissionstate-granted)\" permissions, only the \"Live\" indicators are significant.

The user agent *MUST NOT* fire the [`devicechange`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-devicechange) event based on changes in the set of available sources from [`getDisplayMedia`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-mediadevices-getdisplaymedia).

## 9. Security and Permissions {#x9-security-and-permissions}

This section is informative; however, it notes some serious risks to platform security if the advice it contains are not adhered to.

The risks to user privacy and security posed by capture of displayed content are twofold. The immediate and obvious risk is that users inadvertently share content that they did not wish to share, or might not have realized would be shared.

Display capture presents a less obvious risk to the cross site request forgery protections offered by the browser sandbox. Display and capture of information that is also under the control of an application, even indirectly, can allow that application to access information that would otherwise be inaccessible to it directly. For example, the canvas API does not permit sampling of a canvas, or conversion to an accessible form if it is not origin-clean \[[2DCONTEXT](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#bib-2dcontext "HTML Canvas 2D Context")\].

This issue is discussed in further detail in \[[RTCWEB-SECURITY-ARCH](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#bib-rtcweb-security-arch "WebRTC Security Architecture")\] and \[[RTCWEB-SECURITY](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#bib-rtcweb-security "Security Considerations for WebRTC")\].

Display capture that includes browser windows, particularly those that are under any form of control by the application, risks violation of these basic security protections. This risk is not entirely contained to browser windows, since control channels between browser applications and other applications, depending on the operating system. The key consideration is whether the captured [display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface) could be somehow induced to present information that would otherwise be secret from the application that is receiving the resulting media.

### 9.1 Capturing Logical or Visible Display Surfaces {#x9-1-capturing-logical-or-visible-display-surfaces}

Capture of [logical display surfaces](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-logical-display-surface) causes there to be a potential for content to be shared that a user is not made aware of. A [logical display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-logical-display-surface) might render information that a user did not intend to expose. This can be more easily recognized if this information is visible. Such means are likely ineffectual against a machine, but a human recipient is less able to process content that appears only briefly.

It is encouraged that information that is not currently rendered to the screen be obscured in captures unless the application has been specifically authorized to access that content through [elevated permissions](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-elevated-permissions).

How obscured areas of the [logical display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-logical-display-surface) are captured to produce a [visible display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-visible-display-surface) capture *MAY* vary. Some applications, like presentation software, benefit from having obscured portions of the screen render the image that appeared prior to being obscured. Freezing images can cause visual artifacts for changing content, or hide the fact that content is being obscured. Note that frozen portions of a capture can be incorrectly perceived as a bug. Alternatively, obscured areas might be replaced with content that marks them as being obscured, such as a grey color or hatching.

Some systems may only capture the [logical display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-logical-display-surface). Devices with small screens, for instance, do not typically have the concept of a [window](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-window), and render applications in full screen modes only. These systems might provide a capture of an application that is not currently visible, which could be unusable without capturing the [logical display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-logical-display-surface).

When capturing a [window](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-window) or other [display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface) that is partially transparent, any content behind it will not be captured.

There is a risk that the user prompt be exposed to the web page for a short amount of time by the newly created [`MediaStreamTrack`](https://www.w3.org/TR/mediacapture-streams/#dom-mediastreamtrack), for instance if the user selects the screen on which the user prompt is displayed. In the case of the user prompt displaying previews of the various surfaces available for selection, those previews will not be captured by the newly created [`MediaStreamTrack`](https://www.w3.org/TR/mediacapture-streams/#dom-mediastreamtrack).

#### 9.1.1 Capturing Audio {#x9-1-1-capturing-audio}

[`getDisplayMedia`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-mediadevices-getdisplaymedia) allows capturing audio alongside video, this poses privacy and security concern as this may expose additional information about system applications, and the set of shared audio sources are not necessarily the same as the set of shared video sources. For example, the capture of the video of a [window](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-window) that is accompanied by the audio of the entire system, including applications unrelated to that window, will not be shared without [active user consent](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-active-user-consent). It is important that the user is aware of what content will be shared, including any possible audio. It is strongly encouraged that the user is allowed to give consent to video but not audio, resulting in a video-only stream. This ensures that the request for audio is always optional and does not restrict the user\'s choices compared to a video-only request.

### 9.2 Authorizing Display Capture {#x9-2-authorizing-display-capture}

This document encourages implementations to provide additional limitations on the mechanisms used to affirm user consent. These limitations are designed to mitigate the security and privacy risks that the API poses.

Two forms of consent interaction are described: [active user consent](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-active-user-consent) and a range of [elevated permissions](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-elevated-permissions). These are non-normative recommandations only.

#### 9.2.1 Active User Consent {#x9-2-1-active-user-consent}

Active user consent is sufficient where there is little or no risk of an application gaining information that the user did not intend to share. These cases can be identified by those where the application that requests capture has no control over what is rendered to the captured [display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface).

To prevent applications from limiting the available choices presented to a user with the goal of promoting a particular choice, the [`getDisplayMedia`](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-mediadevices-getdisplaymedia) API does not permit the use of constraints to narrow the set of options presented.

#### 9.2.2 Elevated Permissions {#x9-2-2-elevated-permissions}

It is strongly advised that elevated permissions be required to access any [display surface](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface) that might be used to circumvent cross-origin protections for content. The key goal of this consent process is not just to demonstrate that a user intends to share content, but to also to determine that the user exhibits an elevated level of trust in the application that is being granted access.

Several different controls might be provided to grant [elevated permissions](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-elevated-permissions). This section describes several different capabilities that could be independently granted. A [user agent](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-user-agents) might opt to prohibit access to any capability that requires [elevated permissions](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-elevated-permissions).

If access to these surfaces is supported, it is strongly advised that any mechanism to acquire [elevated permissions](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-elevated-permissions) not rely solely on simple prompts for user consent. Any action needs to ensure that a decision to authorize an application with elevated privileges is deliberate. For instance, a [user agent](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-user-agents) might require a process equivalent to software installation to signify that user consent for [elevated permissions](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-elevated-permissions) is granted.

An [elevated permissions](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-elevated-permissions) experience could allow the [user agent](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-user-agents) to communicate the risks associated with enabling this feature, or at least to convey the need for augmented trust in the application.

Note that [elevated permissions](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-elevated-permissions) are not a substitute for [active user consent](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-active-user-consent). It is advised that [user agents](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-user-agents) still present users with the ability to select what is shared, even for applications that have [elevated permissions](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-elevated-permissions).

#### 9.2.3 Capabilities Depending on Elevated Permissions {#x9-2-3-capabilities-depending-on-elevated-permissions}

[Elevated permissions](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-elevated-permissions) are encouraged as a prerequisite for access to capture of [monitor](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-monitor) or [browser](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-browser) [display surfaces](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface). Note that capture of a complete [monitor](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-monitor) is included because this could include a window from the [user agent](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-user-agents).

Similarly, [elevated permissions](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-elevated-permissions) are an encouraged prerequisite for access to [logical display surfaces](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-logical-display-surface), where that would not ordinarily be provided.

It is encouraged that [elevated permissions](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-elevated-permissions) that are granted to an origin be persisted. An [elevated permissions](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-elevated-permissions) process in part relies on its novelty to ensure that it correctly captures user intent.

### 9.3 Feedback and Interface During Capture {#x9-3-feedback-and-interface-during-capture}

Implementations are advised to provide user feedback and control mechanisms similar to those offered users when sharing a camera or microphone, as encouraged in \[[GETUSERMEDIA](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#bib-getusermedia "Media Capture and Streams")\].

It is important that a user be aware that content is being shared when content is actively being captured. [User agents](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-user-agents) are advised to display a prominent indicator while content is being captured. In addition to an indicator, a [user agent](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-user-agents) is advised to provide a means to learn precisely what is being shared; while this capability is trivially provided by an application by rendering the captured content, this information allows a user to accurately assess what is being shared.

In addition to feedback mechanisms, a means to for the user to stop any active capture is advisable.

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-user-agents)

**Referenced in:**

- [§ 5.1 MediaDevices Additions](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-user-agents-1 "§ 5.1 MediaDevices Additions") [(2)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-user-agents-2 "Reference 2") [(3)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-user-agents-3 "Reference 3")
- [§ 5.4.16 CursorCaptureConstraint](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-user-agents-4 "§ 5.4.16 CursorCaptureConstraint")
- [§ 9.2.2 Elevated Permissions](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-user-agents-5 "§ 9.2.2 Elevated Permissions") [(2)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-user-agents-6 "Reference 2") [(3)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-user-agents-7 "Reference 3") [(4)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-user-agents-8 "Reference 4")
- [§ 9.2.3 Capabilities Depending on Elevated Permissions](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-user-agents-9 "§ 9.2.3 Capabilities Depending on Elevated Permissions")
- [§ 9.3 Feedback and Interface During Capture](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-user-agents-10 "§ 9.3 Feedback and Interface During Capture") [(2)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-user-agents-11 "Reference 2")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-surface) exported

**Referenced in:**

- [§ 4. Terminology](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-1 "§ 4. Terminology") [(2)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-2 "Reference 2") [(3)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-3 "Reference 3") [(4)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-4 "Reference 4") [(5)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-5 "Reference 5")
- [§ 5.1 MediaDevices Additions](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-6 "§ 5.1 MediaDevices Additions") [(2)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-7 "Reference 2") [(3)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-8 "Reference 3") [(4)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-9 "Reference 4") [(5)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-10 "Reference 5")
- [§ 5.2 Closed and Minimized Display Surfaces](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-11 "§ 5.2 Closed and Minimized Display Surfaces") [(2)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-12 "Reference 2") [(3)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-13 "Reference 3") [(4)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-14 "Reference 4") [(5)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-15 "Reference 5")
- [§ 5.4 Constrainable Properties for Captured Display Surfaces](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-16 "§ 5.4 Constrainable Properties for Captured Display Surfaces") [(2)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-17 "Reference 2") [(3)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-18 "Reference 3") [(4)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-19 "Reference 4") [(5)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-20 "Reference 5") [(6)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-21 "Reference 6") [(7)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-22 "Reference 7") [(8)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-23 "Reference 8") [(9)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-24 "Reference 9") [(10)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-25 "Reference 10") [(11)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-26 "Reference 11") [(12)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-27 "Reference 12") [(13)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-28 "Reference 13") [(14)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-29 "Reference 14") [(15)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-30 "Reference 15") [(16)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-31 "Reference 16")
- [§ 5.4.1 Downscaling and Frame Decimation](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-32 "§ 5.4.1 Downscaling and Frame Decimation") [(2)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-33 "Reference 2") [(3)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-34 "Reference 3")
- [§ 5.4.2 CaptureStartFocusBehavior](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-35 "§ 5.4.2 CaptureStartFocusBehavior") [(2)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-36 "Reference 2")
- [§ 5.4.3 CaptureController](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-37 "§ 5.4.3 CaptureController") [(2)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-38 "Reference 2") [(3)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-39 "Reference 3")
- [§ 5.4.4 SelfCapturePreferenceEnum](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-40 "§ 5.4.4 SelfCapturePreferenceEnum")
- [§ 5.4.5 SystemAudioPreferenceEnum](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-41 "§ 5.4.5 SystemAudioPreferenceEnum") [(2)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-42 "Reference 2") [(3)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-43 "Reference 3") [(4)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-44 "Reference 4")
- [§ 5.4.6 WindowAudioPreferenceEnum](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-45 "§ 5.4.6 WindowAudioPreferenceEnum") [(2)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-46 "Reference 2") [(3)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-47 "Reference 3") [(4)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-48 "Reference 4")
- [§ 5.4.7 SurfaceSwitchingPreferenceEnum](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-49 "§ 5.4.7 SurfaceSwitchingPreferenceEnum") [(2)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-50 "Reference 2") [(3)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-51 "Reference 3")
- [§ 5.4.8 MonitorTypeSurfacesEnum](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-52 "§ 5.4.8 MonitorTypeSurfacesEnum") [(2)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-53 "Reference 2") [(3)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-54 "Reference 3")
- [§ Dictionary DisplayMediaStreamOptions Members](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-55 "§ Dictionary DisplayMediaStreamOptions Members") [(2)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-56 "Reference 2") [(3)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-57 "Reference 3") [(4)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-58 "Reference 4") [(5)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-59 "Reference 5") [(6)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-60 "Reference 6")
- [§ 5.4.12 Extensions to MediaTrackConstraintSet](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-61 "§ 5.4.12 Extensions to MediaTrackConstraintSet")
- [§ 5.4.13 Extensions to MediaTrackSettings](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-62 "§ 5.4.13 Extensions to MediaTrackSettings") [(2)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-63 "Reference 2")
- [§ 5.4.15 DisplayCaptureSurfaceType](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-64 "§ 5.4.15 DisplayCaptureSurfaceType") [(2)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-65 "Reference 2") [(3)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-66 "Reference 3")
- [§ 9. Security and Permissions](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-67 "§ 9. Security and Permissions")
- [§ 9.1 Capturing Logical or Visible Display Surfaces](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-68 "§ 9.1 Capturing Logical or Visible Display Surfaces")
- [§ 9.2.1 Active User Consent](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-69 "§ 9.2.1 Active User Consent")
- [§ 9.2.2 Elevated Permissions](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-70 "§ 9.2.2 Elevated Permissions")
- [§ 9.2.3 Capabilities Depending on Elevated Permissions](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-display-surface-71 "§ 9.2.3 Capabilities Depending on Elevated Permissions")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-monitor) exported

**Referenced in:**

- [§ 4. Terminology](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-monitor-1 "§ 4. Terminology") [(2)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-monitor-2 "Reference 2") [(3)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-monitor-3 "Reference 3") [(4)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-monitor-4 "Reference 4")
- [§ 5.1 MediaDevices Additions](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-monitor-5 "§ 5.1 MediaDevices Additions")
- [§ 5.2 Closed and Minimized Display Surfaces](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-monitor-6 "§ 5.2 Closed and Minimized Display Surfaces")
- [§ 5.4.5 SystemAudioPreferenceEnum](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-monitor-7 "§ 5.4.5 SystemAudioPreferenceEnum") [(2)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-monitor-8 "Reference 2") [(3)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-monitor-9 "Reference 3")
- [§ 5.4.8 MonitorTypeSurfacesEnum](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-monitor-10 "§ 5.4.8 MonitorTypeSurfacesEnum") [(2)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-monitor-11 "Reference 2") [(3)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-monitor-12 "Reference 3")
- [§ Dictionary DisplayMediaStreamOptions Members](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-monitor-13 "§ Dictionary DisplayMediaStreamOptions Members") [(2)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-monitor-14 "Reference 2") [(3)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-monitor-15 "Reference 3")
- [§ 5.4.15 DisplayCaptureSurfaceType](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-monitor-16 "§ 5.4.15 DisplayCaptureSurfaceType")
- [§ 9.2.3 Capabilities Depending on Elevated Permissions](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-monitor-17 "§ 9.2.3 Capabilities Depending on Elevated Permissions") [(2)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-monitor-18 "Reference 2")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-window) exported

**Referenced in:**

- [§ 5.1 MediaDevices Additions](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-window-1 "§ 5.1 MediaDevices Additions") [(2)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-window-2 "Reference 2")
- [§ 5.2 Closed and Minimized Display Surfaces](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-window-3 "§ 5.2 Closed and Minimized Display Surfaces") [(2)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-window-4 "Reference 2")
- [§ 5.4.1 Downscaling and Frame Decimation](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-window-5 "§ 5.4.1 Downscaling and Frame Decimation")
- [§ 5.4.6 WindowAudioPreferenceEnum](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-window-6 "§ 5.4.6 WindowAudioPreferenceEnum") [(2)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-window-7 "Reference 2") [(3)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-window-8 "Reference 3") [(4)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-window-9 "Reference 4")
- [§ Dictionary DisplayMediaStreamOptions Members](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-window-10 "§ Dictionary DisplayMediaStreamOptions Members")
- [§ 5.4.15 DisplayCaptureSurfaceType](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-window-11 "§ 5.4.15 DisplayCaptureSurfaceType")
- [§ 9.1 Capturing Logical or Visible Display Surfaces](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-window-12 "§ 9.1 Capturing Logical or Visible Display Surfaces") [(2)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-window-13 "Reference 2")
- [§ 9.1.1 Capturing Audio](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-window-14 "§ 9.1.1 Capturing Audio")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-browser) exported

**Referenced in:**

- [§ 5.1 MediaDevices Additions](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-browser-1 "§ 5.1 MediaDevices Additions") [(2)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-browser-2 "Reference 2")
- [§ 5.2 Closed and Minimized Display Surfaces](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-browser-3 "§ 5.2 Closed and Minimized Display Surfaces")
- [§ 5.4 Constrainable Properties for Captured Display Surfaces](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-browser-4 "§ 5.4 Constrainable Properties for Captured Display Surfaces") [(2)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-browser-5 "Reference 2") [(3)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-browser-6 "Reference 3")
- [§ 5.4.1 Downscaling and Frame Decimation](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-browser-7 "§ 5.4.1 Downscaling and Frame Decimation")
- [§ Dictionary DisplayMediaStreamOptions Members](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-browser-8 "§ Dictionary DisplayMediaStreamOptions Members")
- [§ 5.4.15 DisplayCaptureSurfaceType](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-browser-9 "§ 5.4.15 DisplayCaptureSurfaceType")
- [§ 9.2.3 Capabilities Depending on Elevated Permissions](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-browser-10 "§ 9.2.3 Capabilities Depending on Elevated Permissions")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-logical-display-surface) exported

**Referenced in:**

- [§ 4. Terminology](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-logical-display-surface-1 "§ 4. Terminology") [(2)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-logical-display-surface-2 "Reference 2")
- [§ 5.4 Constrainable Properties for Captured Display Surfaces](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-logical-display-surface-3 "§ 5.4 Constrainable Properties for Captured Display Surfaces")
- [§ 5.4.12 Extensions to MediaTrackConstraintSet](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-logical-display-surface-4 "§ 5.4.12 Extensions to MediaTrackConstraintSet")
- [§ 5.4.13 Extensions to MediaTrackSettings](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-logical-display-surface-5 "§ 5.4.13 Extensions to MediaTrackSettings")
- [§ 9.1 Capturing Logical or Visible Display Surfaces](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-logical-display-surface-6 "§ 9.1 Capturing Logical or Visible Display Surfaces") [(2)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-logical-display-surface-7 "Reference 2") [(3)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-logical-display-surface-8 "Reference 3") [(4)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-logical-display-surface-9 "Reference 4") [(5)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-logical-display-surface-10 "Reference 5")
- [§ 9.2.3 Capabilities Depending on Elevated Permissions](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-logical-display-surface-11 "§ 9.2.3 Capabilities Depending on Elevated Permissions")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-visible-display-surface) exported

**Referenced in:**

- [§ 4. Terminology](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-visible-display-surface-1 "§ 4. Terminology")
- [§ 5.4 Constrainable Properties for Captured Display Surfaces](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-visible-display-surface-2 "§ 5.4 Constrainable Properties for Captured Display Surfaces")
- [§ 5.4.12 Extensions to MediaTrackConstraintSet](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-visible-display-surface-3 "§ 5.4.12 Extensions to MediaTrackConstraintSet")
- [§ 5.4.13 Extensions to MediaTrackSettings](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-visible-display-surface-4 "§ 5.4.13 Extensions to MediaTrackSettings")
- [§ 9.1 Capturing Logical or Visible Display Surfaces](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-visible-display-surface-5 "§ 9.1 Capturing Logical or Visible Display Surfaces")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-source-pixel-ratio) exported

**Referenced in:**

- [§ 5.4 Constrainable Properties for Captured Display Surfaces](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-source-pixel-ratio-1 "§ 5.4 Constrainable Properties for Captured Display Surfaces")
- [§ 5.4.1 Downscaling and Frame Decimation](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-source-pixel-ratio-2 "§ 5.4.1 Downscaling and Frame Decimation")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-devicechange)

**Referenced in:**

- [§ 8. Privacy Indicator Requirements](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-devicechange-1 "§ 8. Privacy Indicator Requirements")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-mediadevices)

**Referenced in:**

- [§ 5. Capturing Displayed Media](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-mediadevices-1 "§ 5. Capturing Displayed Media")
- [§ 5.1 MediaDevices Additions](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-mediadevices-2 "§ 5.1 MediaDevices Additions")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-mediadevices-getdisplaymedia) exported [IDL](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#webidl-1871707568 "Jump to IDL declaration")

**Referenced in:**

- [§ Abstract](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-mediadevices-getdisplaymedia-1 "§ Abstract")
- [§ 5. Capturing Displayed Media](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-mediadevices-getdisplaymedia-2 "§ 5. Capturing Displayed Media")
- [§ 5.1 MediaDevices Additions](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-mediadevices-getdisplaymedia-3 "§ 5.1 MediaDevices Additions") [(2)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-mediadevices-getdisplaymedia-4 "Reference 2") [(3)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-mediadevices-getdisplaymedia-5 "Reference 3") [(4)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-mediadevices-getdisplaymedia-6 "Reference 4")
- [§ 5.2 Closed and Minimized Display Surfaces](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-mediadevices-getdisplaymedia-7 "§ 5.2 Closed and Minimized Display Surfaces")
- [§ 5.3 Unconstrained Display Surface Selection](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-mediadevices-getdisplaymedia-8 "§ 5.3 Unconstrained Display Surface Selection")
- [§ 5.4 Constrainable Properties for Captured Display Surfaces](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-mediadevices-getdisplaymedia-9 "§ 5.4 Constrainable Properties for Captured Display Surfaces") [(2)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-mediadevices-getdisplaymedia-10 "Reference 2") [(3)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-mediadevices-getdisplaymedia-11 "Reference 3")
- [§ 5.4.1 Downscaling and Frame Decimation](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-mediadevices-getdisplaymedia-12 "§ 5.4.1 Downscaling and Frame Decimation")
- [§ 5.4.3 CaptureController](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-mediadevices-getdisplaymedia-13 "§ 5.4.3 CaptureController")
- [§ 5.4.5 SystemAudioPreferenceEnum](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-mediadevices-getdisplaymedia-14 "§ 5.4.5 SystemAudioPreferenceEnum")
- [§ 5.4.6 WindowAudioPreferenceEnum](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-mediadevices-getdisplaymedia-15 "§ 5.4.6 WindowAudioPreferenceEnum")
- [§ 5.4.7 SurfaceSwitchingPreferenceEnum](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-mediadevices-getdisplaymedia-16 "§ 5.4.7 SurfaceSwitchingPreferenceEnum")
- [§ 5.4.9 AudioSelectionPreferenceEnum](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-mediadevices-getdisplaymedia-17 "§ 5.4.9 AudioSelectionPreferenceEnum")
- [§ 5.4.10 DisplayMediaStreamOptions](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-mediadevices-getdisplaymedia-18 "§ 5.4.10 DisplayMediaStreamOptions")
- [§ Dictionary DisplayMediaStreamOptions Members](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-mediadevices-getdisplaymedia-19 "§ Dictionary DisplayMediaStreamOptions Members")
- [§ 7. Permissions Policy Integration](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-mediadevices-getdisplaymedia-20 "§ 7. Permissions Policy Integration") [(2)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-mediadevices-getdisplaymedia-21 "Reference 2")
- [§ 8. Privacy Indicator Requirements](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-mediadevices-getdisplaymedia-22 "§ 8. Privacy Indicator Requirements") [(2)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-mediadevices-getdisplaymedia-23 "Reference 2") [(3)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-mediadevices-getdisplaymedia-24 "Reference 3") [(4)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-mediadevices-getdisplaymedia-25 "Reference 4")
- [§ 9.1.1 Capturing Audio](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-mediadevices-getdisplaymedia-26 "§ 9.1.1 Capturing Audio")
- [§ 9.2.1 Active User Consent](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-mediadevices-getdisplaymedia-27 "§ 9.2.1 Active User Consent")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-capture-session)

**Referenced in:**

- [§ 5.4 Constrainable Properties for Captured Display Surfaces](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-capture-session-1 "§ 5.4 Constrainable Properties for Captured Display Surfaces") [(2)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-capture-session-2 "Reference 2")
- [§ 5.4.2 CaptureStartFocusBehavior](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-capture-session-3 "§ 5.4.2 CaptureStartFocusBehavior") [(2)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-capture-session-4 "Reference 2")
- [§ 5.4.3 CaptureController](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-capture-session-5 "§ 5.4.3 CaptureController") [(2)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-capture-session-6 "Reference 2") [(3)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-capture-session-7 "Reference 3") [(4)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-capture-session-8 "Reference 4") [(5)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-capture-session-9 "Reference 5") [(6)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-capture-session-10 "Reference 6") [(7)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-capture-session-11 "Reference 7")
- [§ Dictionary DisplayMediaStreamOptions Members](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-capture-session-12 "§ Dictionary DisplayMediaStreamOptions Members") [(2)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-capture-session-13 "Reference 2")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-width) exported

**Referenced in:**

- Not referenced in this document.

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-height) exported

**Referenced in:**

- Not referenced in this document.

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-framerate) exported

**Referenced in:**

- Not referenced in this document.

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-aspectratio) exported

**Referenced in:**

- Not referenced in this document.

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-resizemode) exported

**Referenced in:**

- Not referenced in this document.

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-deviceid) exported

**Referenced in:**

- [§ 5.5 Device Identifiers](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-deviceid-1 "§ 5.5 Device Identifiers") [(2)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-deviceid-2 "Reference 2")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-displaysurface) exported

**Referenced in:**

- [§ 5.1 MediaDevices Additions](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-displaysurface-1 "§ 5.1 MediaDevices Additions")
- [§ 5.3 Unconstrained Display Surface Selection](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-displaysurface-2 "§ 5.3 Unconstrained Display Surface Selection")
- [§ 5.4.11 Extensions to MediaTrackSupportedConstraints](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-displaysurface-3 "§ 5.4.11 Extensions to MediaTrackSupportedConstraints")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-logicalsurface) exported

**Referenced in:**

- [§ 5.4.11 Extensions to MediaTrackSupportedConstraints](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-logicalsurface-1 "§ 5.4.11 Extensions to MediaTrackSupportedConstraints")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-cursor) exported

**Referenced in:**

- [§ 5.4.11 Extensions to MediaTrackSupportedConstraints](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-cursor-1 "§ 5.4.11 Extensions to MediaTrackSupportedConstraints")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-screenpixelratio) exported

**Referenced in:**

- Not referenced in this document.

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-restrictownaudio) exported

**Referenced in:**

- [§ 5.4.11 Extensions to MediaTrackSupportedConstraints](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-restrictownaudio-1 "§ 5.4.11 Extensions to MediaTrackSupportedConstraints")
- [§ 5.4.12 Extensions to MediaTrackConstraintSet](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-restrictownaudio-2 "§ 5.4.12 Extensions to MediaTrackConstraintSet")
- [§ 5.4.13 Extensions to MediaTrackSettings](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-restrictownaudio-3 "§ 5.4.13 Extensions to MediaTrackSettings")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-own-audio-restriction)

**Referenced in:**

- [§ 5.4 Constrainable Properties for Captured Display Surfaces](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-own-audio-restriction-1 "§ 5.4 Constrainable Properties for Captured Display Surfaces") [(2)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-own-audio-restriction-2 "Reference 2")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-suppresslocalaudioplayback) exported

**Referenced in:**

- [§ 5.4 Constrainable Properties for Captured Display Surfaces](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-suppresslocalaudioplayback-1 "§ 5.4 Constrainable Properties for Captured Display Surfaces") [(2)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-suppresslocalaudioplayback-2 "Reference 2")
- [§ 5.4.11 Extensions to MediaTrackSupportedConstraints](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-suppresslocalaudioplayback-3 "§ 5.4.11 Extensions to MediaTrackSupportedConstraints")
- [§ 5.4.12 Extensions to MediaTrackConstraintSet](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-suppresslocalaudioplayback-4 "§ 5.4.12 Extensions to MediaTrackConstraintSet")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-local-audio-playback-suppression)

**Referenced in:**

- [§ 5.4 Constrainable Properties for Captured Display Surfaces](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-local-audio-playback-suppression-1 "§ 5.4 Constrainable Properties for Captured Display Surfaces") [(2)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-local-audio-playback-suppression-2 "Reference 2") [(3)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-local-audio-playback-suppression-3 "Reference 3")
- [§ 5.4.13 Extensions to MediaTrackSettings](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-local-audio-playback-suppression-4 "§ 5.4.13 Extensions to MediaTrackSettings")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-floor-value)

**Referenced in:**

- [§ 5.1 MediaDevices Additions](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-floor-value-1 "§ 5.1 MediaDevices Additions")
- [§ 5.4.1 Downscaling and Frame Decimation](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-floor-value-2 "§ 5.4.1 Downscaling and Frame Decimation") [(2)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-floor-value-3 "Reference 2")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-capturestartfocusbehavior) exported [IDL](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#webidl-214854339 "Jump to IDL declaration")

**Referenced in:**

- [§ 5.4.2 CaptureStartFocusBehavior](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-capturestartfocusbehavior-1 "§ 5.4.2 CaptureStartFocusBehavior")
- [§ 5.4.3 CaptureController](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-capturestartfocusbehavior-2 "§ 5.4.3 CaptureController")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#idl-def-CaptureStartFocusBehavior.focus-capturing-application) exported [IDL](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#webidl-214854339 "Jump to IDL declaration")

**Referenced in:**

- [§ 5.4.2 CaptureStartFocusBehavior](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-idl-def-CaptureStartFocusBehavior.focus-capturing-application-1 "§ 5.4.2 CaptureStartFocusBehavior")
- [§ 5.4.3 CaptureController](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-idl-def-CaptureStartFocusBehavior.focus-capturing-application-2 "§ 5.4.3 CaptureController")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#idl-def-CaptureStartFocusBehavior.focus-captured-surface) exported [IDL](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#webidl-214854339 "Jump to IDL declaration")

**Referenced in:**

- [§ 5.4.2 CaptureStartFocusBehavior](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-idl-def-CaptureStartFocusBehavior.focus-captured-surface-1 "§ 5.4.2 CaptureStartFocusBehavior")
- [§ 5.4.3 CaptureController](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-idl-def-CaptureStartFocusBehavior.focus-captured-surface-2 "§ 5.4.3 CaptureController")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#idl-def-CaptureStartFocusBehavior.no-focus-change) exported [IDL](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#webidl-214854339 "Jump to IDL declaration")

**Referenced in:**

- [§ 5.4.2 CaptureStartFocusBehavior](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-idl-def-CaptureStartFocusBehavior.no-focus-change-1 "§ 5.4.2 CaptureStartFocusBehavior") [(2)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-idl-def-CaptureStartFocusBehavior.no-focus-change-2 "Reference 2")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-capturecontroller) exported [IDL](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#webidl-999726024 "Jump to IDL declaration")

**Referenced in:**

- [§ 5.1 MediaDevices Additions](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-capturecontroller-1 "§ 5.1 MediaDevices Additions")
- [§ 5.4.2 CaptureStartFocusBehavior](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-capturecontroller-2 "§ 5.4.2 CaptureStartFocusBehavior") [(2)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-capturecontroller-3 "Reference 2")
- [§ 5.4.3 CaptureController](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-capturecontroller-4 "§ 5.4.3 CaptureController") [(2)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-capturecontroller-5 "Reference 2") [(3)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-capturecontroller-6 "Reference 3") [(4)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-capturecontroller-7 "Reference 4") [(5)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-capturecontroller-8 "Reference 5") [(6)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-capturecontroller-9 "Reference 6") [(7)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-capturecontroller-10 "Reference 7")
- [§ 5.4.10 DisplayMediaStreamOptions](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-capturecontroller-11 "§ 5.4.10 DisplayMediaStreamOptions")
- [§ Dictionary DisplayMediaStreamOptions Members](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-capturecontroller-12 "§ Dictionary DisplayMediaStreamOptions Members") [(2)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-capturecontroller-13 "Reference 2")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-capturecontroller-constructor) exported [IDL](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#webidl-999726024 "Jump to IDL declaration")

**Referenced in:**

- [§ 5.4.3 CaptureController](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-capturecontroller-constructor-1 "§ 5.4.3 CaptureController")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-isbound) exported

**Referenced in:**

- [§ 5.1 MediaDevices Additions](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-isbound-1 "§ 5.1 MediaDevices Additions") [(2)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-isbound-2 "Reference 2")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-source) exported

**Referenced in:**

- [§ 5.1 MediaDevices Additions](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-source-1 "§ 5.1 MediaDevices Additions") [(2)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-source-2 "Reference 2")
- [§ 5.4.3 CaptureController](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-source-3 "§ 5.4.3 CaptureController") [(2)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-source-4 "Reference 2") [(3)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-source-5 "Reference 3")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-displaysurfacetype) exported

**Referenced in:**

- [§ 5.1 MediaDevices Additions](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-displaysurfacetype-1 "§ 5.1 MediaDevices Additions")
- [§ 5.4.3 CaptureController](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-displaysurfacetype-2 "§ 5.4.3 CaptureController") [(2)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-displaysurfacetype-3 "Reference 2")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-focuschangedisabled) exported

**Referenced in:**

- [§ 5.1 MediaDevices Additions](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-focuschangedisabled-1 "§ 5.1 MediaDevices Additions")
- [§ 5.4.3 CaptureController](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-focuschangedisabled-2 "§ 5.4.3 CaptureController") [(2)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-focuschangedisabled-3 "Reference 2")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-focusdecisionfinalized) exported

**Referenced in:**

- [§ 5.4.3 CaptureController](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-focusdecisionfinalized-1 "§ 5.4.3 CaptureController") [(2)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-focusdecisionfinalized-2 "Reference 2") [(3)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-focusdecisionfinalized-3 "Reference 3") [(4)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-focusdecisionfinalized-4 "Reference 4")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-focusbehavior) exported

**Referenced in:**

- [§ 5.4.3 CaptureController](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-focusbehavior-1 "§ 5.4.3 CaptureController") [(2)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-focusbehavior-2 "Reference 2") [(3)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-focusbehavior-3 "Reference 3")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-capturecontroller-setfocusbehavior) exported [IDL](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#webidl-999726024 "Jump to IDL declaration")

**Referenced in:**

- [§ 5.4.2 CaptureStartFocusBehavior](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-capturecontroller-setfocusbehavior-1 "§ 5.4.2 CaptureStartFocusBehavior")
- [§ 5.4.3 CaptureController](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-capturecontroller-setfocusbehavior-2 "§ 5.4.3 CaptureController")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-finalize-focus-decision-algorithm)

**Referenced in:**

- [§ 5.1 MediaDevices Additions](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-finalize-focus-decision-algorithm-1 "§ 5.1 MediaDevices Additions")
- [§ 5.4.3 CaptureController](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-finalize-focus-decision-algorithm-2 "§ 5.4.3 CaptureController")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-selfcapturepreferenceenum) exported [IDL](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#webidl-83534870 "Jump to IDL declaration")

**Referenced in:**

- [§ 5.4.4 SelfCapturePreferenceEnum](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-selfcapturepreferenceenum-1 "§ 5.4.4 SelfCapturePreferenceEnum")
- [§ 5.4.10 DisplayMediaStreamOptions](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-selfcapturepreferenceenum-2 "§ 5.4.10 DisplayMediaStreamOptions")
- [§ Dictionary DisplayMediaStreamOptions Members](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-selfcapturepreferenceenum-3 "§ Dictionary DisplayMediaStreamOptions Members")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#idl-def-SelfCapturePreferenceEnum.include) exported [IDL](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#webidl-83534870 "Jump to IDL declaration")

**Referenced in:**

- [§ 5.4.4 SelfCapturePreferenceEnum](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-idl-def-SelfCapturePreferenceEnum.include-1 "§ 5.4.4 SelfCapturePreferenceEnum")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#idl-def-SelfCapturePreferenceEnum.exclude) exported [IDL](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#webidl-83534870 "Jump to IDL declaration")

**Referenced in:**

- [§ 5.4.4 SelfCapturePreferenceEnum](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-idl-def-SelfCapturePreferenceEnum.exclude-1 "§ 5.4.4 SelfCapturePreferenceEnum")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-systemaudiopreferenceenum) exported [IDL](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#webidl-1180004445 "Jump to IDL declaration")

**Referenced in:**

- [§ 5.4.5 SystemAudioPreferenceEnum](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-systemaudiopreferenceenum-1 "§ 5.4.5 SystemAudioPreferenceEnum")
- [§ 5.4.10 DisplayMediaStreamOptions](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-systemaudiopreferenceenum-2 "§ 5.4.10 DisplayMediaStreamOptions")
- [§ Dictionary DisplayMediaStreamOptions Members](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-systemaudiopreferenceenum-3 "§ Dictionary DisplayMediaStreamOptions Members")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#idl-def-SystemAudioPreferenceEnum.include) exported [IDL](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#webidl-1180004445 "Jump to IDL declaration")

**Referenced in:**

- [§ 5.4.5 SystemAudioPreferenceEnum](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-idl-def-SystemAudioPreferenceEnum.include-1 "§ 5.4.5 SystemAudioPreferenceEnum")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#idl-def-SystemAudioPreferenceEnum.exclude) exported [IDL](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#webidl-1180004445 "Jump to IDL declaration")

**Referenced in:**

- [§ 5.4.5 SystemAudioPreferenceEnum](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-idl-def-SystemAudioPreferenceEnum.exclude-1 "§ 5.4.5 SystemAudioPreferenceEnum")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-windowaudiopreferenceenum) exported [IDL](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#webidl-927779487 "Jump to IDL declaration")

**Referenced in:**

- [§ 5.4.6 WindowAudioPreferenceEnum](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-windowaudiopreferenceenum-1 "§ 5.4.6 WindowAudioPreferenceEnum")
- [§ 5.4.10 DisplayMediaStreamOptions](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-windowaudiopreferenceenum-2 "§ 5.4.10 DisplayMediaStreamOptions")
- [§ Dictionary DisplayMediaStreamOptions Members](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-windowaudiopreferenceenum-3 "§ Dictionary DisplayMediaStreamOptions Members")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#idl-def-WindowAudioPreferenceEnum.system) exported [IDL](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#webidl-927779487 "Jump to IDL declaration")

**Referenced in:**

- [§ 5.4.6 WindowAudioPreferenceEnum](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-idl-def-WindowAudioPreferenceEnum.system-1 "§ 5.4.6 WindowAudioPreferenceEnum")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#idl-def-WindowAudioPreferenceEnum.window) exported [IDL](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#webidl-927779487 "Jump to IDL declaration")

**Referenced in:**

- [§ 5.4.6 WindowAudioPreferenceEnum](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-idl-def-WindowAudioPreferenceEnum.window-1 "§ 5.4.6 WindowAudioPreferenceEnum")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#idl-def-WindowAudioPreferenceEnum.exclude) exported [IDL](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#webidl-927779487 "Jump to IDL declaration")

**Referenced in:**

- [§ 5.4.6 WindowAudioPreferenceEnum](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-idl-def-WindowAudioPreferenceEnum.exclude-1 "§ 5.4.6 WindowAudioPreferenceEnum")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-surfaceswitchingpreferenceenum) exported [IDL](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#webidl-1808759589 "Jump to IDL declaration")

**Referenced in:**

- [§ 5.4.7 SurfaceSwitchingPreferenceEnum](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-surfaceswitchingpreferenceenum-1 "§ 5.4.7 SurfaceSwitchingPreferenceEnum")
- [§ 5.4.10 DisplayMediaStreamOptions](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-surfaceswitchingpreferenceenum-2 "§ 5.4.10 DisplayMediaStreamOptions")
- [§ Dictionary DisplayMediaStreamOptions Members](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-surfaceswitchingpreferenceenum-3 "§ Dictionary DisplayMediaStreamOptions Members")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#idl-def-SurfaceSwitchingPreferenceEnum.include) exported [IDL](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#webidl-1808759589 "Jump to IDL declaration")

**Referenced in:**

- [§ 5.4.7 SurfaceSwitchingPreferenceEnum](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-idl-def-SurfaceSwitchingPreferenceEnum.include-1 "§ 5.4.7 SurfaceSwitchingPreferenceEnum")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#idl-def-SurfaceSwitchingPreferenceEnum.exclude) exported [IDL](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#webidl-1808759589 "Jump to IDL declaration")

**Referenced in:**

- [§ 5.4.7 SurfaceSwitchingPreferenceEnum](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-idl-def-SurfaceSwitchingPreferenceEnum.exclude-1 "§ 5.4.7 SurfaceSwitchingPreferenceEnum")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-monitortypesurfacesenum) exported [IDL](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#webidl-968846331 "Jump to IDL declaration")

**Referenced in:**

- [§ 5.4.8 MonitorTypeSurfacesEnum](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-monitortypesurfacesenum-1 "§ 5.4.8 MonitorTypeSurfacesEnum")
- [§ 5.4.10 DisplayMediaStreamOptions](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-monitortypesurfacesenum-2 "§ 5.4.10 DisplayMediaStreamOptions")
- [§ Dictionary DisplayMediaStreamOptions Members](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-monitortypesurfacesenum-3 "§ Dictionary DisplayMediaStreamOptions Members")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#idl-def-MonitorTypeSurfacesEnum.include) exported [IDL](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#webidl-968846331 "Jump to IDL declaration")

**Referenced in:**

- [§ 5.4.8 MonitorTypeSurfacesEnum](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-idl-def-MonitorTypeSurfacesEnum.include-1 "§ 5.4.8 MonitorTypeSurfacesEnum")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#idl-def-MonitorTypeSurfacesEnum.exclude) exported [IDL](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#webidl-968846331 "Jump to IDL declaration")

**Referenced in:**

- [§ 5.4.8 MonitorTypeSurfacesEnum](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-idl-def-MonitorTypeSurfacesEnum.exclude-1 "§ 5.4.8 MonitorTypeSurfacesEnum")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-audioselectionpreferenceenum) exported [IDL](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#webidl-1600907665 "Jump to IDL declaration")

**Referenced in:**

- [§ 5.4.9 AudioSelectionPreferenceEnum](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-audioselectionpreferenceenum-1 "§ 5.4.9 AudioSelectionPreferenceEnum")
- [§ 5.4.10 DisplayMediaStreamOptions](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-audioselectionpreferenceenum-2 "§ 5.4.10 DisplayMediaStreamOptions")
- [§ Dictionary DisplayMediaStreamOptions Members](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-audioselectionpreferenceenum-3 "§ Dictionary DisplayMediaStreamOptions Members")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#idl-def-AudioSelectionPreferenceEnum.preferred) exported [IDL](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#webidl-1600907665 "Jump to IDL declaration")

**Referenced in:**

- [§ 5.4.9 AudioSelectionPreferenceEnum](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-idl-def-AudioSelectionPreferenceEnum.preferred-1 "§ 5.4.9 AudioSelectionPreferenceEnum")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-displaymediastreamoptions) exported [IDL](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#webidl-1157662154 "Jump to IDL declaration")

**Referenced in:**

- [§ 5.1 MediaDevices Additions](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-displaymediastreamoptions-1 "§ 5.1 MediaDevices Additions")
- [§ 5.4.10 DisplayMediaStreamOptions](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-displaymediastreamoptions-2 "§ 5.4.10 DisplayMediaStreamOptions")
- [§ Dictionary DisplayMediaStreamOptions Members](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-displaymediastreamoptions-3 "§ Dictionary DisplayMediaStreamOptions Members")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-displaymediastreamoptions-video) exported [IDL](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#webidl-1157662154 "Jump to IDL declaration")

**Referenced in:**

- [§ 5.4.10 DisplayMediaStreamOptions](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-displaymediastreamoptions-video-1 "§ 5.4.10 DisplayMediaStreamOptions")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-displaymediastreamoptions-audio) exported [IDL](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#webidl-1157662154 "Jump to IDL declaration")

**Referenced in:**

- [§ 5.4.10 DisplayMediaStreamOptions](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-displaymediastreamoptions-audio-1 "§ 5.4.10 DisplayMediaStreamOptions")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-displaymediastreamoptions-controller) exported [IDL](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#webidl-1157662154 "Jump to IDL declaration")

**Referenced in:**

- [§ 5.4.10 DisplayMediaStreamOptions](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-displaymediastreamoptions-controller-1 "§ 5.4.10 DisplayMediaStreamOptions")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-displaymediastreamoptions-selfbrowsersurface) exported [IDL](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#webidl-1157662154 "Jump to IDL declaration")

**Referenced in:**

- [§ 5.4.10 DisplayMediaStreamOptions](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-displaymediastreamoptions-selfbrowsersurface-1 "§ 5.4.10 DisplayMediaStreamOptions")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-displaymediastreamoptions-systemaudio) exported [IDL](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#webidl-1157662154 "Jump to IDL declaration")

**Referenced in:**

- [§ 5.4.10 DisplayMediaStreamOptions](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-displaymediastreamoptions-systemaudio-1 "§ 5.4.10 DisplayMediaStreamOptions")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-displaymediastreamoptions-windowaudio) exported [IDL](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#webidl-1157662154 "Jump to IDL declaration")

**Referenced in:**

- [§ 5.4.10 DisplayMediaStreamOptions](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-displaymediastreamoptions-windowaudio-1 "§ 5.4.10 DisplayMediaStreamOptions")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-displaymediastreamoptions-surfaceswitching) exported [IDL](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#webidl-1157662154 "Jump to IDL declaration")

**Referenced in:**

- [§ 5.4.10 DisplayMediaStreamOptions](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-displaymediastreamoptions-surfaceswitching-1 "§ 5.4.10 DisplayMediaStreamOptions")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-displaymediastreamoptions-monitortypesurfaces) exported [IDL](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#webidl-1157662154 "Jump to IDL declaration")

**Referenced in:**

- [§ 5.4.10 DisplayMediaStreamOptions](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-displaymediastreamoptions-monitortypesurfaces-1 "§ 5.4.10 DisplayMediaStreamOptions")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-displaymediastreamoptions-audioselection) exported [IDL](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#webidl-1157662154 "Jump to IDL declaration")

**Referenced in:**

- [§ 5.4.10 DisplayMediaStreamOptions](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-displaymediastreamoptions-audioselection-1 "§ 5.4.10 DisplayMediaStreamOptions")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-mediatracksupportedconstraints-displaysurface) exported [IDL](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#webidl-210984315 "Jump to IDL declaration")

**Referenced in:**

- [§ 5.4.11 Extensions to MediaTrackSupportedConstraints](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-mediatracksupportedconstraints-displaysurface-1 "§ 5.4.11 Extensions to MediaTrackSupportedConstraints")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-mediatracksupportedconstraints-logicalsurface) exported [IDL](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#webidl-210984315 "Jump to IDL declaration")

**Referenced in:**

- [§ 5.4.11 Extensions to MediaTrackSupportedConstraints](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-mediatracksupportedconstraints-logicalsurface-1 "§ 5.4.11 Extensions to MediaTrackSupportedConstraints")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-mediatracksupportedconstraints-cursor) exported [IDL](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#webidl-210984315 "Jump to IDL declaration")

**Referenced in:**

- [§ 5.4.11 Extensions to MediaTrackSupportedConstraints](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-mediatracksupportedconstraints-cursor-1 "§ 5.4.11 Extensions to MediaTrackSupportedConstraints")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-mediatracksupportedconstraints-restrictownaudio) exported [IDL](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#webidl-210984315 "Jump to IDL declaration")

**Referenced in:**

- [§ 5.4.11 Extensions to MediaTrackSupportedConstraints](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-mediatracksupportedconstraints-restrictownaudio-1 "§ 5.4.11 Extensions to MediaTrackSupportedConstraints")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-mediatracksupportedconstraints-suppresslocalaudioplayback) exported [IDL](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#webidl-210984315 "Jump to IDL declaration")

**Referenced in:**

- [§ 5.4.11 Extensions to MediaTrackSupportedConstraints](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-mediatracksupportedconstraints-suppresslocalaudioplayback-1 "§ 5.4.11 Extensions to MediaTrackSupportedConstraints")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-mediatrackconstraintset-displaysurface) exported [IDL](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#webidl-615542218 "Jump to IDL declaration")

**Referenced in:**

- [§ 5.4.12 Extensions to MediaTrackConstraintSet](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-mediatrackconstraintset-displaysurface-1 "§ 5.4.12 Extensions to MediaTrackConstraintSet")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-mediatrackconstraintset-logicalsurface) exported [IDL](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#webidl-615542218 "Jump to IDL declaration")

**Referenced in:**

- [§ 5.4.12 Extensions to MediaTrackConstraintSet](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-mediatrackconstraintset-logicalsurface-1 "§ 5.4.12 Extensions to MediaTrackConstraintSet")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-mediatrackconstraintset-cursor) exported [IDL](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#webidl-615542218 "Jump to IDL declaration")

**Referenced in:**

- [§ 5.4.12 Extensions to MediaTrackConstraintSet](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-mediatrackconstraintset-cursor-1 "§ 5.4.12 Extensions to MediaTrackConstraintSet")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-mediatrackconstraintset-restrictownaudio) exported [IDL](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#webidl-615542218 "Jump to IDL declaration")

**Referenced in:**

- [§ 5.4.12 Extensions to MediaTrackConstraintSet](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-mediatrackconstraintset-restrictownaudio-1 "§ 5.4.12 Extensions to MediaTrackConstraintSet")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-mediatrackconstraintset-suppresslocalaudioplayback) exported [IDL](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#webidl-615542218 "Jump to IDL declaration")

**Referenced in:**

- [§ 5.4.12 Extensions to MediaTrackConstraintSet](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-mediatrackconstraintset-suppresslocalaudioplayback-1 "§ 5.4.12 Extensions to MediaTrackConstraintSet")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-mediatracksettings-displaysurface) exported [IDL](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#webidl-814568308 "Jump to IDL declaration")

**Referenced in:**

- [§ Dictionary DisplayMediaStreamOptions Members](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-mediatracksettings-displaysurface-1 "§ Dictionary DisplayMediaStreamOptions Members")
- [§ 5.4.13 Extensions to MediaTrackSettings](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-mediatracksettings-displaysurface-2 "§ 5.4.13 Extensions to MediaTrackSettings")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-mediatracksettings-logicalsurface) exported [IDL](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#webidl-814568308 "Jump to IDL declaration")

**Referenced in:**

- [§ 5.4.13 Extensions to MediaTrackSettings](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-mediatracksettings-logicalsurface-1 "§ 5.4.13 Extensions to MediaTrackSettings")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-mediatracksettings-cursor) exported [IDL](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#webidl-814568308 "Jump to IDL declaration")

**Referenced in:**

- [§ 5.4.13 Extensions to MediaTrackSettings](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-mediatracksettings-cursor-1 "§ 5.4.13 Extensions to MediaTrackSettings")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-mediatracksettings-restrictownaudio) exported [IDL](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#webidl-814568308 "Jump to IDL declaration")

**Referenced in:**

- [§ 5.4.13 Extensions to MediaTrackSettings](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-mediatracksettings-restrictownaudio-1 "§ 5.4.13 Extensions to MediaTrackSettings")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-mediatracksettings-suppresslocalaudioplayback) exported [IDL](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#webidl-814568308 "Jump to IDL declaration")

**Referenced in:**

- [§ 5.4.13 Extensions to MediaTrackSettings](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-mediatracksettings-suppresslocalaudioplayback-1 "§ 5.4.13 Extensions to MediaTrackSettings")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-mediatracksettings-screenpixelratio) exported [IDL](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#webidl-814568308 "Jump to IDL declaration")

**Referenced in:**

- [§ 5.4.13 Extensions to MediaTrackSettings](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-mediatracksettings-screenpixelratio-1 "§ 5.4.13 Extensions to MediaTrackSettings")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-mediatrackcapabilities-displaysurface) exported [IDL](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#webidl-258568626 "Jump to IDL declaration")

**Referenced in:**

- [§ 5.4.14 Extensions to MediaTrackCapabilities](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-mediatrackcapabilities-displaysurface-1 "§ 5.4.14 Extensions to MediaTrackCapabilities")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-mediatrackcapabilities-logicalsurface) exported [IDL](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#webidl-258568626 "Jump to IDL declaration")

**Referenced in:**

- [§ 5.4.14 Extensions to MediaTrackCapabilities](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-mediatrackcapabilities-logicalsurface-1 "§ 5.4.14 Extensions to MediaTrackCapabilities")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-mediatrackcapabilities-cursor) exported [IDL](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#webidl-258568626 "Jump to IDL declaration")

**Referenced in:**

- [§ 5.4.14 Extensions to MediaTrackCapabilities](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-mediatrackcapabilities-cursor-1 "§ 5.4.14 Extensions to MediaTrackCapabilities")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-displaycapturesurfacetype) exported [IDL](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#webidl-2120422013 "Jump to IDL declaration")

**Referenced in:**

- [§ 5.1 MediaDevices Additions](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-displaycapturesurfacetype-1 "§ 5.1 MediaDevices Additions")
- [§ 5.4 Constrainable Properties for Captured Display Surfaces](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-displaycapturesurfacetype-2 "§ 5.4 Constrainable Properties for Captured Display Surfaces")
- [§ 5.4.12 Extensions to MediaTrackConstraintSet](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-displaycapturesurfacetype-3 "§ 5.4.12 Extensions to MediaTrackConstraintSet")
- [§ 5.4.13 Extensions to MediaTrackSettings](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-displaycapturesurfacetype-4 "§ 5.4.13 Extensions to MediaTrackSettings")
- [§ 5.4.15 DisplayCaptureSurfaceType](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-displaycapturesurfacetype-5 "§ 5.4.15 DisplayCaptureSurfaceType") [(2)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-displaycapturesurfacetype-6 "Reference 2")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#idl-def-DisplayCaptureSurfaceType.monitor) exported [IDL](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#webidl-2120422013 "Jump to IDL declaration")

**Referenced in:**

- [§ 5.4.15 DisplayCaptureSurfaceType](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-idl-def-DisplayCaptureSurfaceType.monitor-1 "§ 5.4.15 DisplayCaptureSurfaceType")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#idl-def-DisplayCaptureSurfaceType.window) exported [IDL](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#webidl-2120422013 "Jump to IDL declaration")

**Referenced in:**

- [§ 5.4.3 CaptureController](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-idl-def-DisplayCaptureSurfaceType.window-1 "§ 5.4.3 CaptureController") [(2)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-idl-def-DisplayCaptureSurfaceType.window-2 "Reference 2")
- [§ 5.4.15 DisplayCaptureSurfaceType](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-idl-def-DisplayCaptureSurfaceType.window-3 "§ 5.4.15 DisplayCaptureSurfaceType")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#idl-def-DisplayCaptureSurfaceType.browser) exported [IDL](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#webidl-2120422013 "Jump to IDL declaration")

**Referenced in:**

- [§ 5.4.3 CaptureController](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-idl-def-DisplayCaptureSurfaceType.browser-1 "§ 5.4.3 CaptureController") [(2)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-idl-def-DisplayCaptureSurfaceType.browser-2 "Reference 2")
- [§ 5.4.15 DisplayCaptureSurfaceType](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-idl-def-DisplayCaptureSurfaceType.browser-3 "§ 5.4.15 DisplayCaptureSurfaceType")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dom-cursorcaptureconstraint) exported [IDL](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#webidl-1713755194 "Jump to IDL declaration")

**Referenced in:**

- [§ 5.4 Constrainable Properties for Captured Display Surfaces](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-cursorcaptureconstraint-1 "§ 5.4 Constrainable Properties for Captured Display Surfaces") [(2)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-cursorcaptureconstraint-2 "Reference 2")
- [§ 5.4.12 Extensions to MediaTrackConstraintSet](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-cursorcaptureconstraint-3 "§ 5.4.12 Extensions to MediaTrackConstraintSet")
- [§ 5.4.13 Extensions to MediaTrackSettings](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-cursorcaptureconstraint-4 "§ 5.4.13 Extensions to MediaTrackSettings")
- [§ 5.4.14 Extensions to MediaTrackCapabilities](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-cursorcaptureconstraint-5 "§ 5.4.14 Extensions to MediaTrackCapabilities")
- [§ 5.4.16 CursorCaptureConstraint](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-cursorcaptureconstraint-6 "§ 5.4.16 CursorCaptureConstraint") [(2)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dom-cursorcaptureconstraint-7 "Reference 2")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#idl-def-CursorCaptureConstraint.never) exported [IDL](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#webidl-1713755194 "Jump to IDL declaration")

**Referenced in:**

- [§ 5.4.16 CursorCaptureConstraint](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-idl-def-CursorCaptureConstraint.never-1 "§ 5.4.16 CursorCaptureConstraint") [(2)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-idl-def-CursorCaptureConstraint.never-2 "Reference 2")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#idl-def-CursorCaptureConstraint.always) exported [IDL](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#webidl-1713755194 "Jump to IDL declaration")

**Referenced in:**

- [§ 5.4.16 CursorCaptureConstraint](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-idl-def-CursorCaptureConstraint.always-1 "§ 5.4.16 CursorCaptureConstraint") [(2)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-idl-def-CursorCaptureConstraint.always-2 "Reference 2")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#idl-def-CursorCaptureConstraint.motion) exported [IDL](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#webidl-1713755194 "Jump to IDL declaration")

**Referenced in:**

- [§ 5.4.16 CursorCaptureConstraint](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-idl-def-CursorCaptureConstraint.motion-1 "§ 5.4.16 CursorCaptureConstraint") [(2)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-idl-def-CursorCaptureConstraint.motion-2 "Reference 2")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-display-capture) exported

**Referenced in:**

- Not referenced in this document.

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-active-user-consent)

**Referenced in:**

- [§ 5.1 MediaDevices Additions](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-active-user-consent-1 "§ 5.1 MediaDevices Additions")
- [§ 9.1.1 Capturing Audio](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-active-user-consent-2 "§ 9.1.1 Capturing Audio")
- [§ 9.2 Authorizing Display Capture](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-active-user-consent-3 "§ 9.2 Authorizing Display Capture")
- [§ 9.2.2 Elevated Permissions](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-active-user-consent-4 "§ 9.2.2 Elevated Permissions")

[Permalink](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#dfn-elevated-permissions)

**Referenced in:**

- [§ 5.1 MediaDevices Additions](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-elevated-permissions-1 "§ 5.1 MediaDevices Additions")
- [§ 9.1 Capturing Logical or Visible Display Surfaces](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-elevated-permissions-2 "§ 9.1 Capturing Logical or Visible Display Surfaces")
- [§ 9.2 Authorizing Display Capture](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-elevated-permissions-3 "§ 9.2 Authorizing Display Capture")
- [§ 9.2.2 Elevated Permissions](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-elevated-permissions-4 "§ 9.2.2 Elevated Permissions") [(2)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-elevated-permissions-5 "Reference 2") [(3)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-elevated-permissions-6 "Reference 3") [(4)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-elevated-permissions-7 "Reference 4") [(5)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-elevated-permissions-8 "Reference 5") [(6)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-elevated-permissions-9 "Reference 6") [(7)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-elevated-permissions-10 "Reference 7")
- [§ 9.2.3 Capabilities Depending on Elevated Permissions](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-elevated-permissions-11 "§ 9.2.3 Capabilities Depending on Elevated Permissions") [(2)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-elevated-permissions-12 "Reference 2") [(3)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-elevated-permissions-13 "Reference 3") [(4)](https://www.w3.org/TR/2026/WD-screen-capture-20260827/#ref-for-dfn-elevated-permissions-14 "Reference 4")

## A. References {#a-references}

### A.1 Normative references {#a-1-normative-references}

\[2DCONTEXT\]
: [HTML Canvas 2D Context](https://www.w3.org/TR/2dcontext/). Rik Cabanier; Jatinder Mann; Jay Munro; Tom Wiltzius; Ian Hickson. W3C. 28 January 2021. W3C Recommendation. URL: <https://www.w3.org/TR/2dcontext/>

\[css-values\]
: [CSS Values and Units Module Level 4](https://www.w3.org/TR/css-values-4/). Tab Atkins Jr.; Elika Etemad. W3C. 12 March 2024. W3C Working Draft. URL: <https://www.w3.org/TR/css-values-4/>

\[css-viewport\]
: [CSS Viewport Module Level 1](https://www.w3.org/TR/css-viewport-1/). Florian Rivoal; Emilio Cobos Álvarez. W3C. 25 January 2024. FPWD. URL: <https://www.w3.org/TR/css-viewport-1/>

\[cssom-view\]
: [CSSOM View Module](https://www.w3.org/TR/cssom-view-1/). Simon Fraser; Emilio Cobos Álvarez. W3C. 16 September 2025. W3C Working Draft. URL: <https://www.w3.org/TR/cssom-view-1/>

\[dom\]
: [DOM Standard](https://dom.spec.whatwg.org/). Anne van Kesteren. WHATWG. Living Standard. URL: <https://dom.spec.whatwg.org/>

\[ECMA-262\]
: [ECMAScript Language Specification](https://tc39.es/ecma262/multipage/). Ecma International. URL: <https://tc39.es/ecma262/multipage/>

\[GETUSERMEDIA\]
: [Media Capture and Streams](https://www.w3.org/TR/mediacapture-streams/). Cullen Jennings; Jan-Ivar Bruaroey; Henrik Boström; youenn fablet. W3C. 9 October 2025. CRD. URL: <https://www.w3.org/TR/mediacapture-streams/>

\[hr-time\]
: [High Resolution Time](https://www.w3.org/TR/hr-time-3/). Yoav Weiss. W3C. 24 March 2026. W3C Working Draft. URL: <https://www.w3.org/TR/hr-time-3/>

\[HTML\]
: [HTML Standard](https://html.spec.whatwg.org/multipage/). Anne van Kesteren; Domenic Denicola; Dominic Farolino; Ian Hickson; Philip Jägenstedt; Simon Pieters. WHATWG. Living Standard. URL: <https://html.spec.whatwg.org/multipage/>

\[infra\]
: [Infra Standard](https://infra.spec.whatwg.org/). Anne van Kesteren; Domenic Denicola. WHATWG. Living Standard. URL: <https://infra.spec.whatwg.org/>

\[Permissions\]
: [Permissions](https://www.w3.org/TR/permissions/). Marcos Caceres; Mike Taylor. W3C. 6 October 2025. W3C Working Draft. URL: <https://www.w3.org/TR/permissions/>

\[permissions-policy\]
: [Permissions Policy](https://www.w3.org/TR/permissions-policy-1/). Ian Clelland. W3C. 18 June 2026. W3C Working Draft. URL: <https://www.w3.org/TR/permissions-policy-1/>

\[RFC2119\]
: [Key words for use in RFCs to Indicate Requirement Levels](https://www.rfc-editor.org/info/rfc2119/). S. Bradner. IETF. March 1997. Best Current Practice. URL: <https://www.rfc-editor.org/info/rfc2119/>

\[RFC8174\]
: [Ambiguity of Uppercase vs Lowercase in RFC 2119 Key Words](https://www.rfc-editor.org/info/rfc8174/). B. Leiba. IETF. May 2017. Best Current Practice. URL: <https://www.rfc-editor.org/info/rfc8174/>

\[RTCWEB-SECURITY\]
: [Security Considerations for WebRTC](https://www.rfc-editor.org/info/rfc8826/). E. Rescorla. IETF. January 2021. Proposed Standard. URL: <https://www.rfc-editor.org/info/rfc8826/>

\[RTCWEB-SECURITY-ARCH\]
: [WebRTC Security Architecture](https://www.rfc-editor.org/info/rfc8827/). E. Rescorla. IETF. January 2021. Proposed Standard. URL: <https://www.rfc-editor.org/info/rfc8827/>

\[WEBIDL\]
: [Web IDL Standard](https://webidl.spec.whatwg.org/). Edgar Chen; Timothy Gu. WHATWG. Living Standard. URL: <https://webidl.spec.whatwg.org/>

### A.2 Informative references {#a-2-informative-references}

\[MEDIACAPTURE-DEPTH\]
: [Media Capture Depth Stream Extensions](https://www.w3.org/TR/mediacapture-depth/). Anssi Kostiainen; Ningxin Hu; Rijubrata Bhaumik; Rob Manson. W3C. 1 February 2022. W3C Working Draft. URL: <https://www.w3.org/TR/mediacapture-depth/>

\[WEBRTC\]
: [WebRTC: Real-Time Communication in Browsers](https://www.w3.org/TR/webrtc/). Cullen Jennings; Jan-Ivar Bruaroey; Henrik Boström; Florent Castelli. W3C. 13 March 2025. W3C Recommendation. URL: <https://www.w3.org/TR/webrtc/>

[↑](#title)
