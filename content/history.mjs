const base = 'https://github.com/cyjin-yl/'
const refs = (...paths) => paths.map(([name, path]) => '[' + name + '](' + base + path + ')').join(' · ')
const main = (...docs) =>
  refs(...docs.map((d) => [d, 'tb371fc-mainline/blob/v7.3.11-tb371fc.97/docs/' + d + '.md']))
const xnu = (...docs) =>
  refs(...docs.map((d) => [d.split('_')[0], 'UniXNU-tb371fc/blob/main/docs/ROUTE_A_MACOS_' + d + '.md']))

export function linux(t) {
  return [
    t(
      '2026 年 12 月 26 日的工程快照。沿着设备树、内核、用户空间和应用分层查看每项改动的验证范围。',
      'An engineering snapshot on 26 December 2026. Follow changes across the device tree, kernel, userspace and applications, with the scope of each result.',
    ),
    '## ' + t('从 6.12 到主线', 'From 6.12 to mainline'),
    t(
      '2026 年 11 月的 TB371FC-6.12 保存了 Arch Linux ARM / KDE 的参考路径。12 月 18 日的迁移评估逐项清点板级补丁和上游替代方案。主线把设备树、驱动、用户空间补丁和固件清单分开，Fedora 45 卡镜像则由索引仓构建。发布 v7.3.11-tb371fc.97 对应上游 v7.3.11 和截至 0097 的板级系列。',
      'The November TB371FC-6.12 line preserves the Arch Linux ARM and KDE baseline. The 18 December assessment mapped board patches to upstream replacements. Mainline separates device trees, drivers, userspace changes and firmware manifests. The index builds the Fedora 45 card. Release v7.3.11-tb371fc.97 pairs upstream v7.3.11 with the board series through 0097.',
    ),
    refs(
      ['6.12', 'TB371FC-6.12/blob/main/README.en.md'],
      ['0097', 'tb371fc-mainline/tree/v7.3.11-tb371fc.97/patches/tb371fc'],
    ) +
      ' · ' +
      main('migration-from-6.12', 'import-log'),
    '## ' + t('点亮面板，校准笔与键盘', 'Panel, pen and keyboard'),
    t(
      '2944 × 1840 的 NT36532 面板使用双 DSI 和 DSC。6.12 同一 SSPP 的 multirect 路径拒绝 UBWC，导致 GDM 黑屏。7.3 的虚拟平面让左右两半各用一个 SSPP。另一次只有背光的故障来自 DSI PHY 板级位与新内核重名，重新分配位并检查寄存器才恢复显示。',
      'The 2944 × 1840 NT36532 panel uses dual DSI and DSC. On 6.12 the single-SSPP multirect path rejected UBWC and left GDM black. Virtual planes on 7.3 give each half its own SSPP. A separate backlight-only regression came from a board flag colliding with a newer DSI PHY flag. Reassigning the bit and checking the registers restored the panel.',
    ),
    t(
      'NT36523 触控驱动在内核协调刷新率与笔报告，0079 接管坐标旋转，旧校准矩阵会二次旋转。CTN730 负责笔充电。键盘控制器报告连接，SLPI 的霍尔信号决定合盖，qcom-ssc-lid 输出 SW_LID。0092 添加可选方向和边缘过滤，0093–0094 增加 HID 息屏通知，唤醒仍待复测。',
      'The NT36523 driver coordinates pen reports with refresh changes. Patch 0079 rotates coordinates, so an old calibration matrix rotates them twice. CTN730 handles pen charging. Keyboard attachment comes from the controller, while SLPI hall readings drive qcom-ssc-lid and SW_LID. Patch 0092 adds optional orientation and edge controls. The HID screen-off notification in 0093–0094 still needs wake tests.',
    ),
    refs(['Pitfalls', 'tb371fc-index/blob/main/docs/pitfalls.md']) + ' · ' + main('debugging', 'sensors'),
    '## ' + t('供电、散热与 Type-C', 'Power, thermal control and Type-C'),
    t(
      'MM8013 提供电量数据。PM8150B 的 3 A 充电限值受温度、输入和系统负载约束。0087 在 DDR 温度达到 100 °C 时限制 GPU，回差 5 °C。0088–0090 的充电看门狗恢复可选，已在 QEMU 验证。0095–0097 把 SPMI BCL 电池限流监测接入热区，低电量策略另在用户空间。',
      'MM8013 reports battery state. Temperature, input and system load constrain the PM8150B 3 A limit. Patch 0087 throttles the GPU at a DDR temperature of 100 °C with 5 °C hysteresis. The optional charger watchdog recovery in 0088–0090 has QEMU coverage. Patches 0095–0097 expose SPMI BCL battery current limiting through thermal zones, with a separate userspace low-battery policy.',
    ),
    t(
      '0091 让 typec_set_mode() 把模式变化送到重定时器。Linux 在模型上检查 PS5169 的两种方向、xHCI SuperSpeed 配置和 DP 音频驱动。QEMU #272 的 AUX 参考路径只产生超时，不返回 EDID 或 DPCD。模型不模拟线缆、USB PD 协商或高速电气信号，实机 DP 显示仍待验证。',
      'Patch 0091 propagates typec_set_mode() changes to the retimer. Linux exercises both PS5169 orientations, xHCI SuperSpeed configuration and DP audio drivers on the model. The AUX reference path in QEMU #272 reports timeout only, with no EDID or DPCD. The model omits cables, PD negotiation and high-speed electrical signaling. Physical DP display remains unverified.',
    ),
    main('charging', 'charging-usb-stock-plan') +
      ' · ' +
      refs(
        ['QEMU #272', 'qemu-tb371fc/pull/272'],
        ['PS5169', 'qemu-tb371fc/blob/tb371fc/tb371fc/docs/ps5169-reference.md'],
      ),
    '## ' + t('桌面外设与隐私', 'Desktop peripherals and privacy'),
    t(
      'FastRPC 与 QRTR 连接 SLPI。hexagonrpcd-sdsp 提供本机校准文件和可写副本，libssc 与 iio-sensor-proxy 交付旋转和光感。tb-sensors 可逐项等待和测量。PM8150B 马达使用 FF_RUMBLE，应用通过 feedbackd 请求反馈。',
      'FastRPC and QRTR connect SLPI. hexagonrpcd-sdsp serves unit calibration and a writable copy. libssc and iio-sensor-proxy provide rotation and light readings. tb-sensors can wait for and measure individual signals. The PM8150B actuator exposes FF_RUMBLE to feedbackd.',
    ),
    t(
      'libfprint-tb371fc 通过设备自己的 Goodix 安全程序完成匹配，已验证 GNOME 锁屏解锁。相机方面，设备树把 S5K4H7 与 GT9772 镜头关联。libcamera-tb371fc 使用 SoftISP 对比度统计驱动镜头，测试工具无需保存图像。主机 IPA 测试通过，实机镜头扫描仍待完成。',
      'libfprint-tb371fc uses the tablet’s Goodix secure program for matching. GNOME lock-screen unlock was verified. The device tree pairs S5K4H7 with the GT9772 lens. libcamera-tb371fc drives focus from SoftISP contrast statistics. The test tool need not retain images. Host IPA tests passed and the tablet lens sweep remains pending.',
    ),
    main('sensors', 'haptics', 'fingerprint', 'camera-af'),
    '## ' + t('签名、双启动与 UEFI', 'Signatures, dual boot and UEFI'),
    t(
      'CONFIG_MODULE_SIG_FORCE=y 限制模块来源，tb-bootmenu 将同一构建的模块和固件交给卡上的系统。SELinux 先标记再转 Permissive，消除 AVC 后进入 Enforcing。它约束用户空间，独立于内核签名。',
      'CONFIG_MODULE_SIG_FORCE=y restricts module loading. tb-bootmenu lends matching modules and firmware to the card. Label files, start permissive, resolve AVCs and enable enforcement. SELinux policy and kernel signatures protect different boundaries.',
    ),
    t(
      '实验性 UEFI 用纯源码 SdhciMsmDxe 对接 EDK2 的 SdMmcPciHcDxe、SdDxe。QEMU 在 EL1 与 EL2 从 GPT FAT32 启动签名内核到 /init，并拒绝未签名、篡改和错误密钥。该路径不访问 UFS 或 RPMB，未在平板启动，日常安装仍走恢复分区。',
      'Experimental UEFI connects source-built SdhciMsmDxe to EDK2 SdMmcPciHcDxe and SdDxe. QEMU booted signed kernels from GPT FAT32 to /init at EL1 and EL2 and rejected unsigned, tampered and wrong-key images. This path avoids UFS and RPMB. It awaits tablet boot. The installation guide uses recovery.',
    ),
    main('selinux', 'uefi'),
    '## ' + t('NPU230 的六轮编译器演进', 'Six waves of NPU230 compiler work'),
    t(
      'npucc-sm8250 与 qcom_npu.ko 在 /dev/accel/accel0 提供 DRM accel 接口。黑盒扫描覆盖公开表的 418 个操作名称，识别七类新硬件指令。1,018 份样本编码匹配，安全检查仍拒绝其中 48 份上机。',
      'npucc-sm8250 and qcom_npu.ko expose DRM accel at /dev/accel/accel0. The black-box sweep covered 418 public operation names and identified seven new hardware instruction classes. Encodings matched 1,018 samples. Safety checks still reject 48 for execution.',
    ),
    t(
      `1. 以量化卷积、深度卷积和 MobileNet v1 建立从图到网络文件、参考输出和实机对比的路径。
2. 按通道量化、分组和空洞卷积扩展到更多移动网络。
3. 跨跳连切图、空间交错、缩放与反卷积让分割模型可运行。
4. 深度分块越过 1,024 通道限制，扩展池化和大分辨率网络。
5. 最多 64 段三次 LUT、乘减和 ReLU 支撑全 NPU 小型 Transformer，2,048 字节全部匹配。
6. 多输入元组、A16W8 和 KV 反馈加入哈希校验。修正深度卷积 DMA 行数不足，20 步循环案例可逐字节复核。`,
      `1. Quantized convolution, depthwise layers and MobileNet v1 established graph compilation, reference output and tablet comparison.
2. Per-channel quantization, grouped and dilated convolutions expanded mobile model support.
3. Partitioning across skips, spatial interleave, resizing and transposed convolution enabled segmentation.
4. Depth chunks crossed 1,024 channels and expanded pooling and wide models.
5. Up to 64 cubic LUT segments, multiplication, subtraction and ReLU enabled a tiny all-NPU Transformer block with all 2,048 bytes equal.
6. Hash-gated input tuples, A16W8 and KV feedback support 20-step comparisons. A depthwise DMA fix rejects plans that supply too few rows.`,
    ),
    t(
      'ggml-qcom-npu 使用 A8W8，按形状调度矩阵与逐元素运算。M=1 解码留给 CPU。独立的 Turnip Vulkan 补丁针对字节存储能力与第六代 GPU 归约，不能据此推断所有模型都在 NPU 或 GPU 上运行。',
      'ggml-qcom-npu schedules eligible matrices and elementwise operations in A8W8. M=1 decode stays on CPU. Separate Turnip Vulkan patches address byte storage support and generation-six GPU reductions. Check backend assignment for each model.',
    ),
    main('npu-isa-sweep', 'npu', 'ggml-backend') +
      ' · ' +
      refs(
        ['npuc', 'tb371fc-mainline/blob/main/npu/compiler/README.md'],
        ['Turnip', 'tb371fc-mainline/blob/main/upstream-patches/ggml/README.md'],
      ),
  ].join('\n\n')
}

