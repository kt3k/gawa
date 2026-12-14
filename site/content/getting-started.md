# Getting started

gawa (側) is a thin, typed bridge between a web page and the native iOS / Android app that hosts it in a WebView. There is no runtime, no plugin system, and no CLI. Add a `WKWebView` or `WebView` anywhere in an app you already have and attach gawa to it.

It does three things:

- Serve bundled files from a real origin instead of `file://`.
- Request / reply RPC and events, typed on both ends.
- Origin checks, so only your bundled page can talk to the app.

## Install

Build it from the spec, or use the reference packages. The version below is `package.json`'s `version`.

### Option 1. Make your own

[SPEC.md](https://github.com/kt3k/gawa/blob/main/SPEC.md) is enough to implement a compatible gawa for the web, iOS, Android, or another platform. Paste this into a coding agent:

```text
Implement gawa according to the following spec:
https://github.com/kt3k/gawa/blob/main/SPEC.md

Read that spec and implement the roles you need — page, router, and the iOS and/or Android profile, or another platform — so the result is compatible with the reference. Check it with protocol/cases.json as section 12 describes:
https://github.com/kt3k/gawa/blob/main/protocol/cases.json
```

Conformance is [`protocol/cases.json`](https://github.com/kt3k/gawa/blob/main/protocol/cases.json), described in section 12 of the spec. The [spec page](/docs/spec/) renders SPEC.md and has a button that copies the prompt.

### Option 2. Use the reference implementation

These packages are the implementation in this repository. The web page client is `@kt3k/gawa` on npm and JSR. iOS and Android install from a git tag.

### Web (npm / pnpm / yarn)

Install `@kt3k/gawa` from the npm registry. It ships the compiled `web/dist` (`mod.js` and `mod.d.ts`).

```sh
npm install @kt3k/gawa
```

`pnpm add @kt3k/gawa` and `yarn add @kt3k/gawa` work the same way.

```ts
import { createBridge } from "@kt3k/gawa";
```

To install straight from a git tag instead, name the package in the command: `npm install @kt3k/gawa@github:kt3k/gawa#{{tag}}`. The compiled `web/dist` is committed, so the tag works without a build step.

### Web (Deno)

Add the JSR package `jsr:@kt3k/gawa`.

```sh
deno add jsr:@kt3k/gawa
```

```ts
import { createBridge } from "jsr:@kt3k/gawa";
```

The source is also available by URL.

```ts
import { createBridge } from "https://raw.githubusercontent.com/kt3k/gawa/{{tag}}/web/mod.ts";
```

### iOS

Swift Package Manager, iOS 15+ / macOS 12+. In Xcode, choose File > Add Package Dependencies…, enter `https://github.com/kt3k/gawa`, choose Up to Next Major, and add the `Gawa` product to the app target.

Or in `Package.swift`:

```swift
.package(url: "https://github.com/kt3k/gawa", from: "{{version}}")
```

In the app target, depend on the `Gawa` product. The package identity is the repository name:

```swift
.product(name: "Gawa", package: "gawa")
```

### Android

minSdk 24, via [JitPack](https://jitpack.io/#kt3k/gawa). JitPack builds the tag on first request.

```kotlin
// settings.gradle.kts
dependencyResolutionManagement {
    repositories {
        google()
        mavenCentral()
        maven("https://jitpack.io")
    }
}
// build.gradle.kts
plugins {
    id("org.jetbrains.kotlin.plugin.serialization")
}
dependencies {
    implementation("com.github.kt3k:gawa:{{tag}}")
}
```

Types that cross the bridge must be `@Serializable`. See [Android](/docs/android/).

## One method list

The example page and the two apps share [`schema/example.json`](https://github.com/kt3k/gawa/blob/main/schema/example.json). `deno run -A schema/generate.ts` writes the TypeScript, Swift, and Kotlin types. CI fails if those files drift from the schema.

Types are `string`, `int`, `bool`, `void`, `null`, `T[]`, and `T | null`. Named structs go in `types` (or inline on a method) and are emitted once, including when a method returns one. An event with `"data": null` has no payload. Another schema uses the same generator:

```sh
deno run -A schema/generate.ts \
  --schema schema/host.json \
  --ts src/ui/host.gen.ts \
  --swift HostTypes.swift \
  --kotlin HostTypes.kt \
  --kotlin-package io.github.kt3k.shatranj
```

## Wire it up

1. Bundle the web build and serve it from a real origin: [`GawaSchemeHandler`](/docs/ios/) on iOS (`app://localhost/` in the examples), [`GawaAssets`](/docs/android/) on Android (`https://appassets.androidplatform.net/`).
2. Create a `GawaBridge` before loading the page, allow that origin, and register methods on `bridge.router`.
3. In the page, `createBridge` and `call` / `on`. When `available` is false you are in a normal browser.

The [quick example](/#example) on the home page is the same shape on all three sides: `kv.get`, `app.version`, and a `back` event.

## Examples

[`examples/`](https://github.com/kt3k/gawa/tree/main/examples) has a minimal iOS app and Android app showing the same bundled page. The page also tests the bridge end to end. CI runs it in a real `WKWebView` (macOS) and a real Android `WebView` (emulator).

Build the page script first (requires [Deno](https://deno.com)):

```sh
cd examples/web && deno task build   # → examples/web/www/main.js
```

iOS uses [XcodeGen](https://github.com/yonaskolb/XcodeGen):

```sh
cd examples/ios
xcodegen generate
open GawaExample.xcodeproj
```

The app prints `GAWA_E2E PASS` when the page's checks pass. `swift test` at the repository root runs the same page in a `WKWebView` on macOS (`ios/Tests/GawaTests/EndToEndTests.swift`).

Android: the example is the `:example` module of the Gradle build in `android/`.

```sh
cd android
./gradlew :example:installDebug              # run on a device / emulator
./gradlew :example:connectedDebugAndroidTest # end-to-end test
```

## Next

- [Spec](/docs/spec/) — the normative specification
- [Web](/docs/web/) — `createBridge`, calls, events, errors
- [iOS](/docs/ios/) — `GawaSchemeHandler`, `GawaBridge`, `GawaRouter`
- [Android](/docs/android/) — `GawaAssets`, `GawaBridge`, `GawaRouter`
- [Protocol](/docs/protocol/) — a short map of the spec
