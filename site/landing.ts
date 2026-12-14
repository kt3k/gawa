import { GITHUB, siteUrl } from "./base.ts";
import { escapeHtml } from "./html.ts";
import { highlight } from "./markdown.ts";
import { promptBlock, SPEC_URL } from "./prompt.ts";

function blocks(parts: { lang: string; code: string }[]): string {
  return parts.map((part) => highlight(part.code, part.lang)).join("");
}

function tabset(
  name: string,
  label: string,
  items: { id: string; label: string; html: string }[],
): string {
  const buttons = items.map((item, index) => {
    const selected = index === 0;
    const id = `${name}-${item.id}`;
    return `<button type="button" class="tab" role="tab" id="tab-${id}" aria-selected="${selected}" aria-controls="panel-${id}" tabindex="${
      selected ? "0" : "-1"
    }">${escapeHtml(item.label)}</button>`;
  }).join("");
  const panels = items.map((item, index) => {
    const id = `${name}-${item.id}`;
    const hidden = index === 0 ? "" : " hidden";
    return `<div role="tabpanel" id="panel-${id}" aria-labelledby="tab-${id}"${hidden}>${item.html}</div>`;
  }).join("");
  return `<div class="panel" data-tabs>
  <div class="panel-bar">
    <span class="dots" aria-hidden="true"><i></i><i></i><i></i></span>
    <div class="tab-tools">
      <div class="tablist" role="tablist" aria-label="${
    escapeHtml(label)
  }">${buttons}</div>
      <button type="button" class="copy" data-copy>Copy</button>
    </div>
  </div>
  ${panels}
</div>`;
}

