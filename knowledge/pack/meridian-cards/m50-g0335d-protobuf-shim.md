# M50. G0335D: cnd/netmgrd crash on missing protobuf symbol
- **Problem:** cnd and netmgrd abort with "cannot locate symbol StringTypeHandlerBase3NewEv" from libcne.so on LOS 15.1.
- **Symptoms:** Boot hangs before or after animation; log shows CANNOT LINK on /system/bin/cnd and /system/bin/netmgrd.
- **Steps:**
  1. Add a stub library (libprotobuf_stub_cne.so) that exports the missing symbols as no-ops.
  2. Place the stub in vendor/lib64/ and list it in proprietary-files.txt and PRODUCT_PACKAGES.
  3. If LD_SHIM_LIBS in the service block does not apply, use a wrapper script that sets LD_PRELOAD=/vendor/lib64/libprotobuf_stub_cne.so before exec.
  4. Point the service definition at the wrapper.
- **Why it works:** The stock CNE libs were built against an older protobuf. The stub satisfies the linker; the wrapper guarantees the preload happens before the binary starts.
- **Verify:** cnd and netmgrd stay running; no CANNOT LINK in logcat.
- **Sources:** G0335D device tree commits ffeff91, 4710fec; LOS 15.1 CNE porting notes.
- **Fixed by:** Device tree ffeff91, vendor fork 4710fec
- **Used:** UNFILLED
