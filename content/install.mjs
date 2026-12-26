const shell = (body) => ['~~~sh', body, '~~~'].join('\n')
const main = 'https://github.com/cyjin-yl/tb371fc-mainline/blob/v7.3.11-tb371fc.97/'
const index = 'https://github.com/cyjin-yl/tb371fc-index/blob/main/'
const ref = (name, path, base = main) => '[' + name + '](' + base + path + ')'

export function install(t) {
  return [
    '> ' +
      t(
        '只适用于 TB371FC。会清空整张 microSD 并替换 recovery_a。若无法读取整区、校验备份或用数据线重新进入 Fastboot，请在此停止。',
        'TB371FC only. Installation erases the entire microSD and replaces recovery_a. Stop if you cannot read the partition, verify a backup or reconnect in Fastboot over USB.',
      ),
    t(
      '这是按发布包与源码整理的操作清单。请逐段执行，每个错误都必须先解决。本文的 Fastboot 整区拼装方案未经实机演练。',
      'This procedure follows the release and source. Run one block at a time and resolve every error before proceeding. The full-partition Fastboot method below has not been rehearsed on hardware.',
    ),
    '## ' + t('准备与整区备份', 'Prepare and back up recovery'),
    t(
      '先备份个人数据。前提是已按设备官方流程解锁 bootloader（解锁可能清除数据），Android 已授权 USB 调试和 Magisk root。保持充足电量、稳定供电，准备可靠的 USB 数据线和可独立开机的 Linux 电脑。先实测电源键 + 音量上能进 Fastboot，并能从电脑识别后返回 Android。强制重启为电源键 + 音量下约 12 秒。',
      'Back up personal data first. Start with the bootloader unlocked using the device-specific procedure, which may wipe data. Authorize USB debugging and Magisk root on Android. Charge fully, keep power stable and use a known data cable with a separate Linux computer. Rehearse Power + Volume Up, confirm Fastboot detection and return to Android. Hold Power + Volume Down for about 12 seconds to force a reboot.',
    ),
    t(
      '只写 A 槽的恢复分区，让 Android 正常启动链保留。不要切槽、解锁 critical 或擦写 UFS 上的 boot、super、userdata、misc、modem 和引导固件。主机需 Bash、adb、fastboot、Git、gh、GNU 工具、Python 3、cpio、depmod、gzip、xz 和 zstd。以下从全新的私有目录开始，保留同一工作目录。',
      'Only replace recovery on slot A to keep the normal Android boot path. Never switch slots, unlock critical partitions or erase or write boot, super, userdata, misc, modem or boot firmware on UFS. Use Bash, adb, fastboot, Git, gh, GNU tools, Python 3, cpio, depmod, gzip, xz and zstd. Work in a fresh private directory and keep it throughout.',
    ),
    shell(`set -euo pipefail
umask 077
adb devices
test "$(adb exec-out getprop ro.boot.slot_suffix | tr -d '\\r\\n')" = _a
adb shell "su -c 'readlink -f /dev/block/by-name/recovery_a'"
adb shell "su -c 'blockdev --getsize64 /dev/block/by-name/recovery_a'"`),
    t(
      '只允许连接一台已授权设备。核对节点与大小 104857600 字节。若原恢复已被替换，这份备份仅代表当前状态。不要覆盖原厂副本。',
      'Connect one authorized tablet. Confirm the resolved device and exactly 104857600 bytes. A previously modified recovery gives you a snapshot of that state only. Preserve your original stock copy.',
    ),
    shell(`test ! -e recovery_a.original
adb exec-out "su -c 'cat /dev/block/by-name/recovery_a'" > recovery_a.original
test "$(stat -c %s recovery_a.original)" = 104857600
test "$(tail -c 64 recovery_a.original | head -c 4)" = AVBf
sha256sum recovery_a.original > original.sha256
adb shell "su -c 'sha256sum /dev/block/by-name/recovery_a'"
cat original.sha256`),
    t(
      '两次摘要逐字一致才继续。另存一份镜像和校验单到独立的安全介质，断开该介质。保留本机副本用于回退。',
      'Compare both digests character for character. Put a second verified copy of the image and checksum on independent secure storage, disconnect it and keep the host copy for rollback.',
    ),
    ref('Device testing', 'docs/device-testing.md', index) +
      ' · ' +
      ref('Toolchain', 'docs/toolchain.md', index),
    '## ' + t('1 · 制作 Fedora 45 卡', '1 · Write the Fedora 45 card'),
    t(
      '推荐高速卡（如 SanDisk Extreme）。先迁出 Android 采用式存储和应用。用 USB 读卡器，按型号、容量、可移除标记确认整盘，卸载其所有分区。需要 sgdisk、mkfs.exfat、partprobe、btrfs、zstd。',
      'Use a fast card such as SanDisk Extreme. Migrate adopted storage and apps first. Use a USB reader and identify the whole disk by model, capacity and removable flag. Unmount every partition. Install sgdisk, mkfs.exfat, partprobe, btrfs and zstd.',
    ),
    shell(`git clone --depth 1 https://github.com/cyjin-yl/tb371fc-index.git index
gh release download fedora-45-latest -R cyjin-yl/tb371fc-index -D card
(cd card && sha256sum -c SHA256SUMS)
cat card/fedora.conf
lsblk -o NAME,TYPE,SIZE,MODEL,RM,MOUNTPOINTS`),
    t(
      '校验单仅覆盖压缩镜像。另核对 fedora.conf 的 PARTLABEL=fedora-root、btrfs 和 subvol=root,compress=zstd:1。把下方 /dev/sdX 换成卡的整盘路径，再按提示手动输入路径。选错会毁掉电脑磁盘。',
      'The manifest covers only the compressed image. Check fedora.conf separately for PARTLABEL=fedora-root, btrfs and subvol=root,compress=zstd:1. Replace /dev/sdX with the whole card and retype its path at the prompt. A wrong choice destroys a host disk.',
    ),
    shell(`sudo bash index/rootfs/install-card.sh /dev/sdX card
sync
lsblk -o NAME,SIZE,PARTLABEL,FSTYPE,LABEL /dev/sdX`),
    t(
      '重新插卡，核实 GPT 第一分区 tb371fc-card 为 8 GiB exFAT（卷标 TB371FC），第二分区 fedora-root 占其余空间。以下只读验证适用于 sdX 命名。mmcblkN 的分区后缀是 p1、p2。脚本已扩容 btrfs，不能用压缩包的摘要比较整分区。',
      'Reinsert the card. Expect GPT with 8 GiB exFAT tb371fc-card (label TB371FC), then btrfs fedora-root using the remaining space. The read-only check assumes sdX naming. Use p1 and p2 on mmcblkN. The installer grows btrfs, so the compressed digest cannot verify the whole partition.',
    ),
    shell(`mkdir check-card
sudo mount -o ro /dev/sdX1 check-card
sudo cmp card/fedora.conf check-card/tb371fc-linux/entries/fedora.conf
sudo umount check-card
sudo mount -o ro,subvol=root /dev/sdX2 check-card
sudo ls -l check-card/sbin/init
sudo umount check-card`),
    ref('install-card.sh', 'rootfs/install-card.sh', index) +
      ' · ' +
      ref('Rootfs', 'docs/rootfs-guide.md', index) +
      ' · [Fedora 45](https://github.com/cyjin-yl/tb371fc-index/releases/tag/fedora-45-latest)',
    '## ' + t('2 · 核验九个资产', '2 · Verify all nine assets'),
    t(
      '发布标签 v7.3.11-tb371fc.97 指向 2dac663。用独立目录保存所有九项，避免和卡镜像的同名清单混淆。先核对清单自身的发布摘要，再验其余八项。',
      'Release v7.3.11-tb371fc.97 points to 2dac663. Keep all nine files together, separate from the card manifest. Check the published digest of the manifest first, then all eight entries.',
    ),
    shell(`tag=v7.3.11-tb371fc.97
git clone --depth 1 --branch "$tag" https://github.com/cyjin-yl/tb371fc-mainline.git linux
gh release download "$tag" -R cyjin-yl/tb371fc-mainline -D assets
(cd assets && echo 'e00ccbb80f23d311894782e46bd6fd8425a914bebe56032d2df0162a02460e23  SHA256SUMS' | sha256sum -c - && sha256sum -c SHA256SUMS)
mkdir out
tar --zstd -xf assets/linux-7.3.11-tb371fc-0097-aarch64.tar.zst -C out
cat out/include/config/kernel.release
grep -x CONFIG_MODULE_SIG_FORCE=y out/.config`),
    t(
      '目录应含以下文件。src.rpm 供审计或重建，平板安装 aarch64 包。',
      'Expect these files. Keep source RPMs for review or rebuilding. Install the aarch64 packages on the tablet.',
    ),
    `~~~text
linux-7.3.11-tb371fc-0097-aarch64.tar.zst
tb-bootmenu-aarch64
tb-sensors-aarch64
hexagonrpc-0.5.0-2.src.rpm
hexagonrpc-0.5.0-2.tb371fc1.aarch64.rpm
libfprint-1.94.100-1.fc45.src.rpm
libfprint-1.94.100-1.fc45.tb371fc1.aarch64.rpm
THIRD-PARTY-LICENSES.txt
SHA256SUMS
~~~`,
    '## ' + t('3 · 提取固件并组装镜像', '3 · Extract firmware and pack the image'),
    t(
      '仍在 Android。主机准备包含清单所需文件的 linux-firmware 树和静态 AArch64 BusyBox，后者放在当前目录并命名 busybox。脚本通过 root 读取本机厂商文件。若扬声器版本检测失败，查本机功放容器，不能猜 QS 或 YC。若没有生成地址文件，请在 Android 开启一次蓝牙后重试。',
      'Stay in Android. Prepare a linux-firmware tree with the required files and place a static AArch64 BusyBox named busybox in this directory. The scripts use root to read this tablet’s files. If amplifier detection fails, check its actual tuning container before selecting QS or YC. If the address file is missing, turn on Bluetooth in Android once and retry.',
    ),
    shell(`linux/tools/extract-firmware.sh /usr/lib/firmware fw
test -s fw.bd-address
linux/tools/extract-sensors.sh sensors
mkdir goodix
for f in goodixfp.mdt goodixfp.b0{0..7}; do
  adb exec-out "su -c 'cat /vendor/firmware_mnt/image/$f'" > "goodix/$f"
  test "$(stat -c %s "goodix/$f")" = "$(adb exec-out "su -c 'stat -c %s /vendor/firmware_mnt/image/$f'" | tr -d '\\r\\n')"
done
BUSYBOX="$PWD/busybox" BOOTMENU="$PWD/assets/tb-bootmenu-aarch64" FIRMWARE="$PWD/fw" linux/tools/mkramdisk.sh out ramdisk.cpio.gz
BDADDR="$PWD/fw.bd-address" linux/tools/mkimage.sh out ramdisk.cpio.gz tb371fc-recovery.img
sha256sum tb371fc-recovery.img > image.sha256`),
    t(
      'BDADDR 是地址文件路径。mkimage.sh 内部调用 dtb-set-bdaddr.py DTB ADDRESS_FILE OUT_DTB，更新唯一的六字节属性。XX:XX:XX:XX:XX:XX 仅表示格式。不要公开地址、固件、校准数据、镜像或原始日志。私下将 linux、assets、sensors 和 goodix 复制到 Fedora 用户目录的同一工作文件夹，保留相对位置并重新核验资产。',
      'BDADDR points to a file. mkimage.sh calls dtb-set-bdaddr.py DTB ADDRESS_FILE OUT_DTB to patch the single six-byte property. XX:XX:XX:XX:XX:XX illustrates the format only. Keep addresses, calibration, firmware, images and raw logs private. Transfer linux, assets, sensors and goodix privately to one working folder under your Fedora account, preserving relative paths. Recheck the assets there.',
    ),
    ['extract-firmware.sh', 'extract-sensors.sh', 'mkramdisk.sh', 'dtb-set-bdaddr.py', 'mkimage.sh']
      .map((f) => ref(f, 'tools/' + f))
      .join(' · '),
    '## ' + t('4 · 刷入与首次启动', '4 · Flash and boot'),
    t(
      'mkimage.sh 限制为 99 MiB。分区末尾两块 4 KiB 保存菜单设置和 AVB 页脚。为避免 Fastboot 清掉短镜像后的尾部，先在电脑上用备份副本组装整区文件。保留页脚不代表厂商签名仍有效。',
      'mkimage.sh caps the image at 99 MiB. The last two 4 KiB blocks contain settings and the AVB footer. To avoid relying on Fastboot preserving bytes after a short write, assemble a full partition file on the host from a copy of the backup. Keeping the footer does not restore vendor signature validity.',
    ),
    shell(`sha256sum -c original.sha256
sha256sum -c image.sha256
test "$(head -c 8 tb371fc-recovery.img)" = 'ANDROID!'
test "$(stat -c %s tb371fc-recovery.img)" -le 103809024
cp --reflink=never recovery_a.original recovery_a.full
dd if=tb371fc-recovery.img of=recovery_a.full conv=notrunc,fsync bs=1M
cmp -n "$(stat -c %s tb371fc-recovery.img)" tb371fc-recovery.img recovery_a.full
cmp <(tail -c 8192 recovery_a.original) <(tail -c 8192 recovery_a.full)
sha256sum recovery_a.full
adb reboot bootloader
fastboot devices
fastboot getvar current-slot
fastboot getvar partition-size:recovery_a`),
    '> ' +
      t(
        '确认是同一台设备、已解锁、槽位 a，大小 0x6400000。任何未知或不符都停止。禁止 erase。',
        'Confirm the same unlocked tablet, slot a and size 0x6400000. Stop on unknown or conflicting values. Never erase.',
      ),
    shell(`fastboot flash recovery_a recovery_a.full && fastboot reboot`),
    t(
      '等 Android 完成启动，先整区读回。cmp 必须无差异。若失败，保留原备份，停止尝试启动新镜像，按第 6 步恢复。插入已验证的卡，拒绝 Android 的格式化提示。',
      'Wait for Android to finish booting. Read back the whole partition. Require a clean cmp. On failure preserve the backup and restore in step 6 before attempting the new boot. Insert the verified card and decline any Android format prompt.',
    ),
    shell(`adb wait-for-device
test "$(adb exec-out getprop sys.boot_completed | tr -d '\\r\\n')" = 1
adb exec-out "su -c 'cat /dev/block/by-name/recovery_a'" > readback.img
cmp recovery_a.full readback.img
test "$(tail -c 64 readback.img | head -c 4)" = AVBf
adb reboot recovery`),
    t(
      'tb-bootmenu 选择 Fedora Linux 45，完成 GNOME 初始化。选择 Android 返回原系统。卡只提供用户空间，菜单从 RAM 只读提供同一构建的模块与固件。dnf 只更新用户空间。',
      'Choose Fedora Linux 45 in tb-bootmenu and complete GNOME Initial Setup. Choose Android to return. The card supplies userspace. The menu lends matching modules and firmware read-only from RAM. Use dnf for userspace updates.',
    ),
    '### ' + t('已有 Fedora 的升级分支', 'Upgrading from Fedora instead'),
    t(
      '仅在已启动的平板 Fedora 上运行。将短镜像和主机生成的 image.sha256 一起传入，退出包管理器，确认 /mnt/sd/tb371fc-linux/entries/fedora.conf 存在，另存好旧备份。脚本在镜像旁备份整区，校验写入与页脚，失败时尝试还原，成功后自动重启一次进入 Fedora。若还原失败不要重启。',
      'On a running Fedora tablet only, transfer the short image and host-generated image.sha256. Finish package transactions, check /mnt/sd/tb371fc-linux/entries/fedora.conf and save earlier backups separately. The script backs up beside the image, checks readback and footer, attempts restoration on mismatch and reboots into Fedora on success. Do not reboot after a failed restore.',
    ),
    shell(`sha256sum -c image.sha256
sudo linux/tools/flash-from-fedora.sh tb371fc-recovery.img "$(cut -d' ' -f1 image.sha256)"`),
    ref('flash-from-fedora.sh', 'tools/flash-from-fedora.sh') +
      ' · ' +
      ref('tb-bootmenu', 'tools/tb-bootmenu/README.md'),
    ...setup(t),
  ].join('\n\n')
}

