# Improvement log

Short notes from maintenance passes. User-visible changes also go in
`CHANGELOG.md` under `## Unreleased`. Newest first.

## 2026-12-28

`protocol/cases.json` now covers event payloads SPEC.md section 4.4 already
required: `0`, `false`, and a string, next to JSON `null`. The page tests
deliver those values. The iOS fixture runner had cast every event `data` to
`String?` and only asserted JSON `null`, so a non-string payload was not
checked. It now builds the envelope from the fixture value and compares
`data`. Android already compared `data`. `SPEC.md` already stated the rule,
so it was not rewritten. `deno run -A scripts/health.ts` passed before and
after the edit. iOS and Android were not run locally.

Left open: no open issues or Dependabot pull requests. CI on `main` was
green (`web`, `ios`, `android`, `android-e2e`, and the Pages deploy) on
`c541a33`. The backlog items that need a contact, a repository setting, or
a maintainer decision (security contact, code of conduct, private
vulnerability reporting, signed releases, and dependency bots beyond GitHub
Actions) are unchanged. Native docs still do not name reserved
`gawa.methods`; `scripts/health.ts` still does not run the web CI job's
`deno publish --dry-run`.

## 2026-12-21

The iOS router accepted a request `id` that did not fit in a signed 32-bit
integer, because `jsonInt` used the platform `Int` (64-bit). SPEC.md section
4 already required that range, and Android already ignored those messages.
`GawaRouter.jsonInt` now rejects values outside `Int32`. `protocol/cases.json`
covers `id` `2147483647` (accepted) and `2147483648` (ignored). The iOS docs
name the same bound. `SPEC.md` already stated the rule, so it was not
rewritten. `deno run -A scripts/health.ts` passed before and after the edit.
iOS and Android were not run locally.

Left open: no open issues or Dependabot pull requests. CI on `main` was
green (`web`, `ios`, `android`, `android-e2e`, and the Pages deploy) on
`def95e0`. The backlog items that need a contact, a repository setting, or
a maintainer decision (security contact, code of conduct, private
vulnerability reporting, signed releases, and dependency bots beyond GitHub
Actions) are unchanged.

## 2026-12-14

iOS install docs now lead with the Xcode steps: File > Add Package
Dependencies…, `https://github.com/kt3k/gawa`, Up to Next Major, and add
`Gawa` to the app target. README, `site/content/ios.md`,
`site/content/getting-started.md`, and the iOS install tab in
`site/landing.ts` keep the `Package.swift` lines as the alternative. The
landing tab stays one code block, with a single Xcode comment line. No
XcodeGen install example. `site/check.ts` requires the phrase
`Add Package Dependencies` on the home page, the iOS page, and Getting
Started. `deno run -A scripts/health.ts` passed before and after the edit.
iOS and Android were not run locally.

Left open: no open issues or Dependabot pull requests. CI on `main` was
green (`web`, `ios`, `android`, `android-e2e`, and the Pages deploy) on
`7d6f1fc`. The backlog items that need a contact, a repository setting, or
a maintainer decision (security contact, code of conduct, private
vulnerability reporting, signed releases, and dependency bots beyond GitHub
Actions) are unchanged.

## 2026-12-06

`web/build.sh` is gone. The npm build is now the `build` task in
`web/deno.json` (`deno task build` in `web/`), with the same `tsc` flags, and
the root `package.json` has `npm run build`, which runs that task. CI, the
health script, the README, the harness docs, and the site point at the task.
`examples/web/build.sh` was left for a second change. Both `deno task build` and
`npm run build` left `web/dist` byte-identical, and
`deno run -A scripts/health.ts` passed.

`examples/web/build.sh` is gone as well. The example page is built by the
`build` task in `examples/web/deno.json`. The npm package is renamed from
`gawa` to `@kt3k/gawa`, because the unscoped name is taken on npm.
`scripts/check-versions.ts` checks the name, and `site/check.ts` now fails on
an unscoped `from "gawa"` import. Docs install with
`npm install @kt3k/gawa@github:kt3k/gawa#vX.Y.Z`. That form was tried against
v0.1.1, whose package.json still says `gawa`, and it installed and imported as
`@kt3k/gawa`. `deno run -A scripts/health.ts` passed.

