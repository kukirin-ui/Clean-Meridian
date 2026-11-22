# A2. RK3528 Android TV box stuck in maskrom
- **Question:** How do I get a loader for an RK3528 Android TV box stuck in maskrom and make it boot?
- **Also asked as:** RK3528 Android TV box stuck in maskrom no loader; maskrom device only, how to get loader for RK3528; upgrade_tool DB RFI PL fails RK3528
- **Answer:** The box only appears as a maskrom device with no loader, so build the loader from rkbin with `tools/boot_merger RKBOOT/RK3528MINIALL.ini` to get `rk3528_loader_v1.13.107.bin`, then flash it with `upgrade_tool LD`, `upgrade_tool DB rk3528_loader_*.bin`, `upgrade_tool RFI` and `upgrade_tool PL`. Back up first with `upgrade_tool RL <BeginSec> <SectorLen> backup.img`, then `upgrade_tool UL <loader>`; if it still does not boot, flash the box's own uboot.img or update.img with `UF`. If DB or RFI fails, try the `_2L_PCB_` or `_4BIT_PCB_` DDR blob variants (there are no D4/LP4 variants; those files are eyescan builds).
- **Problem:** the box only shows up as a maskrom device, and there is no loader.
- **Symptoms:** the box only shows up as a maskrom device, and there is no loader.
- **Steps:**
  1. Get rkbin, then run `tools/boot_merger RKBOOT/RK3528MINIALL.ini`. That gives `rk3528_loader_v1.13.107.bin` (DDR 1056MHz v1.14 + usbplug v1.04 + SPL v1.07).
  2. `upgrade_tool LD`, then `upgrade_tool DB rk3528_loader_*.bin`, `upgrade_tool RFI` and `upgrade_tool PL`.
  3. Back up before any UL, UF or EF: `upgrade_tool RL <BeginSec> <SectorLen> backup.img`.
  4. Then `upgrade_tool UL <loader>`. If it still doesn't boot, flash the box's own uboot.img or update.img (`UF`).
  5. If DB or RFI fails, try the `_2L_PCB_` or `_4BIT_PCB_` DDR blob variants (there are no D4/LP4 variants; those files are eyescan builds).
- **Verify:** RFI and PL read the flash, and the box boots after UL/UF.
- **Why it works:** The loader is built from the RK3528MINIALL.ini boot merger and flashed via upgrade_tool LD/DB/RFI/PL so the box leaves maskrom; UL writes the loader, and UF writes the box's own uboot.img or update.img if the loader alone does not boot. The DDR blob variants exist because the generic DDR blob may not suit a given box's RAM, hence the fallback to _2L_PCB_ or _4BIT_PCB_ files.
- **How we know:** Source-verified review of https://github.com/rockchip-linux/rkbin/blob/master/RKBOOT/RK3528MINIALL.ini and https://github.com/rockchip-linux/rkbin/blob/master/doc/release/RK3528_EN.md; XDA import evidence (2026-11-05) records a negative outcome and correction to the existing source-verified recipe, with sources https://xdaforums.com/posts/90801321/ and https://xdaforums.com/t/need-loader-for-rk3528-android-tv-box-mortal-t1s-stuck-in-maskrom.4807112/.
- **Open:** The XDA evidence shows a negative outcome for the loader recipe: the asker reported DDR/USB errors with the proposed loaders and recovered using their own gdisk partition map, parameter.txt and per-partition rkdeveloptool wlx writes, so the loader recipe is not confirmed for this box. Whether the generic DDR blob works with a given box's RAM cannot be confirmed in advance; after a bad loader you may need the maskrom button or a board short.
- **Sources:** https://github.com/rockchip-linux/rkbin/blob/master/RKBOOT/RK3528MINIALL.ini , https://github.com/rockchip-linux/rkbin/blob/master/doc/release/RK3528_EN.md
- **Fixed by:** Architect (source-verified review)
- **Used:** https://xdaforums.com/t/need-loader-for-rk3528-android-tv-box-mortal-t1s-stuck-in-maskrom.4807112/
- **Branch:** 11.2 Transport, logistics, and maritime systems

## XDA import evidence (2026-11-05)
- **Proof:** negative outcome; correction to existing source-verified recipe. The asker reported DDR/USB errors with the proposed loaders. They recovered instead using their own gdisk partition map, parameter.txt and per-partition rkdeveloptool wlx writes. Exact sector arguments were not supplied, so no write command is invented and this case must not be counted as confirmation of the loader recipe.
- **Sources:** https://xdaforums.com/posts/90801321/
- **Used:** https://xdaforums.com/posts/90801321/
- **Fixed by:** termuxSolutions (XDA); existing source-review attribution above is retained.
