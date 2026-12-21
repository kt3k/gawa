# Changelog

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project treats its public API as compatible across `0.y.z` releases
even though [Semantic Versioning](https://semver.org/spec/v2.0.0.html) would
allow those releases to break. See `docs/harness/principles.md`.

## Unreleased

### Changed

- iOS install instructions lead with Xcode: File > Add Package Dependencies…, `https://github.com/kt3k/gawa`, Up to Next Major, and add `Gawa` to the app target. The `Package.swift` dependency lines stay as the alternative.

### Fixed

- The iOS router ignores a request whose `id` does not fit in a signed 32-bit integer. SPEC.md section 4 already required that range, and Android already ignored those messages. `protocol/cases.json` covers `id` `2147483647` and `2147483648`.

## 0.1.2

### Changed

- The npm package is now named `@kt3k/gawa`, the same name as on JSR. The unscoped name `gawa` is taken on the npm registry. Install with `npm install @kt3k/gawa@github:kt3k/gawa#vX.Y.Z` and import from `"@kt3k/gawa"`. That command also installs older tags under the new name. A project that installed with `npm install github:kt3k/gawa#v0.1.1` keeps the dependency `gawa`, and moving it to a newer tag the same way changes the dependency to `@kt3k/gawa`, so its imports change too. To keep importing `"gawa"`, install with `npm install gawa@github:kt3k/gawa#vX.Y.Z`.
- The release workflow publishes `@kt3k/gawa` to the npm registry with npm trusted publishing (GitHub OIDC). It no longer uses an `NPM_TOKEN` secret.
- The npm build is `deno task build` in `web/` (or `npm run build` at the root), and the example page is `deno task build` in `examples/web/`. The `build.sh` scripts are gone.

### Fixed

- The iOS router ignores a request whose `gawa` or `id` is a JSON boolean. `JSONSerialization` boxes `true` as a number, so `as? Int` read it as `1` and the router answered. Android already ignored those messages. A fractional `id`, such as `1.5`, is ignored by the same check. `protocol/cases.json` covers a boolean `gawa`, a boolean `id`, and a fractional `id`.
- iOS and Android routers accept an integer-valued JSON number written as `1.0` or `1e2`. Both previously ignored those messages, because `as? Int` and `intOrNull` only accept a bare integer token. A fractional value such as `1.5` is still ignored. `protocol/cases.json` covers `gawa` and `id` written as `1.0`, an `id` of `1e2`, and a hello whose `gawa` is `1.0`.

## 0.1.1

### Added

- Deno can install `@kt3k/gawa` from JSR (`deno add jsr:@kt3k/gawa`). The git URL import still works.
- A release can be cut from `main` with the `release` workflow (`workflow_dispatch`). That run tags `vX.Y.Z`, creates the GitHub Release, and publishes to JSR. Pushing the tag by hand still runs the same publish steps.

## 0.1.0

- Web SDK, iOS bridge, and Android bridge. Protocol version 1.
- Install from a git tag: npm (`github:kt3k/gawa#v0.1.0`), Deno (raw `web/mod.ts`), Swift Package Manager, and JitPack.
- `emit(event)` on iOS and Android sends an event with JSON `null` data. `emit(event, data)`, including `nil as String?` and `null as String?`, is unchanged.
- `bridge.has(method)` reports whether the host registered that method. A current router answers the reserved call `gawa.methods` with the registered names. An older shell, which replies `unknown_method`, makes `has` resolve `null` instead of rejecting. `unknown_method` (message `unknown method: <name>`) stays the stable code for a missing method.
- The web `call` type accepts a generic method key, so a helper `callHost<K extends keyof Methods>(method, params)` does not need a cast. Methods with no parameter are still called with no second argument. A `null` or `void` event listener may omit its argument.
- The schema generator accepts `T | null`, `T[]`, named structs (shared names are emitted once, including structs used as results), and payload-less events (`"data": null`). An empty event list is `Record<never, never>`, not `{}`. `--schema`, `--ts`, `--swift`, `--kotlin`, and `--kotlin-package` override the example paths and the Kotlin package. The no-argument command still writes the example apps.
- `installMock({ legacyMethods: true })` answers `gawa.methods` with `unknown_method`, so `has` resolves `null`.
