# How to roll back a driver
- **Kind:** method
- **Branch:** 5.5 Windows configuration and administration
- **Problem:** A device such as audio, Wi-Fi, or display stopped working properly right after a driver update in Windows 10 or 11.
- **Steps:**
  1. Right-click the Start button and select Device Manager (`devmgmt.msc`).
  2. Expand the category for the affected hardware (for example, Display adapters or Network adapters).
  3. Right-click the device and select Properties.
  4. Open the Driver tab and click Roll Back Driver.
  5. Select a reason when prompted, click Yes, and restart your PC when asked.
- **Why it works:** Windows keeps a backup copy of the immediately preceding driver package in the Driver Store and restores its registry bindings and files.
- **Stop when:** Device Manager shows the older driver version and the hardware works properly again.
- **Common mistakes:** Clicking Uninstall Device and checking "Delete the driver software" when you actually wanted to revert to the previous working version. (If Roll Back Driver is greyed out, no previous driver version is cached on the system.)
- **Sources:** Microsoft Learn, "Device Manager Driver Rollback", https://support.microsoft.com/en-us/windows/hardware/drivers/update-drivers-through-device-manager-in-windows, 2026.
- **As of:** 2026-11
- **Source check:** checked in a browser on 2026-11-15: the old link was dead or out of date and was replaced with the current page
- **Area:** windows
