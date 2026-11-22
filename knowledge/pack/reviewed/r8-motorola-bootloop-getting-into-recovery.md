# R8. Motorola bootloop: getting into recovery
- **Question:** How do I get a Motorola R8 out of a bootloop into recovery mode?
- **Also asked as:** Motorola R8 stuck in bootloop how to get into recovery; Motorola bootloop fastboot recovery volume down power; Motorola RAZR bootloop no command recovery
- **Answer:** The phone is stuck in a bootloop, so you must enter fastboot/recovery manually: with the phone off, hold Power + Vol Down until the fastboot menu shows, then choose Recovery mode with the volume keys and press Power. At the "No command" screen, hold Power and tap Vol Up, then choose "Reboot system now" or "Wipe cache" if listed. Use a factory reset only as a last resort because it erases all data.
- **Problem:** Motorola R8 bootloop; the phone cannot boot normally and must be gotten into recovery.
- **Symptoms:** The phone is in a bootloop and cannot boot normally; the fastboot/recovery menu must be reached manually.
- **Steps:**
  1. With the phone off, hold Power + Vol Down until the fastboot menu shows.
  2. Use the volume keys to choose Recovery mode, then press Power.
  3. At "No command", hold Power and tap Vol Up.
  4. Choose "Reboot system now", or "Wipe cache" if your phone lists it.
  5. Use a factory reset only as a last resort, because it erases all data.
- **Why it works:** Holding Power + Vol Down until the fastboot menu shows puts the phone into the fastboot menu; choosing Recovery mode and pressing Power enters recovery; at "No command", holding Power and tapping Vol Up boots recovery; choosing "Reboot system now" or "Wipe cache" resolves the bootloop without erasing data, and a factory reset is only a last resort because it erases all data.
- **How we know:** Not recorded in the card.
- **Sources:** Motorola key combos, reviewed by Architect.
- **Branch:** 5.6 Termux and Android Linux
