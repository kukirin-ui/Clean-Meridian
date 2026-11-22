# D11. Redmi dandelion: restore stock recovery with mtkclient on Ubuntu
- **Status: confirmed-by-asker**
- **Problem:** An incompatible TWRP leaves the Redmi at a black screen or recovery bootloop.
- **Symptoms:** BROM enumerates, but the Windows USB backend reports NOT_SUPPORTED or the recovery cannot boot.
- **Steps:**
  1. Extract `recovery.img` from the **same device/build** stock fastboot ROM as the original firmware. Do not touch userdata or super.
  2. On Ubuntu, install mtkclient prerequisites and clone the project:
     ```sh
     sudo apt update
     sudo apt install -y python3-pip git libusb-1.0-0
     git clone https://github.com/bkerler/mtkclient
     ```
  3. If pip reports `externally-managed-environment`, use the asker's venv correction. From the cloned project directory, with venv support available:
     ```sh
     python3 -m venv ./
     ./bin/pip3 install -r requirements.txt
     sudo ./bin/python3 mtk.py w recovery /path/to/recovery.img
     ```
     Replace the image path with your matching stock image. Do not install requirements into system Python to bypass the distro's protection.
  4. Start the command before connecting the powered-off phone. Hold the volume buttons while connecting; release once mtkclient connects. The report also used Power plus both volume keys to force the black-screen reset.
  5. After the write completes:
     ```sh
     sudo ./bin/python3 mtk.py reset
     ```
- **Why it works:** The supported Linux USB path can complete the handshake and replace only the incompatible recovery.
- **Verify:** The recovery write completes, reset returns the phone to normal boot, and user data is preserved.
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
