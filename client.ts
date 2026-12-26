import { LiquidGlassSurfaceRoot } from './.generated/LiquidGlassSurfaceRoot'
import { LiquidGlassButton } from './.generated/LiquidGlassButton'
import { AdaptToWebComponent } from '@proto.ui/adapter-web-component'
import Surface from '@proto.ui/prototypes-liquid-glass/surface'
import { THEME } from './.proto/packages/prototypes/liquid-glass/src/theme'
import {
  createCanvasBackdropLease,
  createWebMaterialPreferences,
  createWebMaterialSink,
} from '@proto.ui/adapter-base/web-material'

// Like apps/www, use emitted surfaces for ordinary cards and the adapter for optics.
customElements.define(
  'tb-panel',
  class extends LiquidGlassSurfaceRoot {
    connectedCallback() {
      this.setProps({ variant: 'outline', radius: 'xl', border: 'all', elevation: 'raised' })
      super.connectedCallback()
    }
  },
)
customElements.define('tb-action', LiquidGlassButton)
const zh = document.documentElement.lang === 'zh-CN'
for (const pre of document.querySelectorAll('pre')) {
  const button = document.createElement('tb-action') as LiquidGlassButton
  const label = zh ? '复制' : 'Copy'
  button.textContent = label
  button.setProps({ size: 'sm', material: 'opaque' })
  button.addEventListener('click', async (event) => {
    if (!(event instanceof CustomEvent)) return
    try {
      await navigator.clipboard.writeText(pre.querySelector('code')!.textContent!)
      button.textContent = zh ? '已复制' : 'Copied'
    } catch {
      const range = document.createRange()
      range.selectNodeContents(pre.querySelector('code')!)
      getSelection()?.removeAllRanges()
      getSelection()?.addRange(range)
      button.textContent = zh ? '请手动复制' : 'Copy selection'
    }
    setTimeout(() => (button.textContent = label), 1800)
  })
  pre.append(button)
}

// Draw the tablet wallpaper directly into the visible source. The optical
// element only samples this canvas, never a snapshot of the page or its text.
const screen = document.querySelector<HTMLElement>('.screen')
if (screen) {
  const canvas = screen.querySelector('canvas')!
  const source = createCanvasBackdropLease(screen, canvas)
  const paint = () =>
    source.draw((ctx, w, h) => {
      ctx.scale(w / 800, h / 500)
      const bg = ctx.createLinearGradient(100, 0, 620, 500)
      bg.addColorStop(0, '#0b1c54')
      bg.addColorStop(0.46, '#1057c2')
      bg.addColorStop(1, '#78e6ec')
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, 800, 500)
      for (const [y, amp, from, to] of [
        [65, 190, '#78e8fa', '#235acf'],
        [150, 160, '#e0f7ff', '#719dfa'],
        [220, 180, '#a1b7ff', '#224fe1'],
        [295, 165, '#716bfa', '#162786'],
        [365, 156, '#284cd4', '#091943'],
      ] as const) {
        const band = ctx.createLinearGradient(220, y, 500, y + 150)
        band.addColorStop(0, from)
        band.addColorStop(1, to)
        ctx.beginPath()
        ctx.moveTo(-5, y + amp)
        ctx.bezierCurveTo(280, y + amp + 100, 440, y - amp, 805, y - 65)
        ctx.lineTo(805, 510)
        ctx.lineTo(-5, 510)
        ctx.fillStyle = band
        ctx.fill()
        for (let i = 0; i < 48; i++) {
          ctx.beginPath()
          ctx.moveTo(-5, y + amp + i * 2)
          ctx.bezierCurveTo(280, y + amp + 100 + i * 3, 440, y - amp + i * 1.7, 805, y - 65 + i * 3)
          ctx.lineWidth = i === 0 ? 2 : 0.75
          ctx.strokeStyle = 'rgba(255,255,255,' + (0.52 - i / 95) + ')'
          ctx.stroke()
        }
      }
    })
  const options = {
    source,
    preferences: createWebMaterialPreferences(window),
    palette: {
      current: () => ({ revision: 1, scheme: 'light', colors: THEME.light }),
      subscribe: () => () => {},
    },
  }
  paint()
  new ResizeObserver(paint).observe(canvas)
  customElements.define(
    'tb-lens',
    AdaptToWebComponent(Surface, {
      register: false,
      registerAs: 'tb-lens',
      getProps: () => ({ variant: 'outline', radius: 'full', material: 'auto' }),
      createVisualSink: (host, effects) => createWebMaterialSink(host, effects, options),
    }),
  )
}
