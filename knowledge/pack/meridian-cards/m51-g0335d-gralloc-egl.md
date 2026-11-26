# M51. G0335D: EGL fails to load gralloc or OpenGL ES implementation
- **Problem:** SurfaceFlinger cannot start because gralloc or EGL libs are missing or conflict.
- **Symptoms:** "couldn't find an OpenGL ES implementation"; "Failed to open the Gralloc device, error: -22"; "libgrallocutils.so not found".
- **Steps:**
  1. Prefer stock Adreno blobs (vendor/lib64/egl/libEGL_adreno.so, libGLESv1/2_adreno.so, vendor/lib64/hw/gralloc.msm8996.so) over source-built gralloc.
  2. Add libgrallocutils.so to proprietary-files.txt and PRODUCT_COPY_FILES.
  3. Add graphics HAL impls: mapper@2.0-impl, allocator@2.0-impl, composer@2.1-impl, memtrack@1.0-impl.
  4. Declare the mapper in vendor/manifest.xml with transport arch="32+64" passthrough.
- **Why it works:** The 7.1 Adreno blobs work on 8.1 for msm8996. Source-built gralloc often mismatches the kernel ion/kgsl. The manifest arch is required for passthrough.
- **Verify:** SurfaceFlinger logs "renderer: Adreno (TM) 530" and "OpenGL ES 3.2".
- **Sources:** G0335D device tree commits 524c2a8, c789df3, d323755, bb83f1a; vendor fork.
- **Fixed by:** Device tree bb83f1a
- **Used:** UNFILLED