The npm publish moved off `NPM_TOKEN` to npm trusted publishing. The
maintainer registered `release.yml` as the trusted publisher of `@kt3k/gawa`
on npm. A new `npm` job in `release.yml`, next to `jsr`, gets an OIDC token
(`id-token: write`), checks out the tag, updates npm to 11.5.1 or later, checks
`package.json` against the tag, and runs `npm publish`. The composite action
`publish-release` now only creates the GitHub Release.
`scripts/check-workflow-permissions.ts` and `scripts/health.ts` passed. The
workflow itself runs only on a release.

The maintainer asked for 0.1.2. `package.json`, `jsr.json`, and the Android
default are 0.1.2, `## Unreleased` became `## 0.1.2`, and the README install
snippets name v0.1.2.

`gradle/actions/setup-gradle` is v6 with `cache-provider: basic`, the MIT
cache provider over `actions/cache`. v6's default provider is the proprietary
`gradle-actions-caching` under Gradle's Terms of Use; the maintainer chose
not to use it. Dependabot PR #11 (v4 to v6 with the default) is closed.

## 2026-11-30

Both routers ignored an integer JSON number written as `1.0` or `1e2`.
iOS `as? Int` fails when `JSONSerialization` stored the value as a double,
and Android `intOrNull` only accepts a bare integer token. SPEC.md section 4
already required those spellings to be the integer. `jsonInt` on each router
now uses the numeric value, still rejects fractions, numeric strings, and
booleans, and still limits Android to a signed 32-bit integer.
`protocol/cases.json` covers `gawa`/`id` of `1.0`, an `id` of `1e2`, and a
hello whose `gawa` is `1.0`. `deno run -A scripts/health.ts` passed. The
Android router was compiled with kotlinc 2.1.0 against
kotlinx-serialization-json 1.7.3 and probed for those spellings, fractions,
numeric strings, booleans, and the signed 32-bit bounds. The Gradle Android
job and iOS were not run locally.

Left open: Dependabot PR #11 (`gradle/actions` 4 to 6) is still a maintainer
decision. v6 moves caching into a proprietary component. The backlog items
that need a contact are unchanged.

## 2026-11-23

The iOS router treated a JSON boolean as an integer, because
`JSONSerialization` boxes `true` as `NSNumber` and `as? Int` reads it as `1`.
A request with `gawa: true` or `id: true` got a reply on iOS and none on
Android. `GawaRouter.jsonInt` rejects booleans and fractional numbers.
`protocol/cases.json` now has those three ignored requests, and SPEC.md
section 4 names them next to the numeric-string rule. `deno run -A
scripts/health.ts` passed. iOS and Android were not run locally.

Left open: Dependabot PR #11 (`gradle/actions` 4 to 6) is green, but v6
moves caching into a proprietary component and says the upgrade accepts
that component's terms. Caching is on unless disabled. That acceptance is
a maintainer decision. The backlog items that need a contact are unchanged.

## 2026-11-21

Version 0.1.1 folds the JSR install and the `workflow_dispatch` release
into `CHANGELOG.md`. The tag is pushed by hand after the version PR merges,
so the existing tag-push path creates the GitHub Release and publishes to JSR.

## 2026-11-20

JSR package `@kt3k/gawa` is configured in `jsr.json` (web module only).
`deno publish --dry-run` runs in the web CI job. The `release` workflow
publishes to JSR after the GitHub Release, and the `jsr` workflow can
publish an existing tag without cutting another release. Neither was run.
OIDC is already linked on JSR.

## 2026-11-19

Releases are cut from `main` with workflow_dispatch on `.github/workflows/release.yml`
(Actions, workflow `release`, Run workflow). An empty version input uses
`package.json`. The run refuses any ref other than `refs/heads/main`, a
missing changelog section, an existing tag, and a main commit whose `web`,
`ios`, `android`, or `android-e2e` check is not success. It pushes `vX.Y.Z`
and creates the GitHub Release in that same run, because a tag pushed with
`GITHUB_TOKEN` does not start another workflow. Pushing a tag by hand still
runs the shared publish action. `contents: write` stays on those jobs only.
The workflow was not run.