export function macos(t) {
  return [
    '> ' +
      t(
        'r16 在 QEMU 显示了登录界面。平板只运行过入口探针及独立指令测试，尚未运行完整 macOS 桌面。此页不提供 macOS 安装镜像。',
        'r16 displayed a login screen in QEMU. The tablet has run an entry probe and separate instruction tests. A full macOS desktop has yet to run there. No macOS install image is provided.',
      ),
    '## ' + t('普通 arm64 启动', 'Booting on ordinary arm64'),
    t(
      'UniXNU 的 Route A 让 XNU 在 SM8250 的普通 arm64 指针环境启动。arm64e 软件依赖的 PAC 指令需要翻译，dyld 的受保护堆和栈也必须选用非 TPRO 路径。启动向量要省略 dyld_hw_tpro 和 dyld_hw_tpro_pagers 两个键，赋值 0 仍表示键存在。',
      'UniXNU Route A brings up XNU with ordinary arm64 pointers on SM8250. arm64e software needs PAC instruction translation. The dyld heap and stack need non-TPRO paths. The startup vector must omit both dyld_hw_tpro and dyld_hw_tpro_pagers. Setting either to zero still supplies a key.',
    ),
    refs(
      ['Route A', 'UniXNU-tb371fc/blob/main/docs/ROUTE_A_MACOS_KERNEL.md'],
      ['TPRO', 'UniXNU-tb371fc/blob/main/docs/ROUTE_A_TPRO.md'],
    ),
    '## ' + t('Stage 3–5B · 从挂载到多进程', 'Stages 3–5B · From mount to processes'),
    t(
      'Stage 3 在 QEMU 挂载 APFS 根，用自有 PID 1 验证 EL0 系统调用。12 月 8 日 Stage 4 让 Apple dyld 解析 59 个动态库并启动 launchd。12 月 9 日 Stage 5 无需 GDB，launchd 经 xpcproxy 拉起守护进程。5B 通过 GENI UART 观察 bash、df、ps 与 syslogd。',
      'Stage 3 mounted an APFS root in QEMU and tested EL0 calls with a project-owned PID 1. On 8 December Stage 4 resolved 59 dynamic libraries with Apple dyld and started launchd. On 9 December Stage 5 launched daemons via xpcproxy without GDB. Stage 5B observed bash, df, ps and syslogd over GENI UART.',
    ),
    xnu(
      'STAGE3_APFS_EL0',
      'STAGE4_APPLE_DYLD_LAUNCHD',
      'STAGE5_ZEROGDB_MULTIPROCESS',
      'STAGE5B_GENI_UART_BASH_SYSLOGD',
    ),
    '## ' + t('Stage 6A–6D · 存储与板级设备', 'Stages 6A–6D · Storage and board devices'),
    t(
      '6A 在 QEMU 从 UFS LUN0 挂载验证过的 APFS 根，移除 RAMDisk。6B 接入 GCC、TLMM 和九条 GENI I²C 总线。6C 记录 13 个从设备、19 个 Apple kext 根、IOSurface 和 IOHIDFamily，以及 2944 × 1840 的 PE_Video 帧缓冲。6D 增加 109 个框架和工具，能通过 ioreg 观察 IOKit。',
      '6A mounted a verified APFS root from emulated UFS LUN0 without a RAMDisk. 6B integrated GCC, TLMM and nine GENI I²C buses. 6C recorded 13 slaves, 19 Apple kext roots, IOSurface, IOHIDFamily and a 2944 × 1840 PE_Video framebuffer. 6D added 109 frameworks and tools, exposing IOKit through ioreg.',
    ),
    xnu(
      'STAGE6A_UFS_LUN0_VERIFIED_ROOT',
      'STAGE6B_LIVE_SM8250_BOARD_HW',
      'STAGE6C_FULL_9BUS_19KEXT_FRAMEBUFFER',
      'STAGE6D_COREFOUNDATION_IOKIT_IOREG',
    ),
    '## ' + t('Stage 6E–6F · 电源与图形', 'Stages 6E–6F · Power and graphics'),
    t(
      '6E 涉及 SPMI 按键、ADC5、SPI 触控和 SMMU。6F 先请求 RPMh CX 供电再访问 GPU 电源域，并接入显示桥。帧缓冲的像素不能独立证明 SMMU 时钟、DPU 和 DSC 的实机通路。后续 #191 的可选双 LM 翻页通过主机及模型检查，仍需平板验证。',
      '6E covered SPMI buttons, ADC5, SPI touch and SMMU. 6F requested RPMh CX power before accessing GPU domains and connected a display bridge. Framebuffer pixels alone cannot verify the physical SMMU clock, DPU and DSC chain. The optional dual-LM flip in #191 has host and model checks and awaits tablet testing.',
    ),
    t(
      'NativeMetal 直接驱动 A650 模型，验证拷贝、清屏、计算与三角形，离线编译 672 个系统着色器。QEMU #273 和 #274 将光栅化分成 16 行条带并使用每线程 DMA TLB。相同板级模型让 Linux 检查 MDSS、USB3 和 DP 控制路径，让 XNU 检查 GPU 与扫描输出，均未透传宿主图形 API。',
      'NativeMetal drives the A650 model directly. Tests cover copies, clears, compute and triangles, with 672 system shaders compiled offline. QEMU #273 and #274 introduced parallel 16-row raster bands and per-thread DMA TLBs. The shared board lets Linux test MDSS, USB3 and DP controls while XNU exercises GPU and scanout without host graphics API passthrough.',
    ),
    xnu('STAGE6E_SPMI_BUTTONS_ADC5_SPI_TOUCH_SMMU', 'STAGE6F_GPU_CX_DISPLAY_BRIDGE', 'METAL_BUNDLE') +
      ' · ' +
      refs(
        ['#191', 'UniXNU-tb371fc/pull/191'],
        ['#273', 'qemu-tb371fc/pull/273'],
        ['#274', 'qemu-tb371fc/pull/274'],
      ),
    '## ' + t('Sosetta · 从内嵌工具到 Rust 运行时', 'Sosetta · From embedded tools to Rust'),
    t(
      'UniXNU #189、#190 和 #192 移除重复实现与 Python 缓存脚本。独立的纯 Rust 工作区负责翻译、裁剪和封装缓存。v0.4.0 是拆分时期的锁定点。v0.5 系列加入 SM8250 加速，v0.6.0 提供纯整数陷阱的零浮点状态拷贝快路径和按页预热。当前 sources.lock.json 固定 v0.6.0 的 b0a5657。sosetta-opt 在有边界检查的代码区折叠冗余 PAUTH 指令。',
      'UniXNU #189, #190 and #192 removed duplicated implementations and Python cache scripts. A standalone Rust workspace translates, trims and seals caches. The split used v0.4.0. The v0.5 series added SM8250 acceleration. Version 0.6.0 adds page warmup and skips floating-point state copies for integer-only traps. The consumer lock selects b0a5657 for v0.6.0. sosetta-opt folds redundant PAUTH operations in guarded regions.',
    ),
    t(
      'Linux EL0 实机，K=4096、N=11008、M=1。sosetta-accel 在 CPU 4–7 使用 NEON FP16 和 SDOT，W4A8 耗时 0.918 ms（有效权重带宽 27.63 GB/s），W4A16 为 1.671 ms，稠密 FP16 为 3.652 ms。只用 CPU 7 时 W4A8 为 10.89 GB/s，W8A8 反快 3.6%。这是特定投影的 CPU 测量，无法代表内存上限或 macOS 整机性能。',
      'On the tablet in Linux EL0, K=4096, N=11008, M=1, sosetta-accel used NEON FP16 and SDOT. CPUs 4–7 took 0.918 ms with W4A8 (27.63 effective GB/s), 1.671 ms with W4A16 and 3.652 ms with dense FP16. On CPU 7 alone W4A8 reached 10.89 GB/s and W8A8 was 3.6% faster. This measures one CPU projection. It cannot establish peak memory bandwidth or macOS system performance.',
    ),
    refs(
      ['#189', 'UniXNU-tb371fc/pull/189'],
      ['#190', 'UniXNU-tb371fc/pull/190'],
      ['#192', 'UniXNU-tb371fc/pull/192'],
      ['sources.lock.json', 'UniXNU-tb371fc/blob/main/upstream/sources.lock.json'],
      ['Sosetta', 'sosetta/blob/main/README.md'],
      ['NEON #8', 'sosetta/pull/8'],
      ['W4A16 / W4A8', 'sosetta/blob/20494e55963174de75b008d1a65a0a576d37448e/docs/SM8250_W4A16.md'],
    ),
    '## ' + t('r16 登录界面与 r17 阻塞', 'r16 login and r17 blockers'),
    t(
      '12 月 26 日的交接记录显示，八个 vCPU 上 WindowServer、loginwindow、authd 与 SecurityAgent 在运行。1024 × 768 活动区域共 786,432 个非黑像素、1,555 种颜色，8 次换帧均显示。r17 仍需解决 opendirectoryd 认证空指针、控制台所有权交接、精简根缺少 Finder 和 Dock，以及内存压力。',
      'The 26 December handoff records WindowServer, loginwindow, authd and SecurityAgent running on eight vCPUs. The 1024 × 768 active area had 786,432 non-black pixels and 1,555 colors. All eight swaps displayed. r17 still faces a null pointer during opendirectoryd authentication, console ownership transfer, missing Finder and Dock bundles in the trimmed root, and memory pressure.',
    ),
    '## ' + t('存储路线与分发边界', 'Storage plans and distribution limits'),
    t(
      'UniXNU #193 将 rootdev=ufs0 接入正常启动。4 KiB 只读 GPT 切片按 GUID 和 LBA 边界限制请求，校验失败就拒绝读。保护 Android LUN0 的设计不授权改写分区。计划用单独的 256 GB SanDisk Extreme Pro 卡装 macOS 根，与 Fedora 卡关机换用。SDCC2 路线仍待实现和实机验证。',
      'UniXNU #193 bridges rootdev=ufs0 into normal boot. The read-only 4 KiB GPT slice constrains reads by GUID and LBA range and fails closed. This design protects Android on LUN0. Do not repartition it. The plan is to swap a dedicated 256 GB SanDisk Extreme Pro macOS root card with the Fedora card while powered off. The SDCC2 path awaits implementation and tablet validation.',
    ),
    t(
      '首次点亮计划从卡启动，不刷写 Android。仅发布代码、操作记录和校验结果。Apple 二进制、缓存、系统镜像、厂商固件和设备标识均不分发。',
      'First Light proposes booting from a card without flashing Android. Publish only source, procedures and verification results. Keep Apple binaries, caches, system images, vendor firmware and device identifiers private.',
    ),
    refs(
      ['r16 / r17', 'tb371fc-index/issues/1'],
      ['UFS #193', 'UniXNU-tb371fc/pull/193'],
      ['First Light', 'UniXNU-tb371fc/blob/main/docs/ROUTE_A_TB371FC_FIRST_LIGHT.md'],
    ),
  ].join('\n\n')
}
