# D11. Redmi dandelion: restore stock recovery with mtkclient on Ubuntu
- **Question:** How do I restore stock recovery on a Redmi dandelion with mtkclient on Ubuntu?
- **Also asked as:** Redmi dandelion recovery bootloop fix; mtkclient recovery.img Ubuntu; BROM NOT_SUPPORTED recovery black screen
- **Answer:** An incompatible TWRP leaves the Redmi dandelion at a black screen or recovery bootloop. On Ubuntu, install prerequisites and clone mtkclient, then use a venv to run `sudo ./bin/python3 mtk.py w recovery /path/to/recovery.img` with a matching stock recovery.img from the same device/build, holding volume buttons while connecting the powered-off phone; after the write completes, run `sudo ./bin/python3 mtk.py reset` to return the phone to normal boot with user data preserved.
- **Problem:** An incompatible TWRP leaves the Redmi at a black screen or recovery bootloop. BROM enumerates, but the Windows USB backend reports NOT_SUPPORTED or the recovery cannot boot.
- **Symptoms:** BROM enumerates, but the Windows USB backend reports NOT_SUPPORTED or the recovery cannot boot.
- **Steps:**
  1. Extract `recovery.img` from the same device/build stock fastboot ROM as the original firmware. Do not touch userdata or super.
  2. On Ubuntu, install mtkclient prerequisites and clone the project: `sudo apt update` `sudo apt install -y python3-pip git libusb-1.0-0` `git clone https://github.com/bkerler/mtkclient`
  3. If pip reports `externally-managed-environment`, use the asker's venv correction. From the cloned project directory, with venv support available: `python3 -m venv ./` `./bin/pip3 install -r requirements.txt` `sudo ./bin/python3 mtk.py w recovery /path/to/recovery.img`
  4. Replace the image path with your matching stock image. Do not install requirements into system Python to bypass the distro's protection.
  5. Start the command before connecting the powered-off phone. Hold the volume buttons while connecting; release once mtkclient connects. The report also used Power plus both volume keys to force the black-screen reset.
  6. After the write completes: `sudo ./bin/python3 mtk.py reset`
- **Verify:** The recovery write completes, reset returns the phone to normal boot, and user data is preserved.
- **Why it works:** The supported Linux USB path can complete the handshake and replace only the incompatible recovery.
- **How we know:** Confirmed-by-asker: the asker explicitly reported option 2 worked and supplied the venv/bin correction; the Windows UsbDk alternative was suggested, not the confirmed route.
- **Open:** The card says to use the asker's venv correction if pip reports `externally-managed-environment`, but does not spell out the exact venv command beyond `python3 -m venv ./`. The card mentions Power plus both volume keys to force the black-screen reset, but does not clearly separate that from the volume-buttons-while-connecting step.
- **Proof:** The asker explicitly reported option 2 worked and supplied the venv/bin correction. The Windows UsbDk alternative was suggested, not the confirmed route.
- **Sources:**
  - https://xdaforums.com/posts/90800167/
  - https://xdaforums.com/posts/90796556/
  - https://xdaforums.com/posts/90782445/
  - https://github.com/bkerler/mtkclient
  - https://github.com/daynix/UsbDk/releases
- **Fixed by:** termuxSolutions (XDA)
- **Used:**
  - https://xdaforums.com/posts/90800167/
  - https://xdaforums.com/posts/90796556/
  - https://xdaforums.com/posts/90782445/
- **Branch:** 5.6 Termux and Android Linux