## 2026-11-16

Workflow tokens follow Scorecard's Token-Permissions check: read-only at
the top of each workflow, write only on the job that needs it. `ci.yml`
had no `permissions` key; it is now `contents: read`. The jobs check out
the repo and run tests. `pages.yml` keeps `pages: read` because
`actions/configure-pages` calls Get a GitHub Pages site, and moves
`pages: write` and `id-token: write` onto the deploy job, which is what
`actions/deploy-pages` documents. `release.yml` moves `contents: write`
onto the release job. `scripts/check-workflow-permissions.ts` fails a
workflow that omits that block or grants write above `jobs:`. It runs in
`scripts/health.ts` and in the `web` CI job. `deno run -A scripts/health.ts`
passed. iOS and Android were not run locally.

## 2026-11-15

`main` will require the CI checks `web`, `ios`, `android`, and `android-e2e`
before a merge. Only the repository admin (@kt3k) may bypass that ruleset
and push directly. Agents, including the weekly harness loop, push a working
branch, open a pull request against `main`, wait for those checks, and merge.
The maintainer does not want issue labels such as `good first issue`; do not
create them. `ci` runs on pull requests targeting `main` as well as on pushes
to `main`. Job names are unchanged.

## 2026-11-14

Landing copy pass against general copywriting advice (clear beats clever,
concrete beats abstract, benefits over mechanism). The tagline "the shell
around something" said nothing about what gawa wraps, so it is now "the
shell around a WebView", which the page title and og:image alt already used.
README matches. The hero note no longer repeats "on both ends" or the origin
check that feature 03 states. Feature 01 says why a real origin matters, and
feature 02 says what a call returns. `cd site && deno task check` passed.

## 2026-11-14

Landing hero, second pass: the large 側 took about 170px of the first screen
and pushed the code pair below the fold. Library landing pages lead with a
headline that says what the tool does and put code above the fold, so 側 is
now a small seal beside the "gawa" wordmark, the h1 states what gawa is, and
the call / register pair fits in a 1280×800 first screen. `.hero-kana`
stays as the seal class. `cd site && deno task check` passed. Checked
desktop, phone, and dark mode in screenshots.

## 2026-11-14

Landing hero: replaced the three-row "Page / gawa / WebView" stack with the
page call and the app handler side by side (TypeScript next to Swift /
Kotlin tabs, `call` and `emit` arrows between them). The survey of developer
tool landing pages behind this: library heroes show code, and two-sided
tools show both ends. The lower "Quick example" is now "Full example".
`cd site && deno task check` passed. Checked desktop, phone, and dark mode
in screenshots.

## 2026-11-14

Schema generator: nullable types, arrays, named structs emitted once
(including result types), and payload-less events. Empty event lists no
longer generate `{}`. CLI flags `--schema`, `--ts`, `--swift`, `--kotlin`,
and `--kotlin-package` keep the example defaults. `installMock` gained
`legacyMethods` so tests can see `has` resolve null. `deno test schema` is
part of health.ts.

## 2026-11-14

Payload-less `emit(event)` on iOS and Android, a generic `call` type so a
wrapper needs no cast, and `bridge.has` backed by the reserved router method
`gawa.methods`. `unknown_method` stays the missing-method code. Older shells
make `has` resolve `null`. `protocol/cases.json` checks the method list.
`deno run -A scripts/health.ts` passed. iOS and Android were left to CI.

## 2026-11-13

Added this harness, `AGENTS.md`, `CONTRIBUTING.md`, issue and pull request
templates, and a weekly Dependabot config for GitHub Actions. Recorded the
survey in `docs/oss-practices.md`. `scripts/health.ts` runs the local half of
CI. Did not add `SECURITY.md` or `CODE_OF_CONDUCT.md`: both need a contact
the repository does not state. Did not tag a release.
