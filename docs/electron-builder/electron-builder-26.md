---
source_url: "https://www.electron.build/v26/docs/configuration/"
downloaded_on: "2026-11-28"
---

- [](https://www.electron.build/v26/)
- Overview

On this page

# Configuration

> Local snapshot converted to Markdown.

electron-builder configuration can be defined

- in the `package.json` file of your project using the `build` key on the top level:

  ``` json
  "build": {
    "appId": "com.example.app"
  }
  ```

- or through the `--config <path/to/yml-or-json5-or-toml-or-js>` option. Defaults to `electron-builder.yml`.

  ``` yaml
  appId: "com.example.app"
  ```

  `json`, [json5](http://json5.org), [toml](https://github.com/toml-lang/toml) or `js`/`ts` (exported configuration or function that produces configuration) formats are also supported.

  tip

  If you want to use a `js` file, do not name it `electron-builder.js`. It will [conflict](https://github.com/electron-userland/electron-builder/issues/6227) with the `electron-builder` package name.

  tip

  If you want to use [toml](https://en.wikipedia.org/wiki/TOML), install it with `npm install toml --save-dev`.

Most of the options accept `null` --- for example, to explicitly set that DMG icon must be default volume icon from the OS and default rules must be not applied (i.e. use application icon as DMG icon), set `dmg.icon` to `null`.

## Artifact File Name Template

`${ext}` macro is supported in addition to [file macros](https://www.electron.build/v26/docs/file-patterns#file-macros).

## Environment Variables from File

Env file `electron-builder.env` in the current dir ([example](https://github.com/motdotla/dotenv-expand/blob/1cc80d02e1f8aa749253a04a2061c0fecb9bdb69/tests/.env)). Supported only for CLI usage.

## How to Read Docs

- Name of optional property is normal, **required** is bold.
- Type is specified after property name: `Array<String> | String`. Union like this means that you can specify or string (`**/*`), or array of strings (`["**/*", "!foo.js"]`).

### Common Configuration

# Interface: CommonConfiguration

Configuration Options

## Extended by

- [`Configuration`](https://www.electron.build/v26/docs/api/app-builder-lib.Interface.Configuration)
- [`Configuration`](https://www.electron.build/v26/docs/api/electron-builder.Interface.Configuration)

## Properties

### allowMissingDependencies?

> `readonly` `optional` **allowMissingDependencies?**: `boolean` \| `string`\[\] \| `null`

Whether production dependencies that cannot be resolved during node-module collection are allowed --- i.e. whether the build should continue with a warning instead of failing.

During collection every production dependency must resolve to an installed package on disk. A dependency that does not resolve (`cannot find path for dependency` / `dependency not found on disk`) is not bundled, which typically breaks the packaged app at runtime with `MODULE_NOT_FOUND`.

- `true` (or omitted --- the v26 default): missing production dependencies are only logged as warnings, keeping the historical behavior of the stable 26.x line. (electron-builder 27+ defaults to `false` and fails the build instead.)
- `false` or `null`: the build fails after dependency collection completes, reporting the **complete** list of missing production dependencies at once.
- `string[]`: the listed dependency names are allowed to be missing; any other missing production dependency fails the build. Entries match the package name of the reported `name@version` entry (e.g. `some-native-module`, `@scope/pkg`), or an exact `name@version` string to allow only that resolved version to be missing.

Missing *optional* dependencies (declared in `optionalDependencies`, e.g. `fsevents` on Linux/Windows, or platform-specific packages) are always allowed and never fail the build.

#### Default

``` ts
true
```

------------------------------------------------------------------------

### apk?

> `readonly` `optional` **apk?**: [`LinuxTargetSpecificOptions`](https://www.electron.build/v26/docs/api/app-builder-lib.Interface.LinuxTargetSpecificOptions) \| `null`

Alpine Linux APK package options. Produces an `.apk` archive installable via `apk add`.

------------------------------------------------------------------------

### appId?

> `readonly` `optional` **appId?**: `string` \| `null`

The application id. Used as [CFBundleIdentifier](https://developer.apple.com/library/ios/documentation/General/Reference/InfoPlistKeyReference/Articles/CoreFoundationKeys.html#//apple_ref/doc/uid/20001431-102070) for MacOS and as [Application User Model ID](https://msdn.microsoft.com/en-us/library/windows/desktop/dd378459(v=vs.85).aspx) for Windows (NSIS target only, Squirrel.Windows not supported). It is strongly recommended that an explicit ID is set.

#### Default

``` ts
com.electron.${name}
```

------------------------------------------------------------------------

### appImage?

> `readonly` `optional` **appImage?**: [`AppImageOptions`](https://www.electron.build/v26/docs/api/app-builder-lib.Interface.AppImageOptions) \| `null`

AppImage options. AppImage is a portable application format that bundles the app and its dependencies into a single self-contained executable that runs on most Linux distributions without installation.

------------------------------------------------------------------------

### appx?

> `readonly` `optional` **appx?**: [`AppXOptions`](https://www.electron.build/v26/docs/api/app-builder-lib.Interface.AppXOptions) \| `null`

Windows Store (AppX) package options.

------------------------------------------------------------------------

### buildDependenciesFromSource?

> `optional` **buildDependenciesFromSource?**: `boolean`

Whether to build the application native dependencies from source.

#### Default

``` ts
false
```

------------------------------------------------------------------------

### buildNumber?

> `readonly` `optional` **buildNumber?**: `string` \| `null`

The build number. Maps to the `--iteration` flag for builds using FPM on Linux. If not defined, then it will fallback to `BUILD_NUMBER` or `TRAVIS_BUILD_NUMBER` or `APPVEYOR_BUILD_NUMBER` or `CIRCLE_BUILD_NUM` or `BUILD_BUILDNUMBER` or `CI_PIPELINE_IID` env.

------------------------------------------------------------------------

### buildVersion?

> `readonly` `optional` **buildVersion?**: `string` \| `null`

The build version. Maps to the `CFBundleVersion` on macOS, and `FileVersion` metadata property on Windows. Defaults to the `version`. If `buildVersion` is not defined and `buildNumber` (or one of the `buildNumber` envs) is defined, it will be used as a build version (`version.buildNumber`).

------------------------------------------------------------------------

### concurrency?

> `readonly` `optional` **concurrency?**: `Concurrency` \| `null`

\[Experimental\] Configuration for concurrent builds.

------------------------------------------------------------------------

### copyright?

> `readonly` `optional` **copyright?**: `string` \| `null`

The human-readable copyright line for the app.

#### Default

``` ts
Copyright © year ${author}
```

------------------------------------------------------------------------

### deb?

> `readonly` `optional` **deb?**: [`DebOptions`](https://www.electron.build/v26/docs/api/app-builder-lib.Interface.DebOptions) \| `null`

Debian package options. Targets Debian, Ubuntu, and Debian-based distributions. Produces a `.deb` archive installable via `dpkg -i` or `apt install`.

------------------------------------------------------------------------

### directories?

> `readonly` `optional` **directories?**: [`MetadataDirectories`](https://www.electron.build/v26/docs/api/app-builder-lib.Interface.MetadataDirectories) \| `null`

Directories for build resources

------------------------------------------------------------------------

### dmg?

> `readonly` `optional` **dmg?**: [`DmgOptions`](https://www.electron.build/v26/docs/api/app-builder-lib.Interface.DmgOptions) \| `null`

macOS DMG options.

------------------------------------------------------------------------

### downloadAlternateFFmpeg?

> `readonly` `optional` **downloadAlternateFFmpeg?**: `boolean`

Whether to download the alternate FFmpeg library from Electron\'s release assets and replace the default FFmpeg library prior to signing

------------------------------------------------------------------------

### electronFuses?

> `readonly` `optional` **electronFuses?**: [`FuseOptionsV1`](https://www.electron.build/v26/docs/api/app-builder-lib.Interface.FuseOptionsV1) \| `null`

Options to pass to `@electron/fuses` Ref: https://github.com/electron/fuses

------------------------------------------------------------------------

### extraMetadata?

> `readonly` `optional` **extraMetadata?**: `any`

Inject properties to `package.json`.

------------------------------------------------------------------------

### flatpak?

> `readonly` `optional` **flatpak?**: [`FlatpakOptions`](https://www.electron.build/v26/docs/api/app-builder-lib.Interface.FlatpakOptions) \| `null`

Flatpak options. Flatpak is a sandboxed application distribution format for Linux that runs in a controlled environment and is distributed via [Flathub](https://flathub.org/) or other Flatpak repositories.

------------------------------------------------------------------------

### forceCodeSigning?

> `readonly` `optional` **forceCodeSigning?**: `boolean`

Whether to fail if the application is not signed (to prevent unsigned app if code signing configuration is not correct).

#### Default

``` ts
false
```

------------------------------------------------------------------------

### freebsd?

> `readonly` `optional` **freebsd?**: [`LinuxTargetSpecificOptions`](https://www.electron.build/v26/docs/api/app-builder-lib.Interface.LinuxTargetSpecificOptions) \| `null`

FreeBSD package options. Produces a `.pkg` archive for the FreeBSD `pkg` package manager.

------------------------------------------------------------------------

### includePdb?

> `readonly` `optional` **includePdb?**: `boolean`

Whether to include PDB files.

#### Default

``` ts
false
```

------------------------------------------------------------------------

### linux?

> `readonly` `optional` **linux?**: [`LinuxConfiguration`](https://www.electron.build/v26/docs/api/app-builder-lib.Interface.LinuxConfiguration) \| `null`

General Linux build options shared across all Linux targets (icon, category, desktop entry, executable name, etc.). Target-specific compression and packaging options live in the per-format interfaces (`DebOptions`, `RpmOptions`, `PacmanOptions`, etc.).

------------------------------------------------------------------------

### mac?

> `readonly` `optional` **mac?**: [`MacConfiguration`](https://www.electron.build/v26/docs/api/app-builder-lib.Interface.MacConfiguration) \| `null`

Options related to how build macOS targets.

------------------------------------------------------------------------

### mas?

> `readonly` `optional` **mas?**: [`MasConfiguration`](https://www.electron.build/v26/docs/api/app-builder-lib.Interface.MasConfiguration) \| `null`

MAS (Mac Application Store) options.

------------------------------------------------------------------------

### masDev?

> `readonly` `optional` **masDev?**: [`MasConfiguration`](https://www.electron.build/v26/docs/api/app-builder-lib.Interface.MasConfiguration) \| `null`

MAS (Mac Application Store) development options (`mas-dev` target).

------------------------------------------------------------------------

### msi?

> `readonly` `optional` **msi?**: [`MsiOptions`](https://www.electron.build/v26/docs/api/app-builder-lib.Interface.MsiOptions) \| `null`

MSI package options.

------------------------------------------------------------------------

### msiWrapped?

> `readonly` `optional` **msiWrapped?**: [`MsiWrappedOptions`](https://www.electron.build/v26/docs/api/app-builder-lib.Interface.MsiWrappedOptions) \| `null`

MSI-wrapped installer options.

------------------------------------------------------------------------

### nativeRebuilder?

> `readonly` `optional` **nativeRebuilder?**: `"legacy"` \| `"sequential"` \| `"parallel"` \| `null`

Use `legacy` app-builder binary for installing native dependencies, or `@electron/rebuild` in `sequential` or `parallel` compilation modes.

#### Default

``` ts
sequential
```

------------------------------------------------------------------------

### nodeGypRebuild?

> `readonly` `optional` **nodeGypRebuild?**: `boolean`

Whether to execute `node-gyp rebuild` before starting to package the app.

Don\'t [use](https://github.com/electron-userland/electron-builder/issues/683#issuecomment-241214075) [npm](http://electron.atom.io/docs/tutorial/using-native-node-modules/#using-npm) (neither `.npmrc`) for configuring electron headers. Use `electron-builder node-gyp-rebuild` instead.

#### Default

``` ts
false
```

------------------------------------------------------------------------

### npmArgs?

> `readonly` `optional` **npmArgs?**: `string` \| `string`\[\] \| `null`

Additional command line arguments to use when installing app native deps.

------------------------------------------------------------------------

### npmRebuild?

> `readonly` `optional` **npmRebuild?**: `boolean`

Whether to [rebuild](https://docs.npmjs.com/cli/rebuild) native dependencies before starting to package the app.

#### Default

``` ts
true
```

------------------------------------------------------------------------

### nsis?

> `readonly` `optional` **nsis?**: [`NsisOptions`](https://www.electron.build/v26/docs/api/app-builder-lib.Interface.NsisOptions) \| `null`

NSIS installer options.

------------------------------------------------------------------------

### nsisWeb?

> `readonly` `optional` **nsisWeb?**: [`NsisWebOptions`](https://www.electron.build/v26/docs/api/app-builder-lib.Interface.NsisWebOptions) \| `null`

NSIS web installer options (downloads app package at install time).

------------------------------------------------------------------------

### p5p?

> `readonly` `optional` **p5p?**: [`LinuxTargetSpecificOptions`](https://www.electron.build/v26/docs/api/app-builder-lib.Interface.LinuxTargetSpecificOptions) \| `null`

Solaris IPS package options. Produces a `.p5p` archive for the Solaris Image Packaging System (`pkg`).

------------------------------------------------------------------------

### pacman?

> `readonly` `optional` **pacman?**: [`PacmanOptions`](https://www.electron.build/v26/docs/api/app-builder-lib.Interface.PacmanOptions) \| `null`

Pacman package options. Targets Arch Linux and Arch-based distributions (Manjaro, EndeavourOS, etc.). Produces a `.pacman` archive installable via `pacman -U`.

------------------------------------------------------------------------

### pkg?

> `readonly` `optional` **pkg?**: [`PkgOptions`](https://www.electron.build/v26/docs/api/app-builder-lib.Interface.PkgOptions) \| `null`

macOS PKG options.

------------------------------------------------------------------------

### portable?

> `readonly` `optional` **portable?**: [`PortableOptions`](https://www.electron.build/v26/docs/api/app-builder-lib.Interface.PortableOptions) \| `null`

Portable executable options (no installation required).

------------------------------------------------------------------------

### productName?

> `readonly` `optional` **productName?**: `string` \| `null`

As name, but allows you to specify a product name for your executable which contains spaces and other special characters not allowed in the [name property](https://docs.npmjs.com/files/package.json#name). If not specified inside of the `build` configuration, `productName` property defined at the top level of `package.json` is used. If not specified at the top level of `package.json`, [name property](https://docs.npmjs.com/files/package.json#name) is used.

------------------------------------------------------------------------

### removePackageKeywords?

> `readonly` `optional` **removePackageKeywords?**: `boolean`

Whether to remove `keywords` field from `package.json` files.

#### Default

``` ts
true
```

------------------------------------------------------------------------

### removePackageScripts?

> `readonly` `optional` **removePackageScripts?**: `boolean`

Whether to remove `scripts` field from `package.json` files.

#### Default

``` ts
true
```

------------------------------------------------------------------------

### rpm?

> `readonly` `optional` **rpm?**: [`RpmOptions`](https://www.electron.build/v26/docs/api/app-builder-lib.Interface.RpmOptions) \| `null`

RPM package options. Targets Fedora, Red Hat Enterprise Linux, SUSE, and related distributions. Produces a `.rpm` archive installable via `rpm` or `dnf`.

------------------------------------------------------------------------

### \~\~snap?\~\~

> `readonly` `optional` **snap?**: [`SnapOptions`](https://www.electron.build/v26/docs/api/app-builder-lib.Interface.SnapOptions) \| `null`

Flat snap configuration targeting core22 and older snap bases.

#### Deprecated

Use `snapcraft` instead --- it supersedes `snap` when both are present and supports all snap bases including core24. `snap` will be removed in a future major release. See [SnapOptions](https://www.electron.build/v26/docs/api/app-builder-lib.Interface.SnapOptions) for available properties.

------------------------------------------------------------------------

### snapcraft?

> `readonly` `optional` **snapcraft?**: [`SnapcraftOptions`](https://www.electron.build/v26/docs/api/app-builder-lib.Interface.SnapcraftOptions) \| `null`

Snapcraft configuration. Prefer this over the deprecated `snap` field.

Selects the snapcraft base and provides per-core options:

- `base: "core18" | "core20" | "core22"` --- legacy builds; accepts the same options as `snap`
- `base: "core24"` --- modern builds with the GNOME extension (recommended for new apps, requires Electron 25+)
- `base: "custom"` --- pass an existing `snapcraft.yaml` through unchanged; no plugs, extensions, or desktop files are injected

When both `snapcraft` and `snap` are set, `snapcraft` takes precedence.

#### Example

``` json
{ "snapcraft": { "base": "core24", "core24": { "useLXD": true } } }
```

See [SnapcraftOptions](https://www.electron.build/v26/docs/api/app-builder-lib.Interface.SnapcraftOptions) for all available properties.

------------------------------------------------------------------------

### squirrelWindows?

> `readonly` `optional` **squirrelWindows?**: [`SquirrelWindowsOptions`](https://www.electron.build/v26/docs/api/app-builder-lib.Interface.SquirrelWindowsOptions) \| `null`

Squirrel.Windows installer options. Requires the `electron-builder-squirrel-windows` dependency.

------------------------------------------------------------------------

### toolsets?

> `readonly` `optional` **toolsets?**: [`ToolsetConfig`](https://www.electron.build/v26/docs/api/app-builder-lib.Interface.ToolsetConfig) \| `null`

Configuration of toolsets utilized by electron-builder

------------------------------------------------------------------------

### win?

> `readonly` `optional` **win?**: [`WindowsConfiguration`](https://www.electron.build/v26/docs/api/app-builder-lib.Interface.WindowsConfiguration) \| `null`

Options related to how build Windows targets.

------------------------------------------------------------------------

## Overridable per Platform Options

Following options can be set also per platform (top-level keys [mac](https://www.electron.build/v26/docs/mac), [linux](https://www.electron.build/v26/docs/linux) and [win](https://www.electron.build/v26/docs/win)) if need.

## Base Configuration

# Interface: PlatformSpecificBuildOptions

## Extends

- [`TargetSpecificOptions`](https://www.electron.build/v26/docs/api/app-builder-lib.Interface.TargetSpecificOptions).[`FilesBuildOptions`](https://www.electron.build/v26/docs/api/app-builder-lib.Interface.FilesBuildOptions)

## Extended by

- [`Configuration`](https://www.electron.build/v26/docs/api/app-builder-lib.Interface.Configuration)
- [`LinuxConfiguration`](https://www.electron.build/v26/docs/api/app-builder-lib.Interface.LinuxConfiguration)
- [`MacConfiguration`](https://www.electron.build/v26/docs/api/app-builder-lib.Interface.MacConfiguration)
- [`WindowsConfiguration`](https://www.electron.build/v26/docs/api/app-builder-lib.Interface.WindowsConfiguration)

## Properties

### appId?

> `readonly` `optional` **appId?**: `string` \| `null`

The application id. Used as [CFBundleIdentifier](https://developer.apple.com/library/ios/documentation/General/Reference/InfoPlistKeyReference/Articles/CoreFoundationKeys.html#//apple_ref/doc/uid/20001431-102070) for MacOS and as [Application User Model ID](https://msdn.microsoft.com/en-us/library/windows/desktop/dd378459(v=vs.85).aspx) for Windows (NSIS target only, Squirrel.Windows not supported). It is strongly recommended that an explicit ID is set.

#### Default

``` ts
com.electron.${name}
```

------------------------------------------------------------------------

### artifactName?

> `readonly` `optional` **artifactName?**: `string` \| `null`

The [artifact file name template](https://www.electron.build/configuration#artifact-file-name-template). Defaults to `${productName}-${version}.${ext}` (some target can have other defaults, see corresponding options).

#### Overrides

[`TargetSpecificOptions`](https://www.electron.build/v26/docs/api/app-builder-lib.Interface.TargetSpecificOptions).[`artifactName`](https://www.electron.build/v26/docs/api/app-builder-lib.Interface.TargetSpecificOptions#artifactname)

------------------------------------------------------------------------

### asar?

> `readonly` `optional` **asar?**: `boolean` \| [`AsarOptions`](https://www.electron.build/v26/docs/api/app-builder-lib.Interface.AsarOptions) \| `null`

Whether to package the application\'s source code into an archive, using [Electron\'s archive format](http://electron.atom.io/docs/tutorial/application-packaging/).

Node modules, that must be unpacked, will be detected automatically, you don\'t need to explicitly set [asarUnpack](#asarunpack) - please file an issue if this doesn\'t work.

#### Default {#default-1-1}

``` ts
true
```

------------------------------------------------------------------------

### asarUnpack?

> `readonly` `optional` **asarUnpack?**: `string` \| `string`\[\] \| `null`

A [glob patterns](https://www.electron.build/file-patterns) relative to the app directory, which specifies which files to unpack when creating the [asar](http://electron.atom.io/docs/tutorial/application-packaging/) archive.

------------------------------------------------------------------------

### compression?

> `readonly` `optional` **compression?**: [`CompressionLevel`](https://www.electron.build/v26/docs/api/app-builder-lib.TypeAlias.CompressionLevel) \| `null`

The compression level. If you want to rapidly test build, `store` can reduce build time significantly. `maximum` doesn\'t lead to noticeable size difference, but increase build time.

#### Default {#default-2-1}

``` ts
normal
```

------------------------------------------------------------------------

### defaultArch?

> `readonly` `optional` **defaultArch?**: `string`

The default architecture to build for when no `--arch` flag is specified. Defaults to the current machine\'s architecture.

------------------------------------------------------------------------

### detectUpdateChannel?

> `readonly` `optional` **detectUpdateChannel?**: `boolean`

Whether to infer update channel from application version pre-release components. e.g. if version `0.12.1-alpha.1`, channel will be set to `alpha`. Otherwise to `latest`. This does *not* apply to github publishing, which will [never auto-detect the update channel](https://github.com/electron-userland/electron-builder/issues/8589).

#### Default {#default-3-1}

``` ts
true
```

------------------------------------------------------------------------

### disableDefaultIgnoredFiles?

> `optional` **disableDefaultIgnoredFiles?**: `boolean` \| `null`

Whether to exclude all default ignored files(https://www.electron.build/contents#files) and options. Defaults to `false`.

#### Default {#default-4-1}

``` ts
false
```

------------------------------------------------------------------------

### electronLanguages?

> `readonly` `optional` **electronLanguages?**: `string` \| `string`\[\]

The electron locales to keep. By default, all Electron locales used as-is.

------------------------------------------------------------------------

### electronUpdaterCompatibility?

> `readonly` `optional` **electronUpdaterCompatibility?**: `string` \| `null`

The [electron-updater compatibility](https://www.electron.build/auto-update#compatibility) semver range.

------------------------------------------------------------------------

### executableName?

> `readonly` `optional` **executableName?**: `string` \| `null`

The executable name. Defaults to `productName` Note: Except for Linux, where this would constitute a breaking change in previous behavior and lead to both invalid executable names and Desktop files. Ref comments in: https://github.com/electron-userland/electron-builder/pull/9068

------------------------------------------------------------------------

### extraFiles?

> `optional` **extraFiles?**: `string` \| [`FileSet`](https://www.electron.build/v26/docs/api/app-builder-lib.Interface.FileSet) \| (`string` \| [`FileSet`](https://www.electron.build/v26/docs/api/app-builder-lib.Interface.FileSet))\[\] \| `null`

The same as [extraResources](#extraresources) but copy into the app\'s content directory (`Contents` for MacOS, root directory for Linux and Windows).

#### Inherited from

[`FilesBuildOptions`](https://www.electron.build/v26/docs/api/app-builder-lib.Interface.FilesBuildOptions).[`extraFiles`](https://www.electron.build/v26/docs/api/app-builder-lib.Interface.FilesBuildOptions#extrafiles)

------------------------------------------------------------------------

### extraResources?

> `optional` **extraResources?**: `string` \| [`FileSet`](https://www.electron.build/v26/docs/api/app-builder-lib.Interface.FileSet) \| (`string` \| [`FileSet`](https://www.electron.build/v26/docs/api/app-builder-lib.Interface.FileSet))\[\] \| `null`

A [glob patterns](https://www.electron.build/file-patterns) relative to the project directory, when specified, copy the file or directory with matching names directly into the app\'s resources directory (`Contents/Resources` for MacOS, `resources` for Linux and Windows).

File patterns (and support for `from` and `to` fields) the same as for [files](#files).

#### Inherited from

[`FilesBuildOptions`](https://www.electron.build/v26/docs/api/app-builder-lib.Interface.FilesBuildOptions).[`extraResources`](https://www.electron.build/v26/docs/api/app-builder-lib.Interface.FilesBuildOptions#extraresources)

------------------------------------------------------------------------

### fileAssociations?

> `readonly` `optional` **fileAssociations?**: [`FileAssociation`](https://www.electron.build/v26/docs/api/app-builder-lib.Interface.FileAssociation) \| [`FileAssociation`](https://www.electron.build/v26/docs/api/app-builder-lib.Interface.FileAssociation)\[\]

The file associations.

------------------------------------------------------------------------

### files?

> `optional` **files?**: `string` \| [`FileSet`](https://www.electron.build/v26/docs/api/app-builder-lib.Interface.FileSet) \| (`string` \| [`FileSet`](https://www.electron.build/v26/docs/api/app-builder-lib.Interface.FileSet))\[\] \| `null`

A [glob patterns](https://www.electron.build/file-patterns) relative to the [app directory](https://www.electron.build/configuration#directories), which specifies which files to include when copying files to create the package.

Defaults to:

``` json
[
"**/*",
"!**/node_modules/*/{CHANGELOG.md,README.md,README,readme.md,readme}",
"!**/node_modules/*/{test,__tests__,tests,powered-test,example,examples}",
"!**/node_modules/*.d.ts",
"!**/node_modules/.bin",
"!**/*.{iml,o,hprof,orig,pyc,pyo,rbc,swp,csproj,sln,xproj}",
"!.editorconfig",
"!**/._*",
"!**/{.DS_Store,.git,.hg,.svn,CVS,RCS,SCCS,.gitignore,.gitattributes}",
"!**/{__pycache__,thumbs.db,.flowconfig,.idea,.vs,.nyc_output}",
"!**/{appveyor.yml,.travis.yml,circle.yml}",
"!**/{npm-debug.log,yarn.lock,.yarn-integrity,.yarn-metadata.json}"
]
```

Development dependencies are never copied in any case. You don\'t need to ignore it explicitly. Hidden files are not ignored by default, but all files that should be ignored, are ignored by default.

Default pattern `**/*` **is not added to your custom** if some of your patterns is not ignore (i.e. not starts with `!`). `package.json` and `**/node_modules/**/*` (only production dependencies will be copied) is added to your custom in any case. All default ignores are added in any case --- you don\'t need to repeat it if you configure own patterns.

May be specified in the platform options (e.g. in the [mac](https://www.electron.build/mac)).

You may also specify custom source and destination directories by using `FileSet` objects instead of simple glob patterns.

``` json
[
{
 "from": "path/to/source",
 "to": "path/to/destination",
 "filter": ["**/*", "!foo/*.js"]
}
]
```

You can use [file macros](https://www.electron.build/file-patterns#file-macros) in the `from` and `to` fields as well. `from` and `to` can be files and you can use this to [rename](https://github.com/electron-userland/electron-builder/issues/1119) a file while packaging.

#### Inherited from

[`FilesBuildOptions`](https://www.electron.build/v26/docs/api/app-builder-lib.Interface.FilesBuildOptions).[`files`](https://www.electron.build/v26/docs/api/app-builder-lib.Interface.FilesBuildOptions#files)

------------------------------------------------------------------------

### forceCodeSigning?

> `readonly` `optional` **forceCodeSigning?**: `boolean`

Whether to fail if app will be not code signed.

#### Default {#default-5-1}

``` ts
false
```

------------------------------------------------------------------------

### generateUpdatesFilesForAllChannels?

> `readonly` `optional` **generateUpdatesFilesForAllChannels?**: `boolean`

Please see [Building and Releasing using Channels](https://github.com/electron-userland/electron-builder/issues/1182#issuecomment-324947139).

#### Default {#default-6-1}

``` ts
false
```

------------------------------------------------------------------------

### protocols?

> `readonly` `optional` **protocols?**: [`Protocol`](https://www.electron.build/v26/docs/api/app-builder-lib.Interface.Protocol) \| [`Protocol`](https://www.electron.build/v26/docs/api/app-builder-lib.Interface.Protocol)\[\]

The URL protocol schemes.

------------------------------------------------------------------------

### publish?

> `optional` **publish?**: `Publish`

Publisher configuration. See [Auto Update](https://www.electron.build/publish) for more information.

#### Overrides

[`TargetSpecificOptions`](https://www.electron.build/v26/docs/api/app-builder-lib.Interface.TargetSpecificOptions).[`publish`](https://www.electron.build/v26/docs/api/app-builder-lib.Interface.TargetSpecificOptions#publish)

------------------------------------------------------------------------

### releaseInfo?

> `readonly` `optional` **releaseInfo?**: [`ReleaseInfo`](https://www.electron.build/v26/docs/api/app-builder-lib.Interface.ReleaseInfo)

The release info. Intended for command line usage:

``` text
-c.releaseInfo.releaseNotes="new features"
```

------------------------------------------------------------------------

### target?

> `readonly` `optional` **target?**: `string` \| [`TargetConfiguration`](https://www.electron.build/v26/docs/api/app-builder-lib.Interface.TargetConfiguration) \| (`string` \| [`TargetConfiguration`](https://www.electron.build/v26/docs/api/app-builder-lib.Interface.TargetConfiguration))\[\] \| `null`

The build target(s) for this platform. Can be a target name string, a [TargetConfiguration](https://www.electron.build/v26/docs/api/app-builder-lib.Interface.TargetConfiguration) object, or an array of either. Available targets depend on the platform --- see platform-specific options (e.g. [MacConfiguration.target](https://www.electron.build/v26/docs/api/app-builder-lib.Interface.MacConfiguration#target), [WindowsConfiguration.target](https://www.electron.build/v26/docs/api/app-builder-lib.Interface.WindowsConfiguration#target), [LinuxConfiguration.target](https://www.electron.build/v26/docs/api/app-builder-lib.Interface.LinuxConfiguration#target)).

## Metadata

Some standard fields should be defined in the `package.json`.

# Interface: Metadata

## Properties

### author?

> `readonly` `optional` **author?**: [`AuthorMetadata`](https://www.electron.build/v26/docs/api/app-builder-lib.Interface.AuthorMetadata) \| `null`

------------------------------------------------------------------------

### build?

> `readonly` `optional` **build?**: [`Configuration`](https://www.electron.build/v26/docs/api/app-builder-lib.Interface.Configuration)

The electron-builder configuration.

------------------------------------------------------------------------

### description?

> `readonly` `optional` **description?**: `string`

The application description.

------------------------------------------------------------------------

### homepage?

> `readonly` `optional` **homepage?**: `string` \| `null`

The url to the project [homepage](https://docs.npmjs.com/files/package.json#homepage) (NuGet Package `projectUrl` (optional) or Linux Package URL (required)).

If not specified and your project repository is public on GitHub, it will be `https://github.com/${user}/${project}` by default.

------------------------------------------------------------------------

### license?

> `readonly` `optional` **license?**: `string` \| `null`

*linux-only.* The [license](https://docs.npmjs.com/files/package.json#license) name.

------------------------------------------------------------------------

### name?

> `readonly` `optional` **name?**: `string`

The application name. Required.

------------------------------------------------------------------------

### repository?

> `readonly` `optional` **repository?**: `string` \| [`RepositoryInfo`](https://www.electron.build/v26/docs/api/app-builder-lib.Interface.RepositoryInfo) \| `null`

The [repository](https://docs.npmjs.com/files/package.json#repository).

## Proton Native

To package [Proton Native](https://proton-native.js.org/) app, set `protonNodeVersion` option to `current` or specific NodeJS version that you are packaging for. Currently, only macOS and Linux are supported.

## Build Version Management

`CFBundleVersion` (macOS) and `FileVersion` (Windows) will be set automatically to `version.build_number` on CI server (Travis, AppVeyor, CircleCI and Bamboo supported).

## Build Hooks

## Build Hooks

Build hooks let you run custom code at specific points in the electron-builder build lifecycle. Use them to modify the app bundle, perform additional signing, upload symbols, or integrate with external services.

## Build Lifecycle

Hooks fire in this order during every build. Pick the hook that runs at the right stage for your task --- modifying app files before signing, triggering external tools after all artifacts are ready, etc.

\| Hook \| When it fires \| Common use \| \|\-\--\|\-\--\|\-\--\| \| `beforeBuild` \| Before native deps are installed/rebuilt \| Skip or customize native module rebuild \| \| `beforePack` \| Before files are copied into the app bundle \| Inject generated files, modify source before pack \| \| `afterExtract` \| After Electron binary is extracted \| Modify the Electron binary or its resources \| \| `afterPack` \| After files are packaged, **before signing** \| Modify app bundle structure, add unpacked files \| \| `afterSign` \| After signing, **before distributable is created** \| Custom post-sign steps, extra notarization workflows \| \| `artifactBuildStarted` \| When each installer/image starts building \| Per-artifact logging or tracking \| \| `artifactBuildCompleted` \| When each installer/image finishes \| Checksum capture, per-artifact upload \| \| `afterAllArtifactBuild` \| After **all** artifacts are done \| Upload debug symbols, generate changelogs, return extra publish paths \|

Hook execution is serial within each platform/arch combination. Async hooks are awaited before the build proceeds.

**Target-specific hooks** (only fire for their respective target):

- `electronDist` --- supply a custom Electron binary
- `msiProjectCreated` --- edit WiX XML before MSI compilation
- `appxManifestCreated` --- edit AppX manifest XML before packaging
- `onNodeModuleFile` --- filter which `node_modules` files are included in the bundle

## Defining Hooks

Hooks can be defined in three ways:

### 1. Inline Function (JS/TS config only) {#1-inline-function-jsts-config-only}

``` js
// electron-builder.config.js
module.exports = {
  afterPack: async (context) => {
    console.log("afterPack:", context.appOutDir)
  }
}
```

### 2. Path to File {#2-path-to-file}

Use a file path string when using JSON/YAML config, or when you want to keep hooks in separate files:

``` yaml
# electron-builder.yml
afterPack: ./scripts/afterPack.js
```

``` js
// scripts/afterPack.js
exports.default = async function(context) {
  console.log("afterPack:", context.appOutDir)
}
```

The function must be the **default export** of the module.

### 3. Module ID {#3-module-id}

Reference a node module:

``` yaml
afterPack: my-electron-builder-plugin
```

## Hook Reference

### `beforeBuild`

Runs before native dependencies are installed or rebuilt (before `npm rebuild`). Resolving to `false` skips dependency installation entirely.

``` js
beforeBuild: async (context) => {
  // context: BeforeBuildContext
  // { appDir, electronVersion, platform, arch }
  console.log("Building for:", context.platform.name, context.arch)
  // return false to skip dependency install
}
```

### `beforePack`

Runs before files are copied into the app bundle.

``` js
beforePack: async (context) => {
  // context: BeforePackContext
  // { outDir, appOutDir, packager, electronPlatformName, arch, targets }
}
```

### `afterExtract`

Runs after the Electron binary has been extracted into the output directory, before app files are placed. Useful for manipulating the Electron binary or its resources.

``` js
afterExtract: async (context) => {
  // context: AfterExtractContext (same shape as PackContext)
  // { outDir, appOutDir, packager, electronPlatformName, arch, targets }
}
```

### `afterPack`

Runs after the app is fully packaged but before code signing. This is the ideal hook for:

- Modifying the app bundle structure
- Adding files that should not be ASAR-archived
- Running post-processing on the packaged app

``` js
afterPack: async (context) => {
  // context: AfterPackContext
  // { outDir, appOutDir, packager, electronPlatformName, arch, targets }
  const path = require("path")
  const fs = require("fs")

  // Example: add a VERSION file to the app bundle
  const versionFile = path.join(context.appOutDir, "VERSION")
  fs.writeFileSync(versionFile, context.packager.appInfo.version)
}
```

### `afterSign`

Runs after the app is signed but before the distributable (DMG, NSIS installer, etc.) is created. Commonly used for macOS notarization in custom workflows.

``` js
afterSign: async (context) => {
  // context: AfterPackContext
  // { outDir, appOutDir, packager, electronPlatformName, arch, targets }
}
```

:::tip\[Notarization\] electron-builder has built-in notarization support via `mac.notarize: true`. Only use `afterSign` for notarization if you need a custom notarization workflow. See [Notarization](https://www.electron.build/v26/docs/features/code-signing/notarization). :::

### `artifactBuildStarted`

Runs when an individual artifact (e.g., a DMG, an NSIS installer) starts being built.

``` js
artifactBuildStarted: async (context) => {
  // context: ArtifactBuildStarted
  // { targetPresentableName, file, safeArtifactName, packager, arch }
  console.log("Building artifact:", context.targetPresentableName)
}
```

### `artifactBuildCompleted`

Runs when an individual artifact finishes building.

``` js
artifactBuildCompleted: async (context) => {
  // context: ArtifactCreated
  // { file, safeArtifactName, target, packager, publishConfig, isWriteUpdateInfo, updateInfo, sha2, sha512, artifactName, arch }
  console.log("Built:", context.file, "SHA512:", context.sha512)
}
```

### `afterAllArtifactBuild`

Runs after all artifacts have been built. Can return an array of additional file paths to publish.

``` js
afterAllArtifactBuild: async (buildResult) => {
  // buildResult: BuildResult
  // { outDir, artifactPaths, platformToTargets, configuration }

  // Example: upload debug symbols to Sentry
  for (const artifactPath of buildResult.artifactPaths) {
    if (artifactPath.endsWith('.dSYM') || artifactPath.endsWith('.pdb')) {
      await uploadSymbols(artifactPath)
    }
  }

  // Return additional files to publish
  return ["/path/to/additional-artifact.zip"]
}
```

### `electronDist`

Provide a custom Electron binary instead of the standard downloaded one. The hook receives `PrepareApplicationStageDirectoryOptions` and should return the path to a custom Electron build or a directory of Electron zip files.

``` js
electronDist: async (context) => {
  // Return path to custom Electron directory
  return "/path/to/custom/electron-dist"
}
```

### `msiProjectCreated`

Runs after the WiX project has been created on disk but before it is compiled into an MSI. Receives the path to the WiX project directory.

``` js
msiProjectCreated: async (wixProjectPath) => {
  // Modify WiX XML files at wixProjectPath
}
```

### `appxManifestCreated`

Runs after the AppX manifest has been created but before the package is assembled. Receives the path to the manifest file.

``` js
appxManifestCreated: async (manifestPath) => {
  // Modify the AppX manifest XML
  const fs = require("fs")
  let manifest = fs.readFileSync(manifestPath, "utf8")
  // ... modify manifest ...
  fs.writeFileSync(manifestPath, manifest)
}
```

### `onNodeModuleFile`

Called for each file in `node_modules` during packaging. Return `true` to force-include, `false` to force-exclude, or `undefined`/`void` to use default behavior.

``` js
onNodeModuleFile: async (filePath) => {
  // Exclude test files from all node_modules
  if (filePath.includes("__tests__") || filePath.endsWith(".test.js")) {
    return false
  }
}
```

## Common Hook Patterns

### Modifying Info.plist After Pack {#modifying-infoplist-after-pack}

``` js
const path = require("path")
const plist = require("plist")
const fs = require("fs")

afterPack: async (context) => {
  if (context.electronPlatformName !== "darwin") return

  const plistPath = path.join(
    context.appOutDir,
    `${context.packager.appInfo.productFilename}.app`,
    "Contents",
    "Info.plist"
  )
  const plistData = plist.parse(fs.readFileSync(plistPath, "utf8"))
  plistData.LSUIElement = true   // Hide from dock
  fs.writeFileSync(plistPath, plist.build(plistData))
}
```

### Custom Code Signing

``` js
mac:
  sign: "./scripts/sign.js"
```

``` js
// scripts/sign.js
exports.default = async function(configuration) {
  // configuration: CustomMacSign
  // { path, packager, entitlements, ... }
  const { execSync } = require("child_process")
  execSync(`codesign --deep --sign "${configuration.identity}" "${configuration.path}"`)
}
```

### Uploading Symbols to Sentry

``` js
afterAllArtifactBuild: async (buildResult) => {
  const { execSync } = require("child_process")
  const dsymPaths = buildResult.artifactPaths.filter(p => p.endsWith(".dSYM"))
  for (const dsym of dsymPaths) {
    execSync(`sentry-cli upload-dif ${dsym}`)
  }
}
```

### Generating a Changelog File

``` js
afterAllArtifactBuild: async (buildResult) => {
  const fs = require("fs")
  const changelogPath = `${buildResult.outDir}/CHANGELOG.txt`
  fs.writeFileSync(changelogPath, generateChangelog())
  return [changelogPath]   // include in publish
}
```

## Async and Error Handling

All hooks support async functions. If a hook throws an error, the build fails:

``` js
afterPack: async (context) => {
  try {
    await doSomething()
  } catch (err) {
    console.error("afterPack failed:", err)
    throw err   // rethrow to fail the build
  }
}
```

## Debugging Hooks

Add `console.log` or `console.error` inside your hooks --- output appears in the electron-builder terminal output.

Enable verbose electron-builder logging to see the full build lifecycle:

``` bash
DEBUG=electron-builder electron-builder build
```

## Interface Reference

{!./app-builder-lib.Interface.Hooks.md!}

[Edit this page](https://github.com/electron-userland/electron-builder/edit/master/website/docs/configuration.md)

[electron-builder license](electron-builder-LICENSE.txt)