function setup(t) {
  return [
    '## ' + t('5 · 首次配置与验收', '5 · Configure and verify Fedora'),
    t(
      '在平板 Fedora 上进入步骤 3 的工作文件夹。先确认内核版本为 7.3.11-tb371fc，污染位为 0，强制签名为 y。使用 Linux 实际的 tainted 文件。',
      'In Fedora on the tablet, open the working folder from step 3. Expect 7.3.11-tb371fc, a taint mask of 0 and forced signatures set to y. Linux exposes the mask as tainted.',
    ),
    shell(`uname -r
cat /proc/sys/kernel/tainted
zgrep '^CONFIG_MODULE_SIG_FORCE=y' /proc/config.gz
getenforce`),
    '### SELinux',
    t(
      '制卡脚本的 Fedora 根镜像默认禁用 SELinux。若已是 Enforcing，跳过切换。若为 Disabled，先打标签再装策略，并重启回 Fedora。若出现 Relabeling，等自动重启完成。',
      'The Fedora builder sets SELinux to disabled. Skip conversion on an enforcing root. If disabled, label files before installing policy, then reboot into Fedora. Allow any relabel and automatic restart to finish.',
    ),
    shell(`sudo linux/settings/selinux/install.sh label
sudo linux/settings/selinux/install.sh on`),
    t(
      '在 Permissive 下操作音频、相机、传感器和挂起。查清并解决 AVC，列表清空后再强制执行，确认 Enforcing。每装一组外设都复查。',
      'In permissive mode exercise audio, cameras, sensors and suspend. Resolve AVCs before enforcing. Require an empty list and then Enforcing. Repeat the check after each subsystem change.',
    ),
    shell(`sudo linux/settings/selinux/install.sh check
sudo linux/settings/selinux/install.sh enforce
getenforce`),
    ref('SELinux', 'docs/selinux.md'),
    '### ' + t('传感器、旋转与合盖', 'Sensors, rotation and lid'),
    t(
      '只在确认上述内核后解除服务屏蔽。安装器会切换目录，务必使用绝对路径。先确认五类传感器可用，再校验横屏 normal 和合盖 near，最后接入合盖开关。',
      'Unmask services only after confirming the kernel above. The installer changes directories, so use absolute paths. Require five sensors, normal landscape orientation and a near reading on close before enabling the lid switch.',
    ),
    shell(`sudo systemctl unmask hexagonrpcd-sdsp iio-sensor-proxy
sudo linux/settings/sensors/install.sh files "$PWD/sensors"
sudo linux/settings/sensors/install.sh packages
sudo linux/settings/sensors/install.sh hub "$PWD/assets/tb-sensors-aarch64" "$PWD/assets/hexagonrpc-0.5.0-2.tb371fc1.aarch64.rpm"
sudo tb-sensors wait 40 hall accel gyro mag ambient_light`),
    t(
      '分别执行 monitor-sensor 和 sudo tb-sensors lid --print，观察后用 Ctrl+C 结束。确认无误后运行 sudo linux/settings/sensors/install.sh cover，按它打印的用户服务命令操作。反复崩溃时停止 hexagonrpcd-sdsp，查看 journalctl -u hexagonrpcd-sdsp，避免反复重启 DSP。',
      'Run monitor-sensor and sudo tb-sensors lid --print separately. Use Ctrl+C after each observation. Then run sudo linux/settings/sensors/install.sh cover and follow its printed user service instructions. For repeated crashes stop hexagonrpcd-sdsp and inspect journalctl -u hexagonrpcd-sdsp. Avoid repeated DSP restarts.',
    ),
    ref('FastRPC / SLPI', 'docs/sensors.md'),
    '### ' + t('指纹、输入与振动', 'Fingerprint, input and vibration'),
    t(
      '使用本机 goodixfp.mdt 和 b00 到 b07。保留密码登录。只在确认 Linux 已录入目标手指后验证，Android 的注册数据不能作为 Linux 凭据。',
      'Use this unit’s goodixfp.mdt and b00 through b07. Keep a conventional login method. Verify only after enrolling a finger for Linux. Android enrollment is separate.',
    ),
    shell(`sudo install -d /usr/lib/firmware/lenovo/tb371fc
sudo install -m 0644 goodix/goodixfp.* /usr/lib/firmware/lenovo/tb371fc/
sudo dnf5 install ./assets/libfprint-1.94.100-1.fc45.tb371fc1.aarch64.rpm fprintd
sudo install -D -m 0644 linux/userspace/libfprint-tb371fc/fprintd-tb371fc.conf /usr/lib/systemd/system/fprintd.service.d/tb371fc.conf
sudo systemctl daemon-reload
fprintd-list "$USER"`),
    t(
      '通过 GNOME 用户设置录入，运行 fprintd-verify 验证匹配和拒绝，再按上游说明启用锁屏。接管已有模板的 tb371fc-fp-adopt 需另行构建。厂商匹配参数不随包发布。Fedora 覆盖自定义 RPM 后需重新检查版本。',
      'Enroll through GNOME Users and run fprintd-verify for a match and a rejection before following the lock-screen instructions. Adopting existing templates needs a separately built tb371fc-fp-adopt. Vendor matching parameters are private. Recheck the driver version after Fedora updates.',
    ),
    ref('libfprint', 'userspace/libfprint-tb371fc/README.md') +
      ' · ' +
      ref('Goodix', 'docs/fingerprint.md'),
    t(
      '在四角触摸、画连续笔迹、切换刷新率，确认无二次旋转。测试键盘输入、合盖息屏和开盖锁屏。先用下列短脉冲测试马达，应用触觉再安装 feedbackd 和设备规则。',
      'Tap all corners, draw continuous pen strokes and change refresh rates. Check for double rotation. Test typing, lid blanking and lock on reopen. Test the motor with a short pulse, then install feedbackd and the device rule for applications.',
    ),
    shell(`sudo python3 linux/tools/rumble.py 200
sudo dnf install feedbackd
sudo install -m 0644 linux/settings/haptics/udev/72-tb371fc-haptics.rules /etc/udev/rules.d/`),
    ref('FF_RUMBLE', 'docs/haptics.md'),
    '### NPU230 · npuc · ggml',
    t(
      '加载签名模块，检查设备读写权限。不要打开会污染内核的 debug_map_at。npuc 和 ggml 插件需另外构建。',
      'Load the signed modules and check device permissions. Leave debug_map_at off to avoid tainting the kernel. Build npuc and the ggml plugin separately.',
    ),
    shell(`sudo modprobe npucc-sm8250
sudo modprobe qcom_npu
ls -l /dev/accel/accel0`),
    t(
      '在构建机的 linux/npu/compiler 目录，用支持 2024 edition 的 Rust 生成实例。将静态 npuc 和完整的 cases/kv2_16 目录复制到平板。',
      'From linux/npu/compiler on the build host, use Rust with edition 2024 support to generate a fixture. Transfer the static npuc and the entire cases/kv2_16 directory to the tablet.',
    ),
    shell(`rustup target add aarch64-unknown-linux-musl
RUSTFLAGS="-C linker=rust-lld" cargo build --release --target aarch64-unknown-linux-musl
cargo run --release --example transformer_kv -- cases`),
    t(
      '平板上把 npuc 放入 PATH，在 kv2_16 内运行。先确认 compile 输出与此版本案例哈希相符。要求 20 步反馈逐字节匹配，内核无新 SMMU 错误或 AVC。',
      'Put npuc on the tablet PATH and enter kv2_16. Verify the compile hash against this exact fixture before checking. Require 20 feedback steps with byte equality and no new SMMU errors or AVCs.',
    ),
    shell(`npuc compile graph.txt plan
timeout 15 npuc check graph.txt 5c66708a0a7de948 --feedback in0,in1,in2,in3,in4`),
    t(
      '按下方 ggml 构建说明设置 GGML_SRC，在 linux/npu/ggml-backend 运行 ./build.sh aarch64。将测试程序、插件及匹配的共享库一起传入，在其目录执行。检查调度器分配和余弦误差。软件参考模式不能作为硬件结果。',
      'Follow the ggml instructions below to set GGML_SRC and run ./build.sh aarch64 in linux/npu/ggml-backend. Transfer the test, plugin and matching shared libraries together. Run from their directory and check scheduler placement and cosine error. Reference mode exercises software only.',
    ),
    shell(`unset GGML_QCOM_NPU_REFERENCE
timeout 30 ./ggml-npu-test ./libggml-qcom-npu.so verify`),
    ref('NPU230', 'docs/npu.md') +
      ' · ' +
      ref('npuc', 'npu/compiler/README.md') +
      ' · ' +
      ref('ggml', 'docs/ggml-backend.md'),
    '## ' + t('6 · 排障与安全回退', '6 · Diagnose and restore'),
    t(
      '- 只有 Android 选项时，检查 exFAT 上的 entries/fedora.conf 和 btrfs 子卷。切勿向整卡跑写入基准。',
      '- Only Android listed? Check entries/fedora.conf on exFAT and the btrfs subvolume. Never benchmark writes on the whole card.',
    ),
    t(
      '- 模块签名失败时，重新用同一包的 Image、DTB 和模块构建，检查 /usr/lib/modules 的只读挂载。不要禁用签名。',
      '- For signature errors rebuild with Image, DTB and modules from one archive. Check the read-only modules mount. Keep forced signatures enabled.',
    ),
    t(
      '- 标签或策略阻塞登录时，先等待重标记。临时在卡的 fedora.conf 添加单独一行 options enforcing=0，修复后移除，复查 Enforcing。',
      '- For policy failures wait for relabeling first. Temporarily add options enforcing=0 on its own line in the card’s fedora.conf. Remove it after repair and recheck Enforcing.',
    ),
    t(
      '- 选 Android 又回菜单时，misc 开头可能残留 boot-recovery。菜单只处理无参数的裸请求。下列命令只读，若有状态或参数请停止并查上游诊断，不要手动清零。',
      '- Returning to the menu after selecting Android can indicate boot-recovery in misc. The menu only clears a bare request. Inspect read-only below. Stop on status or arguments and consult upstream diagnostics. Never manually zero misc.',
    ),
    shell(`sudo head -c 32 /dev/disk/by-partlabel/misc | tr -d '\\0'`),
    t(
      '恢复原状时，在电脑原工作目录核验备份，进 Fastboot 后再次确认设备、A 槽与分区大小。仅在三者都正确时运行恢复命令。',
      'For rollback use the original host directory. Verify the backup and recheck device identity, slot A and partition size in Fastboot. Proceed only if all match.',
    ),
    shell(`sha256sum -c original.sha256
fastboot devices
fastboot getvar current-slot
fastboot getvar partition-size:recovery_a`),
    shell(
      `sha256sum -c original.sha256 && fastboot flash recovery_a recovery_a.original && fastboot reboot`,
    ),
    t(
      '回到 Android 后重新执行整区读回，改用 cmp recovery_a.original readback.img。若不一致，不要再试其他槽或分区。保留备份和脱敏后的错误信息。',
      'After Android boots repeat the full readback, using cmp recovery_a.original readback.img. If it differs, leave all other slots and partitions alone. Retain the backup and sanitized error information.',
    ),
    ref('Pitfalls', 'docs/pitfalls.md', index) + ' · ' + ref('Debugging', 'docs/debugging.md'),
  ]
}