/** Home page body. Install snippets use `version` from package.json. */
export function landing(version: string, base: string): string {
  const started = siteUrl(base, "docs/getting-started/");
  const originDoc = siteUrl(base, "docs/ios/#serving-the-page");
  const callDoc = siteUrl(base, "docs/web/#calls");
  const securityDoc = siteUrl(base, "docs/spec/#7-transports");
  const why = siteUrl(base, "docs/why/");
  const specPage = siteUrl(base, "docs/spec/");
  const tag = `v${version}`;
  const install = tabset("install", "Install", [
    {
      id: "npm",
      label: "npm",
      html: blocks([
        {
          lang: "sh",
          code: "npm install @kt3k/gawa\n",
        },
        { lang: "ts", code: `import { createBridge } from "@kt3k/gawa";\n` },
      ]),
    },
    {
      id: "deno",
      label: "Deno",
      html: blocks([
        { lang: "sh", code: "deno add jsr:@kt3k/gawa\n" },
        {
          lang: "ts",
          code: `import { createBridge } from "jsr:@kt3k/gawa";\n`,
        },
        {
          lang: "ts",
          code:
            `import { createBridge } from "https://raw.githubusercontent.com/kt3k/gawa/${tag}/web/mod.ts";\n`,
        },
      ]),
    },
    {
      id: "ios",
      label: "iOS",
      html: blocks([{
        lang: "swift",
        code:
          `// Xcode: File > Add Package Dependencies…, https://github.com/kt3k/gawa, Up to Next Major, add Gawa to the app target.
// Or in Package.swift:
.package(url: "https://github.com/kt3k/gawa", from: "${version}")

// In the app target, depend on the Gawa product.
// The package identity is the repository name.
.product(name: "Gawa", package: "gawa")
`,
      }]),
    },
    {
      id: "android",
      label: "Android",
      html: blocks([{
        lang: "kotlin",
        code: `// settings.gradle.kts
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
    implementation("com.github.kt3k:gawa:${tag}")
}
`,
      }]),
    },
  ]);

  const example = tabset("example", "Full example", [
    {
      id: "web",
      label: "Web",
      html: blocks([{
        lang: "ts",
        code: `import { createBridge } from "@kt3k/gawa";

// Describe what your app implements.
type Methods = {
  "kv.get": (p: { key: string }) => string | null;
  "kv.set": (p: { key: string; value: string }) => void;
  "app.version": () => string;
};
type Events = { back: null };

const bridge = createBridge<Methods, Events>();

if (bridge.available) {
  const lang = await bridge.call("kv.get", { key: "lang" }); // string | null
  bridge.on("back", () => {
    // The app's back button was pressed: close a dialog the page has open.
  });
} else {
  // In a normal browser: fall back to web APIs.
}
`,
      }]),
    },
    {
      id: "ios",
      label: "iOS",
      html: blocks([{
        lang: "swift",
        code: `import Gawa
import WebKit

let config = WKWebViewConfiguration()
let root = Bundle.main.url(forResource: "www", withExtension: nil)!
config.setURLSchemeHandler(GawaSchemeHandler(root: root), forURLScheme: "app")
let webView = WKWebView(frame: .zero, configuration: config)

let bridge = GawaBridge(allowedOrigins: [URL(string: "app://localhost")!])
struct KVGet: Decodable { let key: String }
bridge.router.register("kv.get") { (p: KVGet) -> String? in
    UserDefaults.standard.string(forKey: p.key)
}
bridge.router.register("app.version") { () -> String in "1.0" }
bridge.attach(to: webView)

webView.load(URLRequest(url: URL(string: "app://localhost/index.html")!))

// Later:
try bridge.emit("back")
`,
      }]),
    },
    {
      id: "android",
      label: "Android",
      html: blocks([{
        lang: "kotlin",
        code: `import io.github.kt3k.gawa.*
import kotlinx.serialization.Serializable

@Serializable data class KVGet(val key: String)

val webView = WebView(context)
webView.webViewClient = GawaWebViewClient(GawaAssets.loader(context))

val bridge = GawaBridge(webView) // before loading the page
// prefs is the app's own SharedPreferences.
bridge.router.register<KVGet, String?>("kv.get") { prefs.getString(it.key, null) }
bridge.router.register<Unit, String>("app.version") { "1.0" }

webView.settings.javaScriptEnabled = true
webView.loadUrl(GawaAssets.url())

// Later:
bridge.emit("back")
`,
      }]),
    },
  ]);

  const heroPage = tabset("hero-page", "Page", [
    {
      id: "ts",
      label: "Page · TypeScript",
      html: blocks([{
        lang: "ts",
        code: `const bridge = createBridge<Methods, Events>();

// Call the app and get a typed reply.
const lang = await bridge.call("kv.get", { key: "lang" });

// Listen for events from the app.
bridge.on("back", () => closeDialog());
`,
      }]),
    },
  ]);
  const heroApp = tabset("hero-app", "App", [
    {
      id: "swift",
      label: "iOS · Swift",
      html: blocks([{
        lang: "swift",
        code: `// Answer the page's call.
bridge.router.register("kv.get") { (p: KVGet) -> String? in
    UserDefaults.standard.string(forKey: p.key)
}

// Send the page an event.
try bridge.emit("back")
`,
      }]),
    },
    {
      id: "kotlin",
      label: "Android · Kotlin",
      html: blocks([{
        lang: "kotlin",
        code: `// Answer the page's call.
bridge.router.register<KVGet, String?>("kv.get") {
    prefs.getString(it.key, null)
}

// Send the page an event.
bridge.emit("back")
`,
      }]),
    },
  ]);

  return `<div class="wrap home">
  <section class="hero">
    <div class="hero-intro">
      <p class="hero-brand"><span class="hero-kana" lang="ja" aria-hidden="true">側</span><span class="hero-name">gawa</span><span class="lede">the shell around a WebView.</span><span class="pill">v${
    escapeHtml(version)
  }</span></p>
      <h1>A thin, typed bridge between a web page and the app that hosts it.</h1>
      <p class="hero-copy">For WKWebView on iOS 15+ and WebView on Android 24+. Nothing more: no runtime, no plugin system, no CLI, no opinion about your screens.</p>
      <div class="actions">
        <a class="button" href="${started}">Get started</a>
        <a class="button button-ghost" href="${GITHUB}">View on GitHub</a>
      </div>
    </div>
    <div class="hero-pair">
      ${heroPage}
      <div class="hero-flow" aria-hidden="true">
        <span><code>call</code> <i class="arrow-x">→</i><i class="arrow-y">↓</i></span>
        <span><i class="arrow-x">←</i><i class="arrow-y">↑</i> <code>emit</code></span>
      </div>
      ${heroApp}
    </div>
    <p class="hero-note">One method name, typed on both ends. It attaches to the WKWebView or WebView already in your app.</p>
  </section>

  <section id="features">
    <h2 class="section-title">What it does</h2>
    <div class="feature-grid">
      <article>
        <p class="num">01</p>
        <h3><a href="${originDoc}">Real-origin asset serving</a></h3>
        <p>Serve bundled files from a real origin instead of <code>file://</code>, so the page gets the same-origin rules it has on the web.</p>
        <ul class="spec">
          <li><span class="spec-k">iOS</span><span class="spec-v"><code>WKURLSchemeHandler</code><span aria-hidden="true">→</span><code>app://localhost/</code></span></li>
          <li><span class="spec-k">Android</span><span class="spec-v"><code>WebViewAssetLoader</code><span aria-hidden="true">→</span><code>https://appassets.androidplatform.net/</code></span></li>
        </ul>
      </article>
      <article>
        <p class="num">02</p>
        <h3><a href="${callDoc}">Typed RPC and events</a></h3>
        <p>A call returns a Promise with a typed result or a <code>GawaError</code>. The app can also push events to the page.</p>
        <ul class="spec">
          <li><span class="spec-k">iOS</span><span class="spec-v"><code>WKScriptMessageHandlerWithReply</code></span></li>
          <li><span class="spec-k">Android</span><span class="spec-v"><code>WebViewCompat.addWebMessageListener</code></span></li>
        </ul>
      </article>
      <article>
        <p class="num">03</p>
        <h3><a href="${securityDoc}">Origin checks</a></h3>
        <p>Only your bundled page can talk to the app.</p>
        <ul class="spec">
          <li><span class="spec-k">iOS</span><span class="spec-v">The message's security origin against an allowlist. Main frame only by default.</span></li>
          <li><span class="spec-k">Android</span><span class="spec-v"><code>allowedOriginRules</code> on the message listener. Main frame only.</span></li>
        </ul>
      </article>
    </div>
  </section>

  <section id="install">
    <h2 class="section-title">Install</h2>
    <p class="section-intro">Build a compatible gawa from the spec, or use the reference packages in this repository.</p>
    <p class="option-kicker">Option 1 · recommended</p>
    <h3 class="option-title">Make your own</h3>
    <p class="section-intro">Tell a coding agent to implement <a href="${SPEC_URL}">SPEC.md</a>. It can target the web page, iOS, Android, or another platform. <a href="${specPage}">The spec page</a> has the same prompt.</p>
    ${promptBlock()}
    <p class="option-kicker">Option 2</p>
    <h3 class="option-title">Use the reference implementation</h3>
    <p class="section-intro">These packages are the implementation in this repository. The web page client is <code>@kt3k/gawa</code> on npm and JSR. iOS and Android install from a git tag.</p>
    ${install}
    <p class="caption">The npm package <code>@kt3k/gawa</code> ships the compiled <code>web/dist</code>. Swift Package Manager uses the <code>Gawa</code> product, iOS 15+ / macOS 12+. Android is minSdk 24, built by <a href="https://jitpack.io/#kt3k/gawa">JitPack</a> on first request.</p>
  </section>

  <section id="example">
    <h2 class="section-title">Full example</h2>
    <p class="section-intro">The page describes what the app implements. Each platform serves the bundled page, registers the same method names, and attaches the bridge.</p>
    ${example}
    <p class="caption">Calls reject with <code>GawaError</code> (<code>err.code</code>, <code>err.message</code>). In a normal browser, <code>available</code> is false. <a href="${why}">Why gawa, next to Capacitor and others</a>.</p>
  </section>

  <section class="close">
    <p class="pull">Add a WKWebView or WebView anywhere and attach gawa to it.</p>
    <a class="button" href="${started}">Read the docs</a>
  </section>
</div>`;
}
