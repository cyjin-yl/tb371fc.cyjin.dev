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

The Site workflow builds and tests pull requests and pushes to `main`. After a successful push build, a separate job publishes that run’s `tb371fc-static` artifact to `dist/` on the `pages` branch. A superseded build cannot replace a newer publication. Edit the source on `main`. The workflow owns `pages`.

Connect Cloudflare Pages to this repository with `pages` as its production branch, no build command, and `dist` as its output directory. Disable preview branch builds. Bind `tb371fc.cyjin.dev` in Custom domains. The artifact includes `404.html` to preserve missing-route responses and `_headers` to revalidate the unversioned script and stylesheet. GitHub Actions needs no Cloudflare credential.

Original site and text are [AGPL-3.0-only](LICENSE). The browser bundle includes MIT-licensed Proto-UI code. Preserve the generated proto-license.txt and the footer source link when deploying.
