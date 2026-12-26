# TB371FC · 联想小新 Pad Pro 12.7

A bilingual field guide for tb371fc.cyjin.dev. The Chinese site lives at / and the English site at /en/. Both cover hardware, Fedora installation and recovery, the Linux port and macOS research. Each route is a real HTML directory with a language switch to its counterpart.

## Build

Use Git, Node 24.14.0 and pnpm 10.32.1. Run from the repository root.

~~~sh
pnpm install --frozen-lockfile --ignore-scripts
pnpm run setup
pnpm build
pnpm exec playwright install chromium --with-deps --only-shell
pnpm test
pnpm links
~~~

The setup script fetches [Proto-UI](https://github.com/Proto-UI/Proto-UI) at the full commit in [proto.sha](proto.sha) and uses its frozen workspace lock. Compiler 0.4 is an unpublished draft. [compile.mjs](compile.mjs) lowers the Liquid Glass Surface and Button prototypes into checked IR, emits Web Components and bundles them with the upstream runtime. The optical badge uses the Web Component adapter with a live canvas lease and Web Material Sink. Reduced transparency or unavailable WebGL2 can select opaque paint. Text, navigation and code remain available without JavaScript.

Edit paired translations in [content](content). Keep tablet, emulator, host and planned work distinct. Verify scripts and manifests against the linked release. Keep firmware, personal identifiers, system images, authentication material and raw device logs out of the site. The guides document operator actions. The test suite never writes to a device.

## Verification and deployment

The browser test serves dist on loopback. It checks both languages at mobile and desktop widths, navigation, local links, clipboard content, optical rendering and page errors. Set SHOTS to an existing directory to save homepage screenshots. The separate links command visits public GitHub destinations and needs network access.

CI publishes a static artifact only. Serve its contents at the HTTPS origin root with index.html as the directory index. Keep 404 responses for missing paths and revalidate site.js and site.css on deploy. No server runtime or SPA rewrite is needed. DNS and TLS are managed separately.

Original site and text are [AGPL-3.0-only](LICENSE). The browser bundle includes MIT-licensed Proto-UI code. Preserve the generated proto-license.txt and the footer source link when deploying.
