import { install } from './install.mjs'
import { linux, macos } from './history.mjs'

export function matrix(t, brief = false) {
  const rows = [
    [
      'Fedora 45 · GNOME 51',
      t('实机', 'Tablet'),
      t(
        'Linux 7.3.11 发布包，microSD 根文件系统。SELinux 可配置为 Enforcing。',
        'Linux 7.3.11 release with a microSD root. SELinux can run enforcing.',
      ),
    ],
    [
      'Adreno 650',
      t('实机 · Linux', 'Tablet · Linux'),
      t(
        'Freedreno、双 DSI + DSC、最高 144 Hz。NativeMetal 另在 QEMU 验证。',
        'Freedreno and dual DSI with DSC up to 144 Hz. NativeMetal was tested separately in QEMU.',
      ),
    ],
    [
      'NPU230',
      t('实机', 'Tablet'),
      t(
        'DRM accel 驱动和 npuc Wave 6 有实机比对。ggml 插件只接部分算子。',
        'DRM accel and npuc Wave 6 have tablet comparisons. The ggml plugin handles selected operations.',
      ),
    ],
    [
      'UEFI · SDCC2',
      'QEMU',
      t(
        '纯源码 microSD 驱动，Secure Boot 验签到 /init。尚未在平板启动。',
        'Source-built microSD driver and Secure Boot through /init. Tablet boot pending.',
      ),
    ],
    [
      'macOS 27 · UniXNU',
      'QEMU',
      t(
        '八核并行 A650 模型已显示 r16 登录界面。尚未进入完整桌面。',
        'The eight-core parallel A650 model shows the r16 login screen. Full desktop still pending.',
      ),
    ],
    [
      'Sosetta v0.6.0',
      t('分项实测', 'Component tests'),
      t(
        '纯 Rust 翻译器。SM8250 NEON W4A8 和 W4A16 有独立实机数据。',
        'Rust translator. Independent W4A8 and W4A16 NEON measurements on SM8250.',
      ),
    ],
    [
      'USB 3 · DP',
      'QEMU',
      t(
        'PS5169 路由、xHCI 与 DP 驱动配置。实机外接屏端到端待测。',
        'PS5169 routing, xHCI and DP driver configuration. Physical monitor path unverified.',
      ),
    ],
    [
      t('触控与笔', 'Touch & pen'),
      t('实机', 'Tablet'),
      t(
        'NT36523、笔充电与键盘可用。新边缘过滤与 HID 息屏唤醒仍需复测。',
        'NT36523, pen charging and keyboard work. New edge filtering and HID sleep/wake need retesting.',
      ),
    ],
    [
      t('网络与音频', 'Radio & audio'),
      t('实机', 'Tablet'),
      t(
        'QCA6390 Wi-Fi 和蓝牙，四扬声器、双麦克风。蓝牙地址和功放配置来自本机。',
        'QCA6390 Wi-Fi and Bluetooth, four speakers and two microphones. Use this unit’s address and amplifier tuning.',
      ),
    ],
    [
      t('传感器与触觉', 'Sensors & haptics'),
      t('实机', 'Tablet'),
      t(
        'SLPI 旋转、光感、合盖开关，PM8150B 振动。需本机校准文件。',
        'SLPI rotation, ambient light, lid switch and PM8150B vibration. Unit-specific calibration required.',
      ),
    ],
    [
      t('相机与指纹', 'Camera & print'),
      t('部分验证', 'Partial'),
      t(
        '双摄与锁屏解锁通过。SoftISP 自动对焦仅主机测试，冷启动登录未验证。',
        'Both cameras and lock-screen unlock work. SoftISP autofocus is host-tested. Cold login unverified.',
      ),
    ],
    [
      t('供电与存储', 'Power & storage'),
      t('实机 + 模拟', 'Mixed'),
      t(
        '充电、挂起、UFS 和高速 microSD 已运行。充电看门狗恢复仅模拟验证。',
        'Charging, suspend, UFS and UHS microSD work. Charger watchdog recovery tested in emulation.',
      ),
    ],
  ]
  return [
    t('部件 | 证据 | 验证范围', 'Component | Evidence | Scope'),
    '---|---|---',
    ...rows.slice(0, brief ? 7 : rows.length).map((r) => r.join(' | ')),
  ].join('\n')
}

function hardware(t) {
  return [
    t(
      '适用于 2023 年联想小新 Pad Pro 12.7，型号 TB371FC，SM8250-AC。表中“实机”指对应项目曾在平板验证，各项可能来自不同构建。',
      'For the 2023 Lenovo Xiaoxin Pad Pro 12.7, model TB371FC, SM8250-AC. Tablet results refer to individual tests across builds.',
    ),
    '## ' + t('支持矩阵', 'Support matrix'),
    matrix(t),
    '## ' + t('如何核实', 'Check the evidence'),
    t(
      '先按设备表确认硬件，再查主线分项记录。模拟器可验证寄存器与驱动交互，无法替代线缆、显示器或电源实测。',
      'Identify the board first, then consult the subsystem notes. Emulation can exercise register and driver interactions. Cable, monitor and power tests still require hardware.',
    ),
    '[TB371FC](https://github.com/cyjin-yl/tb371fc-index/blob/main/docs/hardware.md) · [Linux](https://github.com/cyjin-yl/tb371fc-mainline/blob/main/README.md) · [QEMU](https://github.com/cyjin-yl/qemu-tb371fc/blob/tb371fc/README.md) · [UniXNU r16](https://github.com/cyjin-yl/tb371fc-index/issues/1)',
  ].join('\n\n')
}
export const guides = { hardware, install, linux, macos }
