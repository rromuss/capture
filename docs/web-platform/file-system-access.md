---
source_url: "https://wicg.github.io/file-system-access/"
downloaded_on: "2026-11-28"
---

# File System Access {#title}

> Local snapshot converted to Markdown.

[Draft Community Group Report](https://www.w3.org/standards/types/#CG-DRAFT), 10 October 2025

This version:
: <https://wicg.github.io/file-system-access/>

Issue Tracking:
: [GitHub](https://github.com/wicg/file-system-access/issues/)
: [Inline In Spec](#issues-index)

Editor:
: [Ming-Ying Chung](mailto:mych@chromium.org) (Google)

Former Editors:
: [Austin Sullivan](mailto:asully@chromium.org) (Google)
: [Marijn Kruisselbrink](mailto:mek@chromium.org) (Google)

[Copyright](https://www.w3.org/policies/#copyright) © 2025 the Contributors to the File System Access Specification, published by the [Web Platform Incubator Community Group](https://www.w3.org/community/wicg/) under the [W3C Community Contributor License Agreement (CLA)](https://www.w3.org/community/about/agreements/cla/). A human-readable [summary](http://www.w3.org/community/about/agreements/cla-deed/) is available.

------------------------------------------------------------------------

## Abstract

This document extends the API in [\[FS\]](https://wicg.github.io/file-system-access/#biblio-fs "File System Standard") to enable developers to build powerful web apps that interact with files on the user's local device. It builds on [File API](https://wicg.github.io/file-system-access/#biblio-file-api "File API") for file reading capabilities, and adds new API surface to enable modifying files, as well as working with directories.

## Status of this document {#status}

This specification was published by the [Web Platform Incubator Community Group](https://www.w3.org/community/wicg/). It is not a W3C Standard nor is it on the W3C Standards Track. Please note that under the [W3C Community Contributor License Agreement (CLA)](https://www.w3.org/community/about/agreements/cla/) there is a limited opt-out and other conditions apply. Learn more about [W3C Community and Business Groups](http://www.w3.org/community/).

## Table of Contents {#contents}

1.  [1 Introduction](#introduction)
2.  [2 Files and Directories](#files-and-directories)
    1.  [2.1 Concepts](#concepts)
    2.  [2.2 Permissions](#permissions)
    3.  [2.3 The `FileSystemHandle` interface](#api-filesystemhandle)
        1.  [2.3.1 The `queryPermission()` method](#api-filesystemhandle-querypermission)
        2.  [2.3.2 The `requestPermission()` method](#api-filesystemhandle-requestpermission)
3.  [3 Accessing Local File System](#local-filesystem)
    1.  [3.1 Local File System Permissions](#local-file-system-permissions)
    2.  [3.2 File picker options](#api-filepickeroptions)
        1.  [3.2.1 Accepted file types](#api-filepickeroptions-types)
        2.  [3.2.2 Starting Directory](#api-filepickeroptions-starting-directory)
    3.  [3.3 The `showOpenFilePicker()` method](https://wicg.github.io/file-system-access/#api-showopenfilepicker)
    4.  [3.4 The `showSaveFilePicker()` method](#api-showsavefilepicker)
    5.  [3.5 The `showDirectoryPicker()` method](#api-showdirectorypicker)
    6.  [3.6 Drag and Drop](#drag-and-drop)
4.  [4 Accessibility Considerations](#accessibility-considerations)
5.  [5 Privacy Considerations](#privacy-considerations)
    1.  [5.1 Users giving access to more, or more sensitive files than they intended.](#privacy-wide-access)
    2.  [5.2 Websites trying to use this API for tracking.](#privacy-tracking)
    3.  [5.3 First-party vs third-party contexts.](#privacy-third-party)
6.  [6 Security Considerations](#security-considerations)
    1.  [6.1 Malware](#security-malware)
    2.  [6.2 Ransomware attacks](#security-ransomware)
    3.  [6.3 Filling up a users disk](#filling-up-disk)
7.  [ Conformance](#w3c-conformance)
    1.  [ Document conventions](#w3c-conventions)
8.  [ Index](#index)
    1.  [ Terms defined by this specification](#index-defined-here)
    2.  [ Terms defined by reference](#index-defined-elsewhere)
9.  [ References](#references)
    1.  [ Normative References](#normative)
    2.  [ Informative References](#informative)
10. [ IDL Index](#idl-index)
11. [ Issues Index](#issues-index)

## 1. Introduction

*This section is non-normative.*

This API enables developers to build powerful apps that interact with other (non-Web) apps on the user's device via the device's file system. Prominent examples of applications where users expect this functionality are IDEs, photo and video editors, text editors, and more. After a user grants a web app access, this API allows the app to read or save changes directly to files and folders on the user's device. Beyond reading and writing files, this API provides the ability to open a directory and enumerate its contents. Additionally, web apps can use this API to store references to files and directories they've been given access to, allowing the web apps to later regain access to the same content without requiring the user to select the same file again.

This API is similar to [`<input type=file>`](https://html.spec.whatwg.org/multipage/input.html#file-upload-state-(type=file)) and [`<input type=file webkitdirectory>`](https://wicg.github.io/entries-api/#html-forms) [\[entries-api\]](https://wicg.github.io/file-system-access/#biblio-entries-api "File and Directory Entries API") in that user interaction happens through file and directory picker dialogs. Unlike those APIs, this API is currently purely a javascript API, and does not integrate with forms and/or input elements.

This API extends the API in [\[FS\]](https://wicg.github.io/file-system-access/#biblio-fs "File System Standard"), which specifies a [bucket file system](https://fs.spec.whatwg.org/#origin-private-file-system) which websites can get access to without having to first prompt the user for access.

## 2. Files and Directories

### 2.1. Concepts

A valid suffix code point is a [code point](https://infra.spec.whatwg.org/#code-point) that is [ASCII alphanumeric](https://infra.spec.whatwg.org/#ascii-alphanumeric), U+002B (+), or U+002E (.).

Note: These code points were chosen to support most pre-existing file formats. The vast majority of file extensions are purely alphanumeric, but compound extensions (such as `.tar.gz`) and extensions such as `.c++` for C++ source code are also fairly common, hence the inclusion of + and . as allowed code points.

### 2.2. Permissions

The `"file-system"` [powerful feature](https://w3c.github.io/permissions/#dfn-powerful-feature)'s permission-related algorithms and types are defined as follows:

[permission descriptor type](https://w3c.github.io/permissions/#dfn-permission-descriptor-type)

: [`FileSystemPermissionDescriptor`](https://wicg.github.io/file-system-access/#dictdef-filesystempermissiondescriptor), defined as:

  ``` webidl
  enum FileSystemPermissionMode {
    "read",
    "readwrite"
  };

  dictionary FileSystemPermissionDescriptor : PermissionDescriptor {
    required FileSystemHandle handle;
    FileSystemPermissionMode mode = "read";
  };
  ```

[permission state constraints](https://w3c.github.io/permissions/#dfn-permission-state-constraints)

: To determine [permission state constraints](https://w3c.github.io/permissions/#dfn-permission-state-constraints) for a [`FileSystemPermissionDescriptor`](https://wicg.github.io/file-system-access/#dictdef-filesystempermissiondescriptor) `desc`, run these steps:
  1.  Let `entry` be `desc`\[\"[`handle`](https://wicg.github.io/file-system-access/#dom-filesystempermissiondescriptor-handle)\"\]\'s *entry*.

  2.  If `entry` represents a [file system entry](https://fs.spec.whatwg.org/#entry) in a [bucket file system](https://fs.spec.whatwg.org/#origin-private-file-system), this descriptor's [permission state](https://w3c.github.io/permissions/#dfn-permission-state) must always be \"[`granted`](https://w3c.github.io/permissions/#dom-permissionstate-granted)\".

  3.  Otherwise, if `entry`'s [parent](https://fs.spec.whatwg.org/#entry-parent) is not null, this descriptor's [permission state](https://w3c.github.io/permissions/#dfn-permission-state) must be equal to the [permission state](https://w3c.github.io/permissions/#dfn-permission-state) for a descriptor with the same [`mode`](https://wicg.github.io/file-system-access/#dom-filesystempermissiondescriptor-mode), and a [`handle`](https://wicg.github.io/file-system-access/#dom-filesystempermissiondescriptor-handle) representing `entry`'s [parent](https://fs.spec.whatwg.org/#entry-parent).

  4.  Otherwise, if `desc`\[\"[`mode`](https://wicg.github.io/file-system-access/#dom-filesystempermissiondescriptor-mode)\"\] is \"[`readwrite`](https://wicg.github.io/file-system-access/#dom-filesystempermissionmode-readwrite)\":

      1.  Let `read state` be the [permission state](https://w3c.github.io/permissions/#dfn-permission-state) for a descriptor with the same [`handle`](https://wicg.github.io/file-system-access/#dom-filesystempermissiondescriptor-handle), but whose [`mode`](https://wicg.github.io/file-system-access/#dom-filesystempermissiondescriptor-mode) is \"[`read`](https://wicg.github.io/file-system-access/#dom-filesystempermissionmode-read)\".

      2.  If `read state` is not \"[`granted`](https://w3c.github.io/permissions/#dom-permissionstate-granted)\", this descriptor's [permission state](https://w3c.github.io/permissions/#dfn-permission-state) must be equal to `read state`.

Make these checks no longer associated with an entry. [\[whatwg/fs Issue #101\]](https://github.com/whatwg/fs/issues/101)

[permission request algorithm](https://wicg.github.io/permissions-request/#permission-request-algorithm)

: Given a [`FileSystemPermissionDescriptor`](https://wicg.github.io/file-system-access/#dictdef-filesystempermissiondescriptor) `desc` and a [`PermissionStatus`](https://w3c.github.io/permissions/#dom-permissionstatus) `status`, run these steps:
  1.  Run the [default permission query algorithm](https://w3c.github.io/permissions/#dfn-default-permission-query-algorithm) on `desc` and `status`.

  2.  If `status`'s [`state`](https://w3c.github.io/permissions/#dom-permissionstatus-state) is not \"[`prompt`](https://w3c.github.io/permissions/#dom-permissionstate-prompt)\", then abort these steps.

  3.  Let `settings` be `desc`\[\"[`handle`](https://wicg.github.io/file-system-access/#dom-filesystempermissiondescriptor-handle)\"\]\'s [relevant settings object](https://html.spec.whatwg.org/multipage/webappapis.html#relevant-settings-object).

  4.  Let `global` be `settings`'s [global object](https://html.spec.whatwg.org/multipage/webappapis.html#concept-settings-object-global).

  5.  If `global` is not a [`Window`](https://html.spec.whatwg.org/multipage/nav-history-apis.html#window), then [throw](https://webidl.spec.whatwg.org/#dfn-throw) a \"[`SecurityError`](https://webidl.spec.whatwg.org/#securityerror)\" [`DOMException`](https://webidl.spec.whatwg.org/#idl-DOMException).

  6.  If `global` does not have [transient activation](https://html.spec.whatwg.org/multipage/interaction.html#transient-activation), then [throw](https://webidl.spec.whatwg.org/#dfn-throw) a \"[`SecurityError`](https://webidl.spec.whatwg.org/#securityerror)\" [`DOMException`](https://webidl.spec.whatwg.org/#idl-DOMException).

  7.  If `settings`'s [origin](https://html.spec.whatwg.org/multipage/webappapis.html#concept-settings-object-origin) is not [same origin](https://html.spec.whatwg.org/multipage/browsers.html#same-origin) with `settings`'s [top-level origin](https://html.spec.whatwg.org/multipage/webappapis.html#concept-environment-top-level-origin), then [throw](https://webidl.spec.whatwg.org/#dfn-throw) a \"[`SecurityError`](https://webidl.spec.whatwg.org/#securityerror)\" [`DOMException`](https://webidl.spec.whatwg.org/#idl-DOMException).

  8.  [Request permission to use](https://w3c.github.io/permissions/#dfn-request-permission-to-use) `desc`.

  9.  Run the [default permission query algorithm](https://w3c.github.io/permissions/#dfn-default-permission-query-algorithm) on `desc` and `status`.

  Ideally this user activation requirement would be defined upstream. [\[WICG/permissions-request Issue #2\]](https://github.com/WICG/permissions-request/issues/2)

To query file system permission given a [`FileSystemHandle`](https://fs.spec.whatwg.org/#filesystemhandle) `handle` and a [`FileSystemPermissionMode`](https://wicg.github.io/file-system-access/#enumdef-filesystempermissionmode) `mode`, run these steps:

1.  Let `desc` be a [`FileSystemPermissionDescriptor`](https://wicg.github.io/file-system-access/#dictdef-filesystempermissiondescriptor).

2.  Set `desc`\[\"[`name`](https://w3c.github.io/permissions/#dom-permissiondescriptor-name)\"\] to \"[`file-system`](https://wicg.github.io/file-system-access/#dom-permissionname-file-system)\".

3.  Set `desc`\[\"[`handle`](https://wicg.github.io/file-system-access/#dom-filesystempermissiondescriptor-handle)\"\] to `handle`.

4.  Set `desc`\[\"[`mode`](https://wicg.github.io/file-system-access/#dom-filesystempermissiondescriptor-mode)\"\] to `mode`.

5.  Return `desc`'s [permission state](https://w3c.github.io/permissions/#dfn-permission-state).

To request file system permission given a [`FileSystemHandle`](https://fs.spec.whatwg.org/#filesystemhandle) `handle` and a [`FileSystemPermissionMode`](https://wicg.github.io/file-system-access/#enumdef-filesystempermissionmode) `mode`, run these steps:

1.  Let `desc` be a [`FileSystemPermissionDescriptor`](https://wicg.github.io/file-system-access/#dictdef-filesystempermissiondescriptor).

2.  Set `desc`\[\"[`name`](https://w3c.github.io/permissions/#dom-permissiondescriptor-name)\"\] to \"[`file-system`](https://wicg.github.io/file-system-access/#dom-permissionname-file-system)\".

3.  Set `desc`\[\"[`handle`](https://wicg.github.io/file-system-access/#dom-filesystempermissiondescriptor-handle)\"\] to `handle`.

4.  Set `desc`\[\"[`mode`](https://wicg.github.io/file-system-access/#dom-filesystempermissiondescriptor-mode)\"\] to `mode`.

5.  Let `status` be the result of running [create a PermissionStatus](https://w3c.github.io/permissions/#dfn-create-a-permissionstatus) for `desc`.

6.  Run the [permission request algorithm](https://wicg.github.io/permissions-request/#permission-request-algorithm) for the \"[`file-system`](https://wicg.github.io/file-system-access/#dom-permissionname-file-system)\" feature, given `desc` and `status`.

7.  Return `desc`'s [permission state](https://w3c.github.io/permissions/#dfn-permission-state).

Currently [`FileSystemPermissionMode`](https://wicg.github.io/file-system-access/#enumdef-filesystempermissionmode) can only be \"[`read`](https://wicg.github.io/file-system-access/#dom-filesystempermissionmode-read)\" or \"[`readwrite`](https://wicg.github.io/file-system-access/#dom-filesystempermissionmode-readwrite)\". In the future we might want to add a \"write\" mode as well to support write-only handles. [\[Issue #119\]](https://github.com/wicg/file-system-access/issues/119)

### 2.3. The [`FileSystemHandle`](https://fs.spec.whatwg.org/#filesystemhandle) interface {#api-filesystemhandle}

``` webidl
dictionary FileSystemHandlePermissionDescriptor {
  FileSystemPermissionMode mode = "read";
};

[Exposed=(Window,Worker), SecureContext, Serializable]
partial interface FileSystemHandle {
  Promise<PermissionState> queryPermission(optional FileSystemHandlePermissionDescriptor descriptor = {});
  Promise<PermissionState> requestPermission(optional FileSystemHandlePermissionDescriptor descriptor = {});
};
```

#### 2.3.1. The [`queryPermission()`](https://wicg.github.io/file-system-access/#dom-filesystemhandle-querypermission) method {#api-filesystemhandle-querypermission}

`status` = await `handle` . [`queryPermission`](https://wicg.github.io/file-system-access/#dom-filesystemhandle-querypermission)({ [`mode`](https://wicg.github.io/file-system-access/#dom-filesystemhandlepermissiondescriptor-mode) : \"[`read`](https://wicg.github.io/file-system-access/#dom-filesystempermissionmode-read)\" })\
`status` = await `handle` . [`queryPermission()`](https://wicg.github.io/file-system-access/#dom-filesystemhandle-querypermission)\
`status` = (await navigator.[`permissions`](https://w3c.github.io/permissions/#dom-navigator-permissions).[`query`](https://w3c.github.io/permissions/#dom-permissions-query)({ [`name`](https://w3c.github.io/permissions/#dom-permissiondescriptor-name) : \"[`file-system`](https://wicg.github.io/file-system-access/#dom-permissionname-file-system)\", [`handle`](https://wicg.github.io/file-system-access/#dom-filesystempermissiondescriptor-handle) : `handle` })).[`state`](https://w3c.github.io/permissions/#dom-permissionstatus-state)

: Queries the current state of the read permission of this handle. If this returns \"[`prompt`](https://w3c.github.io/permissions/#dom-permissionstate-prompt)\" the website will have to call [`requestPermission()`](https://wicg.github.io/file-system-access/#dom-filesystemhandle-requestpermission) before any operations on the handle can be done. If this returns \"[`denied`](https://w3c.github.io/permissions/#dom-permissionstate-denied)\" any operations will reject.

  Usually handles returned by the [local file system handle factories](https://wicg.github.io/file-system-access/#local-file-system-handle-factories) will initially return \"[`granted`](https://w3c.github.io/permissions/#dom-permissionstate-granted)\" for their read permission state, however other than through the user revoking permission, a handle retrieved from IndexedDB is also likely to return \"[`prompt`](https://w3c.github.io/permissions/#dom-permissionstate-prompt)\".

`status` = await `handle` . [`queryPermission`](https://wicg.github.io/file-system-access/#dom-filesystemhandle-querypermission)({ [`mode`](https://wicg.github.io/file-system-access/#dom-filesystemhandlepermissiondescriptor-mode) : \"[`readwrite`](https://wicg.github.io/file-system-access/#dom-filesystempermissionmode-readwrite)\" })\
`status` = (await navigator.[`permissions`](https://w3c.github.io/permissions/#dom-navigator-permissions).[`query`](https://w3c.github.io/permissions/#dom-permissions-query)({ [`name`](https://w3c.github.io/permissions/#dom-permissiondescriptor-name) : \"[`file-system`](https://wicg.github.io/file-system-access/#dom-permissionname-file-system)\", [`handle`](https://wicg.github.io/file-system-access/#dom-filesystempermissiondescriptor-handle) : `handle`, [`mode`](https://wicg.github.io/file-system-access/#dom-filesystempermissiondescriptor-mode) : \"[`readwrite`](https://wicg.github.io/file-system-access/#dom-filesystempermissionmode-readwrite)\" }).[`state`](https://w3c.github.io/permissions/#dom-permissionstatus-state)

: Queries the current state of the write permission of this handle. If this returns \"[`prompt`](https://w3c.github.io/permissions/#dom-permissionstate-prompt)\", attempting to modify the file or directory this handle represents will require user activation and will result in a confirmation prompt being shown to the user. However if the state of the read permission of this handle is also \"[`prompt`](https://w3c.github.io/permissions/#dom-permissionstate-prompt)\" the website will need to call [`requestPermission()`](https://wicg.github.io/file-system-access/#dom-filesystemhandle-requestpermission). There is no automatic prompting for read access when attempting to read from a file or directory.

**The integration with the permissions API's [`query()`](https://w3c.github.io/permissions/#dom-permissions-query) method is not yet implemented in Chrome.**

The `queryPermission(``descriptor``)` method, when invoked, must run these steps:

1.  Let `result` be [a new promise](https://webidl.spec.whatwg.org/#a-new-promise).

2.  Run the following steps [in parallel](https://html.spec.whatwg.org/multipage/infrastructure.html#in-parallel):

    1.  Let `state` be the result of [querying file system permission](https://wicg.github.io/file-system-access/#querying-file-system-permission) given **[this](https://webidl.spec.whatwg.org/#this)** and `descriptor`\[\"[`mode`](https://wicg.github.io/file-system-access/#dom-filesystemhandlepermissiondescriptor-mode)\"\].

    2.  [Resolve](https://webidl.spec.whatwg.org/#resolve) `result` with `state`.

3.  Return `result`.

#### 2.3.2. The [`requestPermission()`](https://wicg.github.io/file-system-access/#dom-filesystemhandle-requestpermission) method {#api-filesystemhandle-requestpermission}

`status` = await `handle` . [`requestPermission`](https://wicg.github.io/file-system-access/#dom-filesystemhandle-requestpermission)({ [`mode`](https://wicg.github.io/file-system-access/#dom-filesystemhandlepermissiondescriptor-mode) : \"[`read`](https://wicg.github.io/file-system-access/#dom-filesystempermissionmode-read)\" })\
`status` = await `handle` . [`requestPermission()`](https://wicg.github.io/file-system-access/#dom-filesystemhandle-requestpermission)

: If the state of the read permission of this handle is anything other than \"[`prompt`](https://w3c.github.io/permissions/#dom-permissionstate-prompt)\", this will return that state directly. If it is \"[`prompt`](https://w3c.github.io/permissions/#dom-permissionstate-prompt)\" however, user activation is needed and this will show a confirmation prompt to the user. The new read permission state is then returned, depending on the user's response to the prompt.

`status` = await `handle` . [`requestPermission`](https://wicg.github.io/file-system-access/#dom-filesystemhandle-requestpermission)({ [`mode`](https://wicg.github.io/file-system-access/#dom-filesystemhandlepermissiondescriptor-mode) : \"[`readwrite`](https://wicg.github.io/file-system-access/#dom-filesystempermissionmode-readwrite)\" })

: If the state of the write permission of this handle is anything other than \"[`prompt`](https://w3c.github.io/permissions/#dom-permissionstate-prompt)\", this will return that state directly. If the status of the read permission of this handle is \"[`denied`](https://w3c.github.io/permissions/#dom-permissionstate-denied)\" this will return that.

  Otherwise the state of the write permission is \"[`prompt`](https://w3c.github.io/permissions/#dom-permissionstate-prompt)\" and this will show a confirmation prompt to the user. The new write permission state is then returned, depending on what the user selected.

The `requestPermission(``descriptor``)` method, when invoked, must run these steps:

1.  Let `result` be [a new promise](https://webidl.spec.whatwg.org/#a-new-promise).

2.  Run the following steps [in parallel](https://html.spec.whatwg.org/multipage/infrastructure.html#in-parallel):

    1.  Let `state` be the result of [requesting file system permission](https://wicg.github.io/file-system-access/#requesting-file-system-permission) given **[this](https://webidl.spec.whatwg.org/#this)** and `descriptor`\[\"[`mode`](https://wicg.github.io/file-system-access/#dom-filesystemhandlepermissiondescriptor-mode)\"\]. If that throws an exception, [reject](https://webidl.spec.whatwg.org/#reject) `result` with that exception and abort.

    2.  [Resolve](https://webidl.spec.whatwg.org/#resolve) `result` with `state`.

3.  Return `result`.

## 3. Accessing Local File System {#local-filesystem}

``` webidl
enum WellKnownDirectory {
  "desktop",
  "documents",
  "downloads",
  "music",
  "pictures",
  "videos",
};

typedef (WellKnownDirectory or FileSystemHandle) StartInDirectory;

dictionary FilePickerAcceptType {
    USVString description = "";
    record<USVString, (USVString or sequence<USVString>)> accept;
};

dictionary FilePickerOptions {
    sequence<FilePickerAcceptType> types;
    boolean excludeAcceptAllOption = false;
    DOMString id;
    StartInDirectory startIn;
};

dictionary OpenFilePickerOptions : FilePickerOptions {
    boolean multiple = false;
};

dictionary SaveFilePickerOptions : FilePickerOptions {
    USVString? suggestedName;
};

dictionary DirectoryPickerOptions {
    DOMString id;
    StartInDirectory startIn;
    FileSystemPermissionMode mode = "read";
};

[SecureContext]
partial interface Window {
    Promise<sequence<FileSystemFileHandle>> showOpenFilePicker(optional OpenFilePickerOptions options = {});
    Promise<FileSystemFileHandle> showSaveFilePicker(optional SaveFilePickerOptions options = {});
    Promise<FileSystemDirectoryHandle> showDirectoryPicker(optional DirectoryPickerOptions options = {});
};
```

The [`showOpenFilePicker()`](https://wicg.github.io/file-system-access/#dom-window-showopenfilepicker), [`showSaveFilePicker()`](https://wicg.github.io/file-system-access/#dom-window-showsavefilepicker) and [`showDirectoryPicker()`](https://wicg.github.io/file-system-access/#dom-window-showdirectorypicker) methods are together known as the local file system handle factories.

Note: What is referred to as the \"local file system\" in this spec, does not have to strictly refer to the file system on the local device. What we call the local file system could just as well be backed by a cloud provider. For example on Chrome OS these file pickers will also let you pick files and directories on Google Drive.

**In Chrome versions earlier than 85, this was implemented as a generic `chooseFileSystemEntries` method.**

### 3.1. Local File System Permissions

The fact that the user picked the specific files returned by the [local file system handle factories](https://wicg.github.io/file-system-access/#local-file-system-handle-factories) in a prompt should be treated by the user agent as the user intending to grant read access to the website for the returned files. As such, at the time the promise returned by one of the [local file system handle factories](https://wicg.github.io/file-system-access/#local-file-system-handle-factories) resolves, [permission state](https://w3c.github.io/permissions/#dfn-permission-state) for a descriptor with [`handle`](https://wicg.github.io/file-system-access/#dom-filesystempermissiondescriptor-handle) set to the returned handle, and [`mode`](https://wicg.github.io/file-system-access/#dom-filesystempermissiondescriptor-mode) set to \"[`read`](https://wicg.github.io/file-system-access/#dom-filesystempermissionmode-read)\" should be \"[`granted`](https://w3c.github.io/permissions/#dom-permissionstate-granted)\".

Additionally for calls to [`showSaveFilePicker`](https://wicg.github.io/file-system-access/#dom-window-showsavefilepicker) the [permission state](https://w3c.github.io/permissions/#dfn-permission-state) for a descriptor with [`handle`](https://wicg.github.io/file-system-access/#dom-filesystempermissiondescriptor-handle) set to the returned handle, and [`mode`](https://wicg.github.io/file-system-access/#dom-filesystempermissiondescriptor-mode) set to \"[`readwrite`](https://wicg.github.io/file-system-access/#dom-filesystempermissionmode-readwrite)\" should be \"[`granted`](https://w3c.github.io/permissions/#dom-permissionstate-granted)\".

To verify that an `environment` is allowed to show a file picker, run these steps:

1.  If `environment`'s [origin](https://html.spec.whatwg.org/multipage/webappapis.html#concept-settings-object-origin) is an [opaque origin](https://html.spec.whatwg.org/multipage/browsers.html#concept-origin-opaque), return [a promise rejected with](https://webidl.spec.whatwg.org/#a-promise-rejected-with) a \"[`SecurityError`](https://webidl.spec.whatwg.org/#securityerror)\" [`DOMException`](https://webidl.spec.whatwg.org/#idl-DOMException).

2.  If `environment`'s [origin](https://html.spec.whatwg.org/multipage/webappapis.html#concept-settings-object-origin) is not [same origin](https://html.spec.whatwg.org/multipage/browsers.html#same-origin) with `environment`'s [top-level origin](https://html.spec.whatwg.org/multipage/webappapis.html#concept-environment-top-level-origin), return [a promise rejected with](https://webidl.spec.whatwg.org/#a-promise-rejected-with) a \"[`SecurityError`](https://webidl.spec.whatwg.org/#securityerror)\" [`DOMException`](https://webidl.spec.whatwg.org/#idl-DOMException).

3.  Let `global` be `environment`'s [global object](https://html.spec.whatwg.org/multipage/webappapis.html#concept-settings-object-global).

4.  If `global` does not have [transient activation](https://html.spec.whatwg.org/multipage/interaction.html#transient-activation), then [throw](https://webidl.spec.whatwg.org/#dfn-throw) a \"[`SecurityError`](https://webidl.spec.whatwg.org/#securityerror)\" [`DOMException`](https://webidl.spec.whatwg.org/#idl-DOMException).

### 3.2. File picker options {#api-filepickeroptions}

#### 3.2.1. Accepted file types {#api-filepickeroptions-types}

The [`showOpenFilePicker(options)`](https://wicg.github.io/file-system-access/#dom-window-showopenfilepicker) and [`showSaveFilePicker(options)`](https://wicg.github.io/file-system-access/#dom-window-showsavefilepicker) methods accept a [`FilePickerOptions`](https://wicg.github.io/file-system-access/#dictdef-filepickeroptions) argument, which lets the website specify the types of files the file picker will let the user select.

Each entry in [`types`](https://wicg.github.io/file-system-access/#dom-filepickeroptions-types) specifies a single user selectable option for filtering the files displayed in the file picker.

Each option consists of an optional [`description`](https://wicg.github.io/file-system-access/#dom-filepickeraccepttype-description) and a number of MIME types and extensions (specified as a mapping of MIME type to a list of extensions). If no description is provided one will be generated. Extensions have to be strings that start with a \".\" and only contain [valid suffix code points](https://wicg.github.io/file-system-access/#valid-suffix-code-point). Additionally extensions are limited to a length of 16 code points.

In addition to complete MIME types, \"\*\" can be used as the subtype of a MIME type to match for example all image formats with \"image/\*\".

Websites should always provide both MIME types and file extensions for each option. On platforms that only use file extensions to describe file types user agents can match on the extensions, while on platforms that don't use extensions, user agents can match on MIME type.

By default the file picker will also include an option to not apply any filter, letting the user select any file. Set [`excludeAcceptAllOption`](https://wicg.github.io/file-system-access/#dom-filepickeroptions-excludeacceptalloption) to `true` to not include this option in the file picker.

For example , the following options will let the user pick one of three different filters. One for text files (either plain text or HTML), one for images, and a third one that doesn't apply any filter and lets the user select any file.

``` text
const options = {
  types: [
    {
      description: 'Text Files',
      accept: {
        'text/plain': ['.txt', '.text'],
        'text/html': ['.html', '.htm']
      }
    },
    {
      description: 'Images',
      accept: {
        'image/*': ['.png', '.gif', '.jpeg', '.jpg']
      }
    }
  ],
};
```

On the other hand, the following example will only let the user select SVG files. The dialog will not show an option to not apply any filters.

``` text
const options = {
  types: [
    {
      accept: {
        'image/svg+xml': '.svg'
      }
    },
  ],
  excludeAcceptAllOption: true
};
```

To process accept types, given [`FilePickerOptions`](https://wicg.github.io/file-system-access/#dictdef-filepickeroptions) `options`, run these steps:

1.  Let `accepts options` be a empty [list](https://infra.spec.whatwg.org/#list) of [tuples](https://infra.spec.whatwg.org/#tuple) consisting of a description and a filter.

2.  [For each](https://infra.spec.whatwg.org/#list-iterate) `type` of `options`\[\"[`types`](https://wicg.github.io/file-system-access/#dom-filepickeroptions-types)\"\]:

    1.  [For each](https://infra.spec.whatwg.org/#map-iterate) `typeString` → `suffixes` of `type`\[\"[`accept`](https://wicg.github.io/file-system-access/#dom-filepickeraccepttype-accept)\"\]:

        1.  Let `parsedType` be the result of [parse a MIME type](https://mimesniff.spec.whatwg.org/#parse-a-mime-type) with `typeString`.

        2.  If `parsedType` is failure, then [throw](https://webidl.spec.whatwg.org/#dfn-throw) a [`TypeError`](https://webidl.spec.whatwg.org/#exceptiondef-typeerror).

        3.  If `parsedType`'s [parameters](https://mimesniff.spec.whatwg.org/#parameters) are not empty, then [throw](https://webidl.spec.whatwg.org/#dfn-throw) a [`TypeError`](https://webidl.spec.whatwg.org/#exceptiondef-typeerror).

        4.  If `suffixes` is a string:

            1.  [Validate a suffix](https://wicg.github.io/file-system-access/#validate-a-suffix) given `suffixes`.

        5.  Otherwise, [for each](https://infra.spec.whatwg.org/#list-iterate) `suffix` of `suffixes`:

            1.  [Validate a suffix](https://wicg.github.io/file-system-access/#validate-a-suffix) given `suffix`.

    2.  Let `filter` be these steps, given a `filename` (a [string](https://infra.spec.whatwg.org/#string)) and a `type` (a [MIME type](https://mimesniff.spec.whatwg.org/#mime-type)):

        1.  [For each](https://infra.spec.whatwg.org/#map-iterate) `typeString` → `suffixes` of `type`\[\"[`accept`](https://wicg.github.io/file-system-access/#dom-filepickeraccepttype-accept)\"\]:

        2.  Let `parsedType` be the result of [parse a MIME type](https://mimesniff.spec.whatwg.org/#parse-a-mime-type) with `typeString`.

            1.  If `parsedType`'s [subtype](https://mimesniff.spec.whatwg.org/#subtype) is \"\*\":

                1.  If `parsedType`'s [type](https://mimesniff.spec.whatwg.org/#type) is \"\*\", return `true`.

                2.  If `parsedType`'s [type](https://mimesniff.spec.whatwg.org/#type) is `type`'s [type](https://mimesniff.spec.whatwg.org/#type), return `true`.

            2.  `parsedType`'s [essence](https://mimesniff.spec.whatwg.org/#mime-type-essence) is `type`'s [essence](https://mimesniff.spec.whatwg.org/#mime-type-essence), return `true`.

            3.  If `suffixes` is a string, set `suffixes` to « `suffixes` ».

            4.  [For each](https://infra.spec.whatwg.org/#list-iterate) `suffix` of `suffixes`:

                1.  If `filename` ends with `suffix`, return `true`.

        3.  Return `false`.

    3.  Let `description` be `type`\[\"[`description`](https://wicg.github.io/file-system-access/#dom-filepickeraccepttype-description)\"\].

    4.  If `description` is an empty string, set `description` to some user understandable string describing `filter`.

    5.  [Append](https://infra.spec.whatwg.org/#list-append) (`description`, `filter`) to `accepts options`.

3.  If either `accepts options` is [empty](https://infra.spec.whatwg.org/#list-empty), or `options`\[\"[`excludeAcceptAllOption`](https://wicg.github.io/file-system-access/#dom-filepickeroptions-excludeacceptalloption)\"\] is `false`:

    1.  Let `description` be a user understandable string describing \"all files\".

        1.  Let `filter` be an algorithm that returns `true`.

        2.  [Append](https://infra.spec.whatwg.org/#list-append) (`description`, `filter`) to `accepts options`.

4.  If `accepts options` is empty, then [throw](https://webidl.spec.whatwg.org/#dfn-throw) a [`TypeError`](https://webidl.spec.whatwg.org/#exceptiondef-typeerror).

5.  Return `accepts options`.

To validate a suffix `suffix`, run the following steps:

1.  If `suffix` does not [start with](https://infra.spec.whatwg.org/#string-starts-with) \".\", then [throw](https://webidl.spec.whatwg.org/#dfn-throw) a [`TypeError`](https://webidl.spec.whatwg.org/#exceptiondef-typeerror).

2.  If `suffix` contains any [code points](https://infra.spec.whatwg.org/#code-point) that are not [valid suffix code points](https://wicg.github.io/file-system-access/#valid-suffix-code-point), then [throw](https://webidl.spec.whatwg.org/#dfn-throw) a [`TypeError`](https://webidl.spec.whatwg.org/#exceptiondef-typeerror).

3.  If `suffix` ends with \".\", then [throw](https://webidl.spec.whatwg.org/#dfn-throw) a [`TypeError`](https://webidl.spec.whatwg.org/#exceptiondef-typeerror).

4.  If `suffix`'s [length](https://infra.spec.whatwg.org/#string-length) is more than 16, then [throw](https://webidl.spec.whatwg.org/#dfn-throw) a [`TypeError`](https://webidl.spec.whatwg.org/#exceptiondef-typeerror).

#### 3.2.2. Starting Directory {#api-filepickeroptions-starting-directory}

The [`id`](https://wicg.github.io/file-system-access/#dom-filepickeroptions-id) and [`startIn`](https://wicg.github.io/file-system-access/#dom-filepickeroptions-startin) fields can be specified to suggest the directory in which the file picker opens.

If neither of these options are specified, the user agent remembers the last directory a file or directory was picked from, and new pickers will start out in that directory. By specifying an [`id`](https://wicg.github.io/file-system-access/#dom-filepickeroptions-id) the user agent can remember different directories for different IDs (user agents will only remember directories for a limited number of IDs).

``` text
// If a mapping exists from this ID to a previousy picked directory, start in
// this directory. Otherwise, a mapping will be created from this ID to the
// directory of the resulting file picker invocation.
const options = {
  id: 'foo',
};
```

Specifying [`startIn`](https://wicg.github.io/file-system-access/#dom-filepickeroptions-startin) as a [`FileSystemFileHandle`](https://fs.spec.whatwg.org/#filesystemfilehandle) will result in the dialog starting in the parent directory of that file, while passing in a [`FileSystemDirectoryHandle`](https://fs.spec.whatwg.org/#filesystemdirectoryhandle) will result in the dialog to start in the passed in directory. These take precedence even if an explicit [`id`](https://wicg.github.io/file-system-access/#dom-filepickeroptions-id) is also passed in.

For example, given a [`FileSystemDirectoryHandle`](https://fs.spec.whatwg.org/#filesystemdirectoryhandle) `project_dir`, the following will show a file picker that starts out in that directory:

``` text
// The picker will open to the directory of |project_dir| regardless of whether
// 'foo' has a valid mapping.
const options = {
  id: 'foo',
  startIn: |project_dir|,
};
```

The [`id`](https://wicg.github.io/file-system-access/#dom-filepickeroptions-id) and [`startIn`](https://wicg.github.io/file-system-access/#dom-filepickeroptions-startin) fields control only the directory the picker opens to. In the above example, it cannot be assumed that the [`id`](https://wicg.github.io/file-system-access/#dom-filepickeroptions-id) \'foo\' will map to the same directory as `project_dir` once the file picker operation has completed.

Specifying [`startIn`](https://wicg.github.io/file-system-access/#dom-filepickeroptions-startin) as a [`WellKnownDirectory`](https://wicg.github.io/file-system-access/#enumdef-wellknowndirectory) will result in the dialog starting in that directory, unless an explicit [`id`](https://wicg.github.io/file-system-access/#dom-filepickeroptions-id) was also passed in which has a mapping to a valid directory.

Below is an example of specifying both an [`id`](https://wicg.github.io/file-system-access/#dom-filepickeroptions-id) and [`startIn`](https://wicg.github.io/file-system-access/#dom-filepickeroptions-startin) as a [`WellKnownDirectory`](https://wicg.github.io/file-system-access/#enumdef-wellknowndirectory). If there is an existing mapping from the given ID to a path, this mapping is used. Otherwise, the path suggested via the [`WellKnownDirectory`](https://wicg.github.io/file-system-access/#enumdef-wellknowndirectory) is used.

``` text
// First time specifying the ID 'foo'. It is not mapped to a directory.
// The file picker will fall back to opening to the Downloads directory. TODO: link this.
const options = {
  id: 'foo',  // Unmapped.
  startIn: "downloads",  // Start here.
};

// Later...

// The ID 'foo' might or might not be mapped. For example, the mapping for this ID
// might have been evicted.
const options = {
  id: 'foo',  // Maybe mapped. If so, start here.
  startIn: "downloads",  // Otherwise, start here.
};
```

**The [`startIn`](https://wicg.github.io/file-system-access/#dom-filepickeroptions-startin) and [`id`](https://wicg.github.io/file-system-access/#dom-filepickeroptions-id) options were first introduced in Chrome 91.**

A user agent holds a recently picked directory map, which is a [map](https://infra.spec.whatwg.org/#ordered-map) of [origins](https://html.spec.whatwg.org/multipage/browsers.html#concept-origin) to [path id maps](https://wicg.github.io/file-system-access/#path-id-map).

A path id map is a [map](https://infra.spec.whatwg.org/#ordered-map) of [valid path ids](https://wicg.github.io/file-system-access/#valid-path-id) to paths.

A valid path id is a [string](https://infra.spec.whatwg.org/#string) where each character is [ASCII alphanumeric](https://infra.spec.whatwg.org/#ascii-alphanumeric) or \"\_\" or \"-\".

To prevent a [path id map](https://wicg.github.io/file-system-access/#path-id-map) from growing without a bound, user agents should implement some mechanism to limit how many recently picked directories will be remembered. This can for example be done by evicting least recently used entries. User agents should allow at least 16 entries to be stored in a [path id map](https://wicg.github.io/file-system-access/#path-id-map).

The `WellKnownDirectory` enum lets a website pick one of several well-known directories. The exact paths the various values of this enum map to is [implementation-defined](https://infra.spec.whatwg.org/#implementation-defined) (and in some cases these might not even represent actual paths on disk). The following list describes the meaning of each of the values, and gives possible example paths on different operating systems:

`"desktop"`

: The user's Desktop directory, if such a thing exists. For example this could be `C:\Documents and Settings\username\Desktop`, `/Users/username/Desktop`, or `/home/username/Desktop`.

`"documents"`

: Directory in which documents created by the user would typically be stored. For example `C:\Documents and Settings\username\My Documents`, `/Users/username/Documents`, or `/home/username/Documents`.

`"downloads"`

: Directory where downloaded files would typically be stored. For example `C:\Documents and Settings\username\Downloads`, `/Users/username/Downloads`, or `/home/username/Downloads`.

`"music"`

: Directory where audio files would typically be stored. For example `C:\Documents and Settings\username\My Documents\My Music`, `/Users/username/Music`, or `/home/username/Music`.

`"pictures"`

: Directory where photos and other still images would typically be stored. For example `C:\Documents and Settings\username\My Documents\My Pictures`, `/Users/username/Pictures`, or `/home/username/Pictures`.

`"videos"`

: Directory where videos/movies would typically be stored. For example `C:\Documents and Settings\username\My Documents\My Videos`, `/Users/username/Movies`, or `/home/username/Videos`.

\[ `handle` \] = await window . [`showOpenFilePicker()`](https://wicg.github.io/file-system-access/#dom-window-showopenfilepicker)\
\[ `handle` \] = await window . [`showOpenFilePicker`](https://wicg.github.io/file-system-access/#dom-window-showopenfilepicker)({ [`multiple`](https://wicg.github.io/file-system-access/#dom-openfilepickeroptions-multiple): false })

: Shows a file picker that lets a user select a single existing file, returning a handle for the selected file.

handles = await window . [`showOpenFilePicker`](https://wicg.github.io/file-system-access/#dom-window-showopenfilepicker)({ [`multiple`](https://wicg.github.io/file-system-access/#dom-openfilepickeroptions-multiple): true })

: Shows a file picker that lets a user select multiple existing files, returning handles for the selected files.

  Additional options can be passed to [`showOpenFilePicker()`](https://wicg.github.io/file-system-access/#dom-window-showopenfilepicker) to indicate the types of files the website wants the user to select and the directory in which the file picker will open. See [§ 3.2 File picker options](#api-filepickeroptions) for details.

  The `showOpenFilePicker(``options``)` method, when invoked, must run these steps:
  1.  Let `environment` be **[this](https://webidl.spec.whatwg.org/#this)**'s [relevant settings object](https://html.spec.whatwg.org/multipage/webappapis.html#relevant-settings-object).

  2.  Let `accepts options` be the result of [processing accept types](https://wicg.github.io/file-system-access/#process-accept-types) given `options`.

  3.  Let `starting directory` be the result of [determining the directory the picker will start in](https://wicg.github.io/file-system-access/#wellknowndirectory-determine-the-directory-the-picker-will-start-in) given `options`\[\"[`id`](https://wicg.github.io/file-system-access/#dom-filepickeroptions-id)\"\], `options`\[\"[`startIn`](https://wicg.github.io/file-system-access/#dom-filepickeroptions-startin)\"\], and `environment`.

  4.  Let `global` be `environment`'s [global object](https://html.spec.whatwg.org/multipage/webappapis.html#concept-settings-object-global).

  5.  Verify that `environment` [is allowed to show a file picker](https://wicg.github.io/file-system-access/#is-allowed-to-show-a-file-picker).

  6.  Let `p` be [a new promise](https://webidl.spec.whatwg.org/#a-new-promise).

  7.  Run the following steps [in parallel](https://html.spec.whatwg.org/multipage/infrastructure.html#in-parallel):

      1.  Optionally, wait until any prior execution of this algorithm has terminated.

      2.  Let `filePickerOptions` be an empty [map](https://infra.spec.whatwg.org/#ordered-map).

      3.  Set `filePickerOptions`\[\"multiple\"\] to `options`\[\"[`multiple`](https://wicg.github.io/file-system-access/#dom-openfilepickeroptions-multiple)\"\].

      4.  Let `dismissed` be the result of [WebDriver BiDi file dialog opened](https://www.w3.org/TR/webdriver-bidi/#webdriver-bidi-file-dialog-opened) with null and `filePickerOptions`.

      5.  If `dismissed` is false:

          1.  Display a prompt to the user requesting that the user pick some files. If `filePickerOptions`\[\"multiple\"\] is false, there must be no more than one file selected; otherwise any number may be selected.

              The displayed prompt should let the user pick one of the `accepts options` to filter the list of displayed files. Exactly how this is implemented, and what this prompt looks like is [implementation-defined](https://infra.spec.whatwg.org/#implementation-defined).

              When possible, this prompt should start out showing `starting directory`.

          2.  Wait for the user to have made their selection.

      6.  If `dismissed` is true or if the user dismissed the prompt without making a selection, [reject](https://webidl.spec.whatwg.org/#reject) `p` with an \"[`AbortError`](https://webidl.spec.whatwg.org/#aborterror)\" [`DOMException`](https://webidl.spec.whatwg.org/#idl-DOMException) and abort.

      7.  Let `entries` be a [list](https://infra.spec.whatwg.org/#list) of [file entries](https://fs.spec.whatwg.org/#file) representing the selected files or directories.

      8.  Let `result` be a empty [list](https://infra.spec.whatwg.org/#list).

      9.  [For each](https://infra.spec.whatwg.org/#list-iterate) `entry` of `entries`:

          1.  If `entry` is deemed [too sensitive or dangerous](https://wicg.github.io/file-system-access/#wellknowndirectory-too-sensitive-or-dangerous) to be exposed to this website by the user agent:

              1.  Inform the user that the selected files or directories can't be exposed to this website.

              2.  At the discretion of the user agent, either go back to the beginning of these [in parallel](https://html.spec.whatwg.org/multipage/infrastructure.html#in-parallel) steps, or [reject](https://webidl.spec.whatwg.org/#reject) `p` with an \"[`AbortError`](https://webidl.spec.whatwg.org/#aborterror)\" [`DOMException`](https://webidl.spec.whatwg.org/#idl-DOMException) and abort.

          2.  Add a new [`FileSystemFileHandle`](https://fs.spec.whatwg.org/#filesystemfilehandle) associated with `entry` to `result`.

      10. [Remember a picked directory](https://wicg.github.io/file-system-access/#wellknowndirectory-remember-a-picked-directory) given `options`\[\"[`id`](https://wicg.github.io/file-system-access/#dom-filepickeroptions-id)\"\], `entries`\[0\] and `environment`.

      11. Perform the [activation notification](https://html.spec.whatwg.org/multipage/interaction.html#activation-notification) steps in `global`'s [browsing context](https://html.spec.whatwg.org/multipage/nav-history-apis.html#window-bc).

          Note: This lets a website immediately perform operations on the returned handles that might require user activation, such as requesting more permissions.

      12. [Resolve](https://webidl.spec.whatwg.org/#resolve) `p` with `result`.

  8.  Return `p`.

  ### 3.4. The [`showSaveFilePicker()`](https://wicg.github.io/file-system-access/#dom-window-showsavefilepicker) method {#api-showsavefilepicker}

  `handle` = await window . [`showSaveFilePicker`](https://wicg.github.io/file-system-access/#dom-window-showsavefilepicker)( `options` )
  Shows a file picker that lets a user select a single file, returning a handle for the selected file. The selected file does not have to exist already. If the selected file does not exist a new empty file is created before this method returns, otherwise the existing file is cleared before this method returned.

  `handle` = await window . [`showSaveFilePicker`](https://wicg.github.io/file-system-access/#dom-window-showsavefilepicker)({ [`suggestedName`](https://wicg.github.io/file-system-access/#dom-savefilepickeroptions-suggestedname): \"README.md\" })
  Shows a file picker with the suggested \"README.md\" file name pre-filled as the default file name to save as.

  Additional `options` can be passed to [`showSaveFilePicker()`](https://wicg.github.io/file-system-access/#dom-window-showsavefilepicker) to indicate the types of files the website wants the user to select and the directory in which the file picker will open. See [§ 3.2 File picker options](#api-filepickeroptions) for details.

  **The [`suggestedName`](https://wicg.github.io/file-system-access/#dom-savefilepickeroptions-suggestedname) option was first introduced in Chrome 91.**

  The `showSaveFilePicker(``options``)` method, when invoked, must run these steps:
  1.  Let `environment` be **[this](https://webidl.spec.whatwg.org/#this)**'s [relevant settings object](https://html.spec.whatwg.org/multipage/webappapis.html#relevant-settings-object).

  2.  Let `accepts options` be the result of [processing accept types](https://wicg.github.io/file-system-access/#process-accept-types) given `options`.

  3.  Let `starting directory` be the result of [determining the directory the picker will start in](https://wicg.github.io/file-system-access/#wellknowndirectory-determine-the-directory-the-picker-will-start-in) given `options`\[\"[`id`](https://wicg.github.io/file-system-access/#dom-filepickeroptions-id)\"\], `options`\[\"[`startIn`](https://wicg.github.io/file-system-access/#dom-filepickeroptions-startin)\"\] and `environment`.

  4.  Let `global` be `environment`'s [global object](https://html.spec.whatwg.org/multipage/webappapis.html#concept-settings-object-global).

  5.  Verify that `environment` [is allowed to show a file picker](https://wicg.github.io/file-system-access/#is-allowed-to-show-a-file-picker).

  6.  Let `p` be [a new promise](https://webidl.spec.whatwg.org/#a-new-promise).

  7.  Run the following steps [in parallel](https://html.spec.whatwg.org/multipage/infrastructure.html#in-parallel):

      1.  Optionally, wait until any prior execution of this algorithm has terminated.

      2.  Display a prompt to the user requesting that the user pick exactly one file. The displayed prompt should let the user pick one of the `accepts options` to filter the list of displayed files. Exactly how this is implemented, and what this prompt looks like is [implementation-defined](https://infra.spec.whatwg.org/#implementation-defined). If `accepts options` are displayed in the UI, the selected option should also be used to suggest an extension to append to a user provided file name, but this is not required. In particular user agents are free to ignore potentially dangerous suffixes such as those ending in `".lnk"` or `".local"`.

          When possible, this prompt should start out showing `starting directory`.

          If `options`\[\"[`suggestedName`](https://wicg.github.io/file-system-access/#dom-savefilepickeroptions-suggestedname)\"\] [exists](https://infra.spec.whatwg.org/#map-exists) and is not null, the file picker prompt will be pre-filled with the `options`\[\"[`suggestedName`](https://wicg.github.io/file-system-access/#dom-savefilepickeroptions-suggestedname)\"\] as the default name to save as. The interaction between the [`suggestedName`](https://wicg.github.io/file-system-access/#dom-savefilepickeroptions-suggestedname) and `accepts options` is [implementation-defined](https://infra.spec.whatwg.org/#implementation-defined). If the [`suggestedName`](https://wicg.github.io/file-system-access/#dom-savefilepickeroptions-suggestedname) is deemed too dangerous, user agents should ignore or sanitize the suggested file name, similar to the sanitization done when fetching something *as a download*.

          Note: A user agent could for example pick whichever option in `accepts options` that matches [`suggestedName`](https://wicg.github.io/file-system-access/#dom-savefilepickeroptions-suggestedname) as the default filter.

      3.  Wait for the user to have made their selection.

      4.  If the user dismissed the prompt without making a selection, [reject](https://webidl.spec.whatwg.org/#reject) `p` with an \"[`AbortError`](https://webidl.spec.whatwg.org/#aborterror)\" [`DOMException`](https://webidl.spec.whatwg.org/#idl-DOMException) and abort.

      5.  Let `entry` be a [file entry](https://fs.spec.whatwg.org/#file) representing the selected file.

      6.  If `entry` is deemed [too sensitive or dangerous](https://wicg.github.io/file-system-access/#wellknowndirectory-too-sensitive-or-dangerous) to be exposed to this website by the user agent:

          1.  Inform the user that the selected files or directories can't be exposed to this website.

          2.  At the discretion of the user agent, either go back to the beginning of these [in parallel](https://html.spec.whatwg.org/multipage/infrastructure.html#in-parallel) steps, or [reject](https://webidl.spec.whatwg.org/#reject) `p` with an \"[`AbortError`](https://webidl.spec.whatwg.org/#aborterror)\" [`DOMException`](https://webidl.spec.whatwg.org/#idl-DOMException) and abort.

      7.  Set `entry`'s [binary data](https://fs.spec.whatwg.org/#file-entry-binary-data) to an empty [byte sequence](https://infra.spec.whatwg.org/#byte-sequence).

      8.  Set `result` to a new [`FileSystemFileHandle`](https://fs.spec.whatwg.org/#filesystemfilehandle) associated with `entry`.

      9.  [Remember a picked directory](https://wicg.github.io/file-system-access/#wellknowndirectory-remember-a-picked-directory) given `options`\[\"[`id`](https://wicg.github.io/file-system-access/#dom-filepickeroptions-id)\"\], `entry` and `environment`.

      10. Perform the [activation notification](https://html.spec.whatwg.org/multipage/interaction.html#activation-notification) steps in `global`'s [browsing context](https://html.spec.whatwg.org/multipage/nav-history-apis.html#window-bc).

          Note: This lets a website immediately perform operations on the returned handles that might require user activation, such as requesting more permissions.

      11. [Resolve](https://webidl.spec.whatwg.org/#resolve) `p` with `result`.

  8.  Return `p`.

  ### 3.5. The [`showDirectoryPicker()`](https://wicg.github.io/file-system-access/#dom-window-showdirectorypicker) method {#api-showdirectorypicker}

  `handle` = await window . [`showDirectoryPicker()`](https://wicg.github.io/file-system-access/#dom-window-showdirectorypicker)
  `handle` = await window . [`showDirectoryPicker()`](https://wicg.github.io/file-system-access/#dom-window-showdirectorypicker)({ [`mode`](https://wicg.github.io/file-system-access/#dom-directorypickeroptions-mode): \'read\' })
  Shows a directory picker that lets the user select a single directory, returning a handle for the selected directory if the user grants read permission.

  `handle` = await window . [`showDirectoryPicker()`](https://wicg.github.io/file-system-access/#dom-window-showdirectorypicker)({ [`mode`](https://wicg.github.io/file-system-access/#dom-directorypickeroptions-mode): \'readwrite\' })
  Shows a directory picker that lets the user select a single directory, returning a handle for the selected directory. The user agent can combine read and write permission requests on this handle into one subsequent prompt.

  The [`id`](https://wicg.github.io/file-system-access/#dom-directorypickeroptions-id) and [`startIn`](https://wicg.github.io/file-system-access/#dom-directorypickeroptions-startin) fields behave identically to the [`id`](https://wicg.github.io/file-system-access/#dom-filepickeroptions-id) and [`startIn`](https://wicg.github.io/file-system-access/#dom-filepickeroptions-startin) fields, respectively. See [§ 3.2.2 Starting Directory](#api-filepickeroptions-starting-directory) for details on how to use these fields.

  The `showDirectoryPicker(``options``)` method, when invoked, must run these steps:
  1.  Let `environment` be **[this](https://webidl.spec.whatwg.org/#this)**'s [relevant settings object](https://html.spec.whatwg.org/multipage/webappapis.html#relevant-settings-object).

  2.  Let `starting directory` be the result of [determining the directory the picker will start in](https://wicg.github.io/file-system-access/#wellknowndirectory-determine-the-directory-the-picker-will-start-in) given `options`\[\"[`id`](https://wicg.github.io/file-system-access/#dom-directorypickeroptions-id)\"\], `options`\[\"[`startIn`](https://wicg.github.io/file-system-access/#dom-directorypickeroptions-startin)\"\] and `environment`.

  3.  Let `global` be `environment`'s [global object](https://html.spec.whatwg.org/multipage/webappapis.html#concept-settings-object-global).

  4.  Verify that `environment` [is allowed to show a file picker](https://wicg.github.io/file-system-access/#is-allowed-to-show-a-file-picker).

  5.  Let `p` be [a new promise](https://webidl.spec.whatwg.org/#a-new-promise).

  6.  Run the following steps [in parallel](https://html.spec.whatwg.org/multipage/infrastructure.html#in-parallel):

      1.  Optionally, wait until any prior execution of this algorithm has terminated.

      2.  Let `filePickerOptions` be an empty [map](https://infra.spec.whatwg.org/#ordered-map).

      3.  Set `filePickerOptions`\[\"multiple\"\] to false.

      4.  Let `dismissed` be the result of [WebDriver BiDi file dialog opened](https://www.w3.org/TR/webdriver-bidi/#webdriver-bidi-file-dialog-opened) with null and `filePickerOptions`.

      5.  If `dismissed` is false:

          1.  Display a prompt to the user requesting that the user pick a directory.

              When possible, this prompt should start out showing `starting directory`.

          2.  Wait for the user to have made their selection.

      6.  If `dismissed` is true or if the user dismissed the prompt without making a selection, [reject](https://webidl.spec.whatwg.org/#reject) `p` with an \"[`AbortError`](https://webidl.spec.whatwg.org/#aborterror)\" [`DOMException`](https://webidl.spec.whatwg.org/#idl-DOMException) and abort.

      7.  Let `entry` be a [directory entry](https://fs.spec.whatwg.org/#directory) representing the selected directory.

      8.  If `entry` is deemed [too sensitive or dangerous](https://wicg.github.io/file-system-access/#wellknowndirectory-too-sensitive-or-dangerous) to be exposed to this website by the user agent:

          1.  Inform the user that the selected files or directories can't be exposed to this website.

          2.  At the discretion of the user agent, either go back to the beginning of these [in parallel](https://html.spec.whatwg.org/multipage/infrastructure.html#in-parallel) steps, or [reject](https://webidl.spec.whatwg.org/#reject) `p` with an \"[`AbortError`](https://webidl.spec.whatwg.org/#aborterror)\" [`DOMException`](https://webidl.spec.whatwg.org/#idl-DOMException) and abort.

      9.  Set `result` to a new [`FileSystemDirectoryHandle`](https://fs.spec.whatwg.org/#filesystemdirectoryhandle) associated with `entry`.

      10. [Remember a picked directory](https://wicg.github.io/file-system-access/#wellknowndirectory-remember-a-picked-directory) given `options`\[\"[`id`](https://wicg.github.io/file-system-access/#dom-directorypickeroptions-id)\"\], `entry` and `environment`.

      11. Let `desc` be a [`FileSystemPermissionDescriptor`](https://wicg.github.io/file-system-access/#dictdef-filesystempermissiondescriptor).

      12. Set `desc`\[\"[`name`](https://w3c.github.io/permissions/#dom-permissiondescriptor-name)\"\] to \"[`file-system`](https://wicg.github.io/file-system-access/#dom-permissionname-file-system)\".

      13. Set `desc`\[\"[`handle`](https://wicg.github.io/file-system-access/#dom-filesystempermissiondescriptor-handle)\"\] to `result`.

      14. Set `desc`\[\"[`mode`](https://wicg.github.io/file-system-access/#dom-filesystempermissiondescriptor-mode)\"\] to `options`\[\"[`mode`](https://wicg.github.io/file-system-access/#dom-directorypickeroptions-mode)\"\].

      15. Let `status` be the result of running [create a PermissionStatus](https://w3c.github.io/permissions/#dfn-create-a-permissionstatus) for `desc`.

      16. Perform the [activation notification](https://html.spec.whatwg.org/multipage/interaction.html#activation-notification) steps in `global`'s [browsing context](https://html.spec.whatwg.org/multipage/nav-history-apis.html#window-bc).

      17. [Request permission to use](https://w3c.github.io/permissions/#dfn-request-permission-to-use) `desc`.

      18. Run the [default permission query algorithm](https://w3c.github.io/permissions/#dfn-default-permission-query-algorithm) on `desc` and `status`.

      19. If `status` is not \"[`granted`](https://w3c.github.io/permissions/#dom-permissionstate-granted)\", [reject](https://webidl.spec.whatwg.org/#reject) `result` with a \"[`AbortError`](https://webidl.spec.whatwg.org/#aborterror)\" [`DOMException`](https://webidl.spec.whatwg.org/#idl-DOMException) and abort.

      20. Perform the [activation notification](https://html.spec.whatwg.org/multipage/interaction.html#activation-notification) steps in `global`'s [browsing context](https://html.spec.whatwg.org/multipage/nav-history-apis.html#window-bc).

      21. [Resolve](https://webidl.spec.whatwg.org/#resolve) `p` with `result`.

  7.  Return `p`.

  ### 3.6. Drag and Drop

  ``` webidl
  partial interface DataTransferItem {
      Promise<FileSystemHandle?> getAsFileSystemHandle();
  };
  ```

  During a *drag-and-drop operation*, dragged file and directory items are associated with [file entries](https://fs.spec.whatwg.org/#file) and [directory entries](https://fs.spec.whatwg.org/#directory) respectively.

  `handle` = await item . [`getAsFileSystemHandle()`](https://wicg.github.io/file-system-access/#dom-datatransferitem-getasfilesystemhandle)
  Returns a [`FileSystemFileHandle`](https://fs.spec.whatwg.org/#filesystemfilehandle) object if the dragged item is a file and a [`FileSystemDirectoryHandle`](https://fs.spec.whatwg.org/#filesystemdirectoryhandle) object if the dragged item is a directory.

  The `getAsFileSystemHandle()` method steps are:

  1.  If the [`DataTransferItem`](https://html.spec.whatwg.org/multipage/dnd.html#datatransferitem) object is not in the [read/write mode](https://html.spec.whatwg.org/multipage/dnd.html#concept-dnd-rw) or the [read-only mode](https://html.spec.whatwg.org/multipage/dnd.html#concept-dnd-ro), return [a promise resolved with](https://webidl.spec.whatwg.org/#a-promise-resolved-with) `null`.

  2.  If the [the drag data item kind](https://html.spec.whatwg.org/multipage/dnd.html#the-drag-data-item-kind) is not *File*, then return [a promise resolved with](https://webidl.spec.whatwg.org/#a-promise-resolved-with) `null`.

  3.  Let `p` be [a new promise](https://webidl.spec.whatwg.org/#a-new-promise).

  4.  Run the following steps [in parallel](https://html.spec.whatwg.org/multipage/infrastructure.html#in-parallel):

      1.  Let `entry` be the [file system entry](https://fs.spec.whatwg.org/#entry) representing the dragged file or directory.

      2.  If `entry` is a [file entry](https://fs.spec.whatwg.org/#file):

          1.  Let `handle` be a [`FileSystemFileHandle`](https://fs.spec.whatwg.org/#filesystemfilehandle) associated with `entry`.

      3.  Else if `entry` is a [directory entry](https://fs.spec.whatwg.org/#directory):

          1.  Let `handle` be a [`FileSystemDirectoryHandle`](https://fs.spec.whatwg.org/#filesystemdirectoryhandle) associated with `entry`.

      4.  [Resolve](https://webidl.spec.whatwg.org/#resolve) `p` with `entry`.

  5.  Return `p`.

  Handling drag and drop of files and directories:
  ``` text
  elem.addEventListener('dragover', (e) => {
    // Prevent navigation.
    e.preventDefault();
  });

  elem.addEventListener('drop', async (e) => {
    e.preventDefault();

    const fileHandlesPromises = [...e.dataTransfer.items]
      .filter(item => item.kind === 'file')
      .map(item => item.getAsFileSystemHandle());

    for await (const handle of fileHandlesPromises) {
      if (handle.kind === 'directory') {
        console.log(`Directory: ${handle.name}`);
      } else {
        console.log(`File: ${handle.name}`);
      }
    }
  });
  ```

  This currently does not block access to [too sensitive or dangerous](https://wicg.github.io/file-system-access/#wellknowndirectory-too-sensitive-or-dangerous) directories, to be consistent with other APIs that give access to dropped files and directories. This is inconsistent with the [local file system handle factories](https://wicg.github.io/file-system-access/#local-file-system-handle-factories) though, so we might want to reconsider this.

  ## 4. Accessibility Considerations

  *This section is non-normative.*

  When this specification is used to present information in the user interface, implementors will want to follow the OS level accessibility guidelines for the platform.

  ## 5. Privacy Considerations

  *This section is non-normative.*

  This API does not give websites any more read access to data than the existing `<input type=file>` and `<input type=file webkitdirectory>` APIs already do. Furthermore similarly to those APIs, all access to files and directories is explicitly gated behind a file or directory picker.

  There are however several major privacy risks with this new API:

  ### 5.1. Users giving access to more, or more sensitive files than they intended. {#privacy-wide-access}

  This isn't a new risk with this API, but user agents should try to make sure that users are aware of what exactly they're giving websites access to. This is particularly important when giving access to a directory, where it might not be immediately clear to a user just how many files actually exist in that directory.

  A related risk is having a user give access to particularly sensitive data. This could include some of a user agent's configuration data, network cache or cookie store, or operating system configuration data such as password files. To protect against this, user agents are encouraged to restrict which directories a user is allowed to select in a directory picker, and potentially even restrict which files the user is allowed to select. This will make it much harder to accidentally give access to a directory that contains particularly sensitive data. Care must be taken to strike the right balance between restricting what the API can access while still having the API be useful. After all, this API intentionally lets the user use websites to interact with some of their most private personal data.

  Examples of directories that user agents might want to restrict as being too sensitive or dangerous include:

  - The directory or directories containing the user agent itself.

  - Directories where the user agent stores [website storage](https://storage.spec.whatwg.org/#site-storage).

  - Directories containing system files (such as `C:\Windows` on Windows).

  - Directories such as `/dev/`, `/sys`, and `/proc` on Linux that would give access to low-level devices.

  - A user's entire \"home\" directory. Individual files and directories inside the home directory should still be allowed, but user agents should not generally let users give blanket access to the entire directory.

  - The default directory for downloads, if the user agent has such a thing. Individual files inside the directory again should be allowed, but the whole directory would risk leaking more data than a user realizes.

  - Files with names that end in `.lnk`, when selecting a file to write to. Writing to these files on Windows is similar to creating symlinks on other operating systems, and as such can be used to attempt to trick users into giving access to files they didn't intend to expose.

  - Files with names that end in `.local`, when selecting a file to write to. Windows uses these files to decide what DLLs to load, and as such writing to these files could be used to cause code to be executed.

  ### 5.2. Websites trying to use this API for tracking. {#privacy-tracking}

  This API could be used by websites to track the user across clearing browsing data. This is because, in contrast with existing file access APIs, user agents are able to grant persistent access to files or directories and can re-prompt. In combination with the ability to write to files, websites will be able to persist an identifier on the users\' disk. Clearing browsing data will not affect those files in any way, making these identifiers persist through those actions.

  This risk is somewhat mitigated by the fact that clearing browsing data will clear all handles that a website had persisted (for example in IndexedDB), so websites won't have any handles to re-prompt for permission after browsing data was cleared. Furthermore user agents are encouraged to make it clear what files and directories a website has access to, and to automatically expire permission grants except for particularly well trusted origins (for example persistent permissions could be limited to \"installed\" web applications).

  User agents also are encouraged to provide a way for users to revoke permissions granted. Clearing browsing data is expected to revoke all permissions as well.

  ### 5.3. First-party vs third-party contexts. {#privacy-third-party}

  In third-party contexts (e.g. an iframe whose origin does not match that of the top-level frame) websites can't gain access to data they don't already have access to. This includes both getting access to new files or directories via the [local file system handle factories](https://wicg.github.io/file-system-access/#local-file-system-handle-factories), as well as requesting more permissions to existing handles via the [`requestPermission`](https://wicg.github.io/file-system-access/#dom-filesystemhandle-requestpermission) API.

  Handles can also only be post-messaged to same-origin destinations. Attempts to send a handle to a cross-origin destination will result in a [`messageerror`](https://html.spec.whatwg.org/multipage/indices.html#event-messageerror) event.

  ## 6. Security Considerations

  *This section is non-normative.*

  This API gives websites the ability to modify existing files on disk, as well as write to new files. This has a couple of important security considerations:

  ### 6.1. Malware {#security-malware}

  This API could be used by websites to try to store and/or execute malware on the users system. To mitigate this risk, this API does not provide any way to mark files as executable (on the other hand files that are already executable likely remain that way, even after the files are modified through this API). Furthermore user agents are encouraged to apply things like Mark-of-the-Web to files created or modified by this API.

  Finally, user agents are encouraged to verify the contents of files modified by this API via malware scans and safe browsing checks, unless some kind of external strong trust relation already exists. This of course has effects on the performance characteristics of this API.

  ### 6.2. Ransomware attacks {#security-ransomware}

  Another risk factor is that of ransomware attacks. The limitations described above regarding blocking access to certain sensitive directories helps limit the damage such an attack can do. Additionally user agents can grant write access to files at whatever granularity they deem appropriate.

  ### 6.3. Filling up a users disk {#filling-up-disk}

  Other than files in a [bucket file system](https://fs.spec.whatwg.org/#origin-private-file-system), files written by this API are not subject to [storage quota](https://storage.spec.whatwg.org/#storage-quota). As such websites can fill up a users disk without being limited by quota, which could leave a users device in a bad state (do note that even with storage that is subject to [storage quota](https://storage.spec.whatwg.org/#storage-quota) it is still possible to fill up, or come close to filling up, a users disk, since [storage quota](https://storage.spec.whatwg.org/#storage-quota) in general is not dependent on the amount of available disk space).

  Without this API websites can write data to disk not subject to quota limitations already by triggering downloads of large files (potentially created client side, to not incur any network overhead). While the presence of [`truncate()`](https://fs.spec.whatwg.org/#dom-filesystemwritablefilestream-truncate) and writing at a potentially really large offset past the end of a file makes it much easier and lower cost to create large files, on most file systems such files should not actually take up as much disk space as most commonly used file systems support sparse files (and thus wouldn't actually store the NUL bytes generated by resizing a file or seeking past the end of it).

  Whatever mitigations user agents use to guard against websites filling up a disk via either quota managed storage or the existing downloads mechanism should also be employed when websites use this API to write to disk.

## Conformance {#w3c-conformance}

### Document conventions {#w3c-conventions}

Conformance requirements are expressed with a combination of descriptive assertions and RFC 2119 terminology. The key words "MUST", "MUST NOT", "REQUIRED", "SHALL", "SHALL NOT", "SHOULD", "SHOULD NOT", "RECOMMENDED", "MAY", and "OPTIONAL" in the normative parts of this document are to be interpreted as described in RFC 2119. However, for readability, these words do not appear in all uppercase letters in this specification.

All of the text of this specification is normative except sections explicitly marked as non-normative, examples, and notes. [\[RFC2119\]](https://wicg.github.io/file-system-access/#biblio-rfc2119 "Key words for use in RFCs to Indicate Requirement Levels")

Examples in this specification are introduced with the words "for example" or are set apart from the normative text with `class="example"`, like this:

This is an example of an informative example.

Informative notes begin with the word "Note" and are set apart from the normative text with `class="note"`, like this:

Note, this is an informative note.

## Index

### Terms defined by this specification {#index-defined-here}

- [accept](https://wicg.github.io/file-system-access/#dom-filepickeraccepttype-accept), in § 3
- [description](https://wicg.github.io/file-system-access/#dom-filepickeraccepttype-description), in § 3
- [\"desktop\"](https://wicg.github.io/file-system-access/#dom-wellknowndirectory-desktop), in § 3.2.2
- [determine the directory the picker will start in](https://wicg.github.io/file-system-access/#wellknowndirectory-determine-the-directory-the-picker-will-start-in), in § 3.2.2
- [DirectoryPickerOptions](https://wicg.github.io/file-system-access/#dictdef-directorypickeroptions), in § 3
- [\"documents\"](https://wicg.github.io/file-system-access/#dom-wellknowndirectory-documents), in § 3.2.2
- [\"downloads\"](https://wicg.github.io/file-system-access/#dom-wellknowndirectory-downloads), in § 3.2.2
- [excludeAcceptAllOption](https://wicg.github.io/file-system-access/#dom-filepickeroptions-excludeacceptalloption), in § 3
- [FilePickerAcceptType](https://wicg.github.io/file-system-access/#dictdef-filepickeraccepttype), in § 3
- [FilePickerOptions](https://wicg.github.io/file-system-access/#dictdef-filepickeroptions), in § 3
- [\"file-system\"](https://wicg.github.io/file-system-access/#dom-permissionname-file-system), in § 2.2
- [FileSystemHandlePermissionDescriptor](https://wicg.github.io/file-system-access/#dictdef-filesystemhandlepermissiondescriptor), in § 2.3
- [FileSystemPermissionDescriptor](https://wicg.github.io/file-system-access/#dictdef-filesystempermissiondescriptor), in § 2.2
- [FileSystemPermissionMode](https://wicg.github.io/file-system-access/#enumdef-filesystempermissionmode), in § 2.2
- [getAsFileSystemHandle()](https://wicg.github.io/file-system-access/#dom-datatransferitem-getasfilesystemhandle), in § 3.6
- [handle](https://wicg.github.io/file-system-access/#dom-filesystempermissiondescriptor-handle), in § 2.2
- id
  - [dict-member for DirectoryPickerOptions](https://wicg.github.io/file-system-access/#dom-directorypickeroptions-id), in § 3
  - [dict-member for FilePickerOptions](https://wicg.github.io/file-system-access/#dom-filepickeroptions-id), in § 3
- [is allowed to show a file picker](https://wicg.github.io/file-system-access/#is-allowed-to-show-a-file-picker), in § 3.1
- [local file system handle factories](https://wicg.github.io/file-system-access/#local-file-system-handle-factories), in § 3
- mode
  - [dict-member for DirectoryPickerOptions](https://wicg.github.io/file-system-access/#dom-directorypickeroptions-mode), in § 3
  - [dict-member for FileSystemHandlePermissionDescriptor](https://wicg.github.io/file-system-access/#dom-filesystemhandlepermissiondescriptor-mode), in § 2.3
  - [dict-member for FileSystemPermissionDescriptor](https://wicg.github.io/file-system-access/#dom-filesystempermissiondescriptor-mode), in § 2.2
- [multiple](https://wicg.github.io/file-system-access/#dom-openfilepickeroptions-multiple), in § 3
- [\"music\"](https://wicg.github.io/file-system-access/#dom-wellknowndirectory-music), in § 3.2.2
- [OpenFilePickerOptions](https://wicg.github.io/file-system-access/#dictdef-openfilepickeroptions), in § 3
- [path id map](https://wicg.github.io/file-system-access/#path-id-map), in § 3.2.2
- [\"pictures\"](https://wicg.github.io/file-system-access/#dom-wellknowndirectory-pictures), in § 3.2.2
- [process accept types](https://wicg.github.io/file-system-access/#process-accept-types), in § 3.2.1
- [query file system permission](https://wicg.github.io/file-system-access/#querying-file-system-permission), in § 2.2
- [querying file system permission](https://wicg.github.io/file-system-access/#querying-file-system-permission), in § 2.2
- [queryPermission()](https://wicg.github.io/file-system-access/#dom-filesystemhandle-querypermission), in § 2.3.1
- [queryPermission(descriptor)](https://wicg.github.io/file-system-access/#dom-filesystemhandle-querypermission), in § 2.3.1
- [\"read\"](https://wicg.github.io/file-system-access/#dom-filesystempermissionmode-read), in § 2.2
- [\"readwrite\"](https://wicg.github.io/file-system-access/#dom-filesystempermissionmode-readwrite), in § 2.2
- [recently picked directory map](https://wicg.github.io/file-system-access/#recently-picked-directory-map), in § 3.2.2
- [remember a picked directory](https://wicg.github.io/file-system-access/#wellknowndirectory-remember-a-picked-directory), in § 3.2.2
- [request file system permission](https://wicg.github.io/file-system-access/#requesting-file-system-permission), in § 2.2
- [requesting file system permission](https://wicg.github.io/file-system-access/#requesting-file-system-permission), in § 2.2
- [requestPermission()](https://wicg.github.io/file-system-access/#dom-filesystemhandle-requestpermission), in § 2.3.2
- [requestPermission(descriptor)](https://wicg.github.io/file-system-access/#dom-filesystemhandle-requestpermission), in § 2.3.2
- [SaveFilePickerOptions](https://wicg.github.io/file-system-access/#dictdef-savefilepickeroptions), in § 3
- [showDirectoryPicker()](https://wicg.github.io/file-system-access/#dom-window-showdirectorypicker), in § 3.5
- [showDirectoryPicker(options)](https://wicg.github.io/file-system-access/#dom-window-showdirectorypicker), in § 3.5
- [showOpenFilePicker()](https://wicg.github.io/file-system-access/#dom-window-showopenfilepicker), in § 3.3
- [showOpenFilePicker(options)](https://wicg.github.io/file-system-access/#dom-window-showopenfilepicker), in § 3.3
- [showSaveFilePicker()](https://wicg.github.io/file-system-access/#dom-window-showsavefilepicker), in § 3.4
- [showSaveFilePicker(options)](https://wicg.github.io/file-system-access/#dom-window-showsavefilepicker), in § 3.4
- startIn
  - [dict-member for DirectoryPickerOptions](https://wicg.github.io/file-system-access/#dom-directorypickeroptions-startin), in § 3
  - [dict-member for FilePickerOptions](https://wicg.github.io/file-system-access/#dom-filepickeroptions-startin), in § 3
- [StartInDirectory](https://wicg.github.io/file-system-access/#typedefdef-startindirectory), in § 3
- [suggestedName](https://wicg.github.io/file-system-access/#dom-savefilepickeroptions-suggestedname), in § 3
- [too sensitive or dangerous](https://wicg.github.io/file-system-access/#wellknowndirectory-too-sensitive-or-dangerous), in § 5.1
- [types](https://wicg.github.io/file-system-access/#dom-filepickeroptions-types), in § 3
- [validate a suffix](https://wicg.github.io/file-system-access/#validate-a-suffix), in § 3.2.1
- [valid path id](https://wicg.github.io/file-system-access/#valid-path-id), in § 3.2.2
- [valid suffix code point](https://wicg.github.io/file-system-access/#valid-suffix-code-point), in § 2.1
- [\"videos\"](https://wicg.github.io/file-system-access/#dom-wellknowndirectory-videos), in § 3.2.2
- [WellKnownDirectory](https://wicg.github.io/file-system-access/#enumdef-wellknowndirectory), in § 3.2.2

### Terms defined by reference {#index-defined-elsewhere}

- \[FS\] defines the following terms:
  - FileSystemDirectoryHandle
  - FileSystemFileHandle
  - FileSystemHandle
  - binary data
  - bucket file system
  - directory entry
  - file entry
  - file system entry
  - is in a bucket file system
  - locating an entry
  - locator
  - parent
  - truncate(size)
- \[HTML\] defines the following terms:
  - DataTransferItem
  - Serializable
  - Window
  - activation notification
  - browsing context
  - environment settings object
  - global object
  - in parallel
  - messageerror
  - opaque origin
  - origin
  - origin (for environment settings object)
  - read-only mode
  - Read/write mode
  - relevant settings object
  - same origin
  - the drag data item kind
  - top-level origin
  - transient activation
- \[INFRA\] defines the following terms:
  - append
  - ASCII alphanumeric
  - byte sequence
  - code point
  - empty
  - exist
  - for each (for list)
  - for each (for map)
  - implementation-defined
  - length
  - list
  - map
  - starts with
  - string
  - tuple
- \[MIMESNIFF\] defines the following terms:
  - essence
  - MIME type
  - parameters
  - parse a MIME type
  - subtype
  - type
- \[PERMISSIONS\] defines the following terms:
  - PermissionDescriptor
  - PermissionState
  - PermissionStatus
  - create a PermissionStatus
  - default permission query algorithm
  - denied
  - granted
  - name
  - permission descriptor type
  - permission state
  - permission state constraints
  - permissions
  - powerful feature
  - prompt
  - query()
  - request permission to use
  - state
- \[PERMISSIONS-REQUEST\] defines the following terms:
  - permission request algorithm
- \[STORAGE\] defines the following terms:
  - storage
  - storage quota
- \[WEBDRIVER-BIDI\] defines the following terms:
  - WebDriver BiDi file dialog opened
- \[WEBIDL\] defines the following terms:
  - AbortError
  - DOMException
  - DOMString
  - Exposed
  - Promise
  - SecureContext
  - SecurityError
  - TypeError
  - USVString
  - a new promise
  - a promise rejected with
  - a promise resolved with
  - boolean
  - record
  - reject
  - resolve
  - sequence
  - this
  - throw

## References

### Normative References {#normative}

\[FS\]
: Austin Sullivan. [File System Standard](https://fs.spec.whatwg.org/). Living Standard. URL: <https://fs.spec.whatwg.org/>

\[HTML\]
: Anne van Kesteren; et al. [HTML Standard](https://html.spec.whatwg.org/multipage/). Living Standard. URL: <https://html.spec.whatwg.org/multipage/>

\[INFRA\]
: Anne van Kesteren; Domenic Denicola. [Infra Standard](https://infra.spec.whatwg.org/). Living Standard. URL: <https://infra.spec.whatwg.org/>

\[MIMESNIFF\]
: Gordon P. Hemsley. [MIME Sniffing Standard](https://mimesniff.spec.whatwg.org/). Living Standard. URL: <https://mimesniff.spec.whatwg.org/>

\[PERMISSIONS\]
: Marcos Caceres; Mike Taylor. [Permissions](https://w3c.github.io/permissions/). URL: <https://w3c.github.io/permissions/>

\[PERMISSIONS-REQUEST\]
: [Requesting Permissions](https://wicg.github.io/permissions-request/). Draft Community Group Report. URL: <https://wicg.github.io/permissions-request/>

\[RFC2119\]
: S. Bradner. [Key words for use in RFCs to Indicate Requirement Levels](https://datatracker.ietf.org/doc/html/rfc2119). March 1997. Best Current Practice. URL: <https://datatracker.ietf.org/doc/html/rfc2119>

\[STORAGE\]
: Anne van Kesteren. [Storage Standard](https://storage.spec.whatwg.org/). Living Standard. URL: <https://storage.spec.whatwg.org/>

\[WEBDRIVER-BIDI\]
: James Graham; Alex Rudenko; Maksim Sadym. [WebDriver BiDi](https://w3c.github.io/webdriver-bidi/). URL: <https://w3c.github.io/webdriver-bidi/>

\[WEBIDL\]
: Edgar Chen; Timothy Gu. [Web IDL Standard](https://webidl.spec.whatwg.org/). Living Standard. URL: <https://webidl.spec.whatwg.org/>

### Informative References {#informative}

\[ENTRIES-API\]
: [File and Directory Entries API](https://wicg.github.io/entries-api/). Draft Community Group Report. URL: <https://wicg.github.io/entries-api/>

\[FILE-API\]
: Marijn Kruisselbrink. [File API](https://w3c.github.io/FileAPI/). URL: <https://w3c.github.io/FileAPI/>

## IDL Index

``` webidl
enum FileSystemPermissionMode {
  "read",
  "readwrite"
};

dictionary FileSystemPermissionDescriptor : PermissionDescriptor {
  required FileSystemHandle handle;
  FileSystemPermissionMode mode = "read";
};

dictionary FileSystemHandlePermissionDescriptor {
  FileSystemPermissionMode mode = "read";
};

[Exposed=(Window,Worker), SecureContext, Serializable]
partial interface FileSystemHandle {
  Promise<PermissionState> queryPermission(optional FileSystemHandlePermissionDescriptor descriptor = {});
  Promise<PermissionState> requestPermission(optional FileSystemHandlePermissionDescriptor descriptor = {});
};

enum WellKnownDirectory {
  "desktop",
  "documents",
  "downloads",
  "music",
  "pictures",
  "videos",
};

typedef (WellKnownDirectory or FileSystemHandle) StartInDirectory;

dictionary FilePickerAcceptType {
    USVString description = "";
    record<USVString, (USVString or sequence<USVString>)> accept;
};

dictionary FilePickerOptions {
    sequence<FilePickerAcceptType> types;
    boolean excludeAcceptAllOption = false;
    DOMString id;
    StartInDirectory startIn;
};

dictionary OpenFilePickerOptions : FilePickerOptions {
    boolean multiple = false;
};

dictionary SaveFilePickerOptions : FilePickerOptions {
    USVString? suggestedName;
};

dictionary DirectoryPickerOptions {
    DOMString id;
    StartInDirectory startIn;
    FileSystemPermissionMode mode = "read";
};

[SecureContext]
partial interface Window {
    Promise<sequence<FileSystemFileHandle>> showOpenFilePicker(optional OpenFilePickerOptions options = {});
    Promise<FileSystemFileHandle> showSaveFilePicker(optional SaveFilePickerOptions options = {});
    Promise<FileSystemDirectoryHandle> showDirectoryPicker(optional DirectoryPickerOptions options = {});
};

partial interface DataTransferItem {
    Promise<FileSystemHandle?> getAsFileSystemHandle();
};
```

## Issues Index

Make these checks no longer associated with an entry. [\[whatwg/fs Issue #101\]](https://github.com/whatwg/fs/issues/101) [↵](https://wicg.github.io/file-system-access/#issue-45c3f8b0 "Jump to section")

Ideally this user activation requirement would be defined upstream. [\[WICG/permissions-request Issue #2\]](https://github.com/WICG/permissions-request/issues/2) [↵](https://wicg.github.io/file-system-access/#issue-88417955 "Jump to section")

Currently [`FileSystemPermissionMode`](https://wicg.github.io/file-system-access/#enumdef-filesystempermissionmode) can only be \"[`read`](https://wicg.github.io/file-system-access/#dom-filesystempermissionmode-read)\" or \"[`readwrite`](https://wicg.github.io/file-system-access/#dom-filesystempermissionmode-readwrite)\". In the future we might want to add a \"write\" mode as well to support write-only handles. [\[Issue #119\]](https://github.com/wicg/file-system-access/issues/119) [↵](https://wicg.github.io/file-system-access/#issue-7fc2f5c7 "Jump to section")

This currently does not block access to [too sensitive or dangerous](https://wicg.github.io/file-system-access/#wellknowndirectory-too-sensitive-or-dangerous) directories, to be consistent with other APIs that give access to dropped files and directories. This is inconsistent with the [local file system handle factories](https://wicg.github.io/file-system-access/#local-file-system-handle-factories) though, so we might want to reconsider this. [↵](https://wicg.github.io/file-system-access/#issue-8306b646 "Jump to section")

**⚠**MDN

[DataTransferItem/getAsFileSystemHandle](https://developer.mozilla.org/en-US/docs/Web/API/DataTransferItem/getAsFileSystemHandle "The getAsFileSystemHandle() method of the DataTransferItem interface returns a FileSystemFileHandle if the dragged item is a file, or a FileSystemDirectoryHandle if the dragged item is a directory.")

In only one current engine.

FirefoxNoneSafariNoneChrome86+

------------------------------------------------------------------------

Opera?Edge86+

------------------------------------------------------------------------

Edge (Legacy)?IENone

------------------------------------------------------------------------

Firefox for Android?iOS Safari?Chrome for AndroidNoneAndroid WebView?Samsung Internet?Opera Mobile?

**⚠**MDN

[FileSystemHandle/queryPermission](https://developer.mozilla.org/en-US/docs/Web/API/FileSystemHandle/queryPermission "The queryPermission() method of the FileSystemHandle interface queries the current permission state of the current handle.")

In only one current engine.

FirefoxNoneSafariNoneChrome86+

------------------------------------------------------------------------

Opera?Edge86+

------------------------------------------------------------------------

Edge (Legacy)?IENone

------------------------------------------------------------------------

Firefox for Android?iOS Safari?Chrome for Android?Android WebViewNoneSamsung Internet?Opera Mobile?

**⚠**MDN

[FileSystemHandle/requestPermission](https://developer.mozilla.org/en-US/docs/Web/API/FileSystemHandle/requestPermission "The requestPermission() method of the FileSystemHandle interface requests read or readwrite permissions for the file handle.")

In only one current engine.

FirefoxNoneSafariNoneChrome86+

------------------------------------------------------------------------

Opera?Edge86+

------------------------------------------------------------------------

Edge (Legacy)?IENone

------------------------------------------------------------------------

Firefox for Android?iOS Safari?Chrome for Android?Android WebViewNoneSamsung Internet?Opera Mobile?

**⚠**MDN

[window/showdirectorypicker](https://developer.mozilla.org/en-US/docs/Web/api/window/showdirectorypicker "The showDirectoryPicker() method of the Window interface displays a directory picker which allows the user to select a directory.")

In only one current engine.

FirefoxNoneSafariNoneChrome86+

------------------------------------------------------------------------

Opera?Edge86+

------------------------------------------------------------------------

Edge (Legacy)?IENone

------------------------------------------------------------------------

Firefox for Android?iOS Safari?Chrome for AndroidNoneAndroid WebView?Samsung Internet?Opera Mobile?

**⚠**MDN

[window/showopenfilepicker](https://developer.mozilla.org/en-US/docs/Web/api/window/showopenfilepicker "The showOpenFilePicker() method of the Window interface shows a file picker that allows a user to select a file or multiple files and returns a handle for the file(s).")

In only one current engine.

FirefoxNoneSafariNoneChrome86+

------------------------------------------------------------------------

Opera?Edge86+

------------------------------------------------------------------------

Edge (Legacy)?IENone

------------------------------------------------------------------------

Firefox for Android?iOS Safari?Chrome for AndroidNoneAndroid WebView?Samsung Internet?Opera Mobile?

**⚠**MDN

[window/showsavefilepicker](https://developer.mozilla.org/en-US/docs/Web/api/window/showsavefilepicker "The showSaveFilePicker() method of the Window interface shows a file picker that allows a user to save a file. Either by selecting an existing file, or entering a name for a new file.")

In only one current engine.

FirefoxNoneSafariNoneChrome86+

------------------------------------------------------------------------

Opera?Edge86+

------------------------------------------------------------------------

Edge (Legacy)?IENone

------------------------------------------------------------------------

Firefox for Android?iOS Safari?Chrome for AndroidNoneAndroid WebView?Samsung Internet?Opera Mobile?
