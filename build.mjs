import { mkdirSync, writeFileSync, copyFileSync, rmSync } from 'node:fs'
import { marked } from 'marked'
import { guides, matrix } from './content/guides.mjs'

rmSync('dist', { recursive: true, force: true })
mkdirSync('dist')
await import('./compile.mjs')
copyFileSync('site.css', 'dist/site.css')
copyFileSync('.proto/LICENSE', 'dist/proto-license.txt')
// A top-level 404 disables the Pages fallback to the Chinese homepage for unknown routes.
writeFileSync(
  'dist/404.html',
  `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>找不到页面 · Page not found · TB371FC</title><link rel="stylesheet" href="/site.css"></head>
<body><main><section class="intro">
  <span class="eyebrow">TB371FC / 404</span>
  <h1>找不到页面</h1><p lang="en">Page not found</p>
  <div class="actions"><a class="primary" href="/" hreflang="zh-CN">返回首页</a><a href="/en/" hreflang="en" lang="en">English home</a></div>
</section></main></body></html>`,
)
writeFileSync(
  'dist/_headers',
  ['/site.js', '/site.css'].map((asset) => asset + '\n  Cache-Control: no-cache\n').join('\n'),
)
const gh = 'https://github.com/cyjin-yl/'
const repos = [
  'tb371fc-index',
  'tb371fc-mainline',
  'TB371FC-6.12',
  'UniXNU-tb371fc',
  'sosetta',
  'qemu-tb371fc',
]
const release = gh + repos[1] + '/releases/tag/v7.3.11-tb371fc.97'
const glyphs = {
  home: 'M3 6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z M6 15l4-5 3 3 4-5',
  hardware: 'M5 5h14v14H5zM9 9h6v6H9z M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3M19 9h3m-3 6h3',
  install: 'M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4',
  linux: 'M3 5h18v14H3zM7 9l3 3-3 3m6 0h4',
  macos: 'M4 4h16v13H4zM12 17v3m-4 0h8M8 9h.1M16 9h.1M9 12q3 3 6 0',
  arrow: 'M4 12h16m-7-7 7 7-7 7',
  out: 'M6 18 18 6M7 6h11v11',
  globe: 'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M2 12h20M12 2q-8 10 0 20 8-10 0-20',
}
const icon = (key) =>
  '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
  glyphs[key] +
  '"/></svg>'
const pages = ['home', 'hardware', 'install', 'linux', 'macos']
for (const zh of [true, false]) {
  const t = (a, b) => (zh ? a : b)
  const link = (id, cn = zh) => (cn ? '/' : '/en/') + (id === 'home' ? '' : id + '/')
  const names = t(
    ['总览', '硬件支持', '安装指南', 'Linux 适配', 'macOS 进展'],
    ['Overview', 'Hardware', 'Installation', 'Linux', 'macOS'],
  )
  const notes = t(
    [
      '',
      '查看实机、模拟器与待验证项目。',
      '从备份 Android 恢复分区到启动 Fedora。',
      '从 6.12 到 7.3.11，追溯驱动与 NPU 编译器。',
      '从 XNU 启动到 QEMU 登录界面。',
    ],
    [
      '',
      'Separate tablet tests from emulation.',
      'Back up recovery and boot Fedora from microSD.',
      'Follow the drivers and NPU compiler from 6.12 to 7.3.11.',
      'Trace XNU startup to the QEMU login screen.',
    ],
  )
  for (const [index, id] of pages.entries()) {
    const dest = 'dist' + link(id)
    mkdirSync(dest, { recursive: true })
    const trail = pages
      .map(
        (p, i) =>
          '<a ' + (p === id ? 'aria-current="page"' : '') + ' href="' + link(p) + '">' + names[i] + '</a>',
      )
      .join('')
    const home = `<section class="hero"><div class="intro">
      <span class="eyebrow"><i></i> Lenovo · ${t('小新 Pad Pro 12.7 英寸', 'Xiaoxin Pad Pro 12.7″')} · 2023</span>
      <h1>TB371FC</h1><p>${t('在骁龙 870 平板上运行 Fedora Linux。查看硬件实测、双启动指南和 macOS 移植进展。', 'Run Fedora Linux on a Snapdragon 870 tablet. Explore hardware results, dual boot and the macOS port.')}</p>
      <div class="actions"><a class="primary" href="${link('install')}">${t('开始安装', 'Install Fedora')} ${icon('arrow')}</a><a href="${release}">Linux 7.3.11 ${icon('out')}</a></div></div>
      <div class="device" aria-label="${t('平板示意图', 'Tablet illustration')}"><div class="shadow" aria-hidden="true"></div><div class="screen"><canvas aria-hidden="true"></canvas><tb-lens>${icon('hardware')} SM8250-AC</tb-lens></div></div></section>
      <section><h2>${t('探索项目', 'Explore the project')}</h2><div class="grid">${pages
        .slice(1)
        .map(
          (p, i) =>
            `<a href="${link(p)}"><tb-panel><span class="badge">${icon(p)}</span>${icon('arrow')}<h3>${names[i + 1]}</h3><p>${notes[i + 1]}</p></tb-panel></a>`,
        )
        .join('')}</div></section>
      <section><h2>${t('当前进展', 'At a glance')}</h2>${marked.parse(matrix(t, true))}</section>`
    const toc = []
    const content = index
      ? marked.parse(guides[id](t)).replace(/<h2>(.*?)<\/h2>/g, (_, heading) => {
          const key = 'part-' + (toc.length + 1)
          toc.push('<a href="#' + key + '">' + heading + '</a>')
          return '<h2 id="' + key + '">' + heading + '</h2>'
        })
      : ''
    const article = `<div class="article"><aside><strong>${t('本页目录', 'On this page')}</strong>${toc.join('')}</aside><article><span class="eyebrow">TB371FC &nbsp; / &nbsp; 2026.12.26</span><h1>${names[index]}</h1>${content}</article></div>`
    writeFileSync(
      dest + 'index.html',
      `<!doctype html><html lang="${t('zh-CN', 'en')}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${names[index]} · TB371FC</title><meta name="description" content="${notes[index] || 'TB371FC · Fedora Linux, UniXNU, Sosetta & QEMU'}"><link rel="stylesheet" href="/site.css"><script type="module" src="/site.js"></script></head>
      <body><header><tb-panel><div class="bar"><a class="brand" href="${link('home')}">${icon('home')} TB371FC</a><nav>${trail}</nav><a class="language" href="${link(id, !zh)}" hreflang="${t('en', 'zh-CN')}">${icon('globe')} ${t('English', '中文')}</a></div></tb-panel></header>
      <main>${index ? article : home}</main><footer><h2>${t('源代码与发布', 'Source & releases')}</h2><div>${repos.map((r) => '<a href="' + gh + r + '">' + r + icon('out') + '</a>').join('')}<a href="${release}">v7.3.11-tb371fc.97 ${icon('out')}</a></div>
      <small>2026-12-26 &nbsp; · &nbsp; <a href="${gh}tb371fc.cyjin.dev">${t('本站源码', 'Site source')} · AGPL-3.0-only</a> &nbsp; · &nbsp; <a href="/proto-license.txt">Proto-UI · MIT</a></small></footer></body></html>`,
    )
  }
}
