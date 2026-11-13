# Connect your phones: one Meridian, many phones

*Hrvatski: [connect-phones.hr.md](connect-phones.hr.md)*

## Why connect phones

An old phone in a drawer still has a processor, memory and a battery. Meridian lets you give it a job. One phone runs Chat, where you talk. Another runs Parallel and its model for builds and longer work. A third keeps and reads your pages and files with NullCloud. Each phone does the part it is good at, and the phone in your hand stays light.

Any phones work: an S20, an S24 FE, a Xiaomi, or the phone you stopped using last year. The brand and model don't matter. The name you type is just a label for you. **You** decide which phone does what.

The same applies to a company with a shelf of phones. The list in Meridian is the cluster: the phones you add are the phones that take part.

## What you need

- **Meridian Chat** on the phone you will use as the **master**, with **Termux linked** (open Termux once from Chat).
- The **fabric daemon** (`meridian_fabric`, from the Meridian cluster pack) running in Termux on the master. It reads your phone list, checks every phone every 2 seconds and switches the cluster on or off.
- Every other phone on the **same network** as the master (Wi-Fi or hotspot), with its **IPv4 address** (for example `192.168.1.20`) and a **port** where its Meridian node service listens.
- Meridian Core is optional for the cluster itself. On each phone, though, Core is what gives the apps system access and shared data.

The Cluster sheet reads and writes files in the Termux of the phone you open it on. Use it on the master, or on a phone that shares the master's Termux home.

## Step by step

1. Open **Meridian Chat** on the master phone and tap **Cluster** in the header (the menu also has a **Cluster** entry).
2. Tap **Phones**, then **Add phone**.
3. Fill in:
   - **Name**: anything you like ("Kitchen phone", "S20", "Phone 2").
   - **IPv4 address**: the phone's address on your network. The fabric checks IPv4 addresses only, not names like `myphone.local`.
   - **Port**: the port that phone's node service listens on (the form starts with 9001; change it if your node uses another port).
   - **Role** (optional, free text): for example `chat`, `parallel`, `data` or `gaming`, or any word that means something to you.
   - **Suite apps on that phone**: tick the Meridian apps installed there (Core, Chat, Gaming, Parallel, NullCloud).
4. Tap **Save**. Repeat for every phone. Add the master too, with its own address.
5. **Pick the master.** The first phone you add starts as master. To change it, tap **Make master** on the phone that runs the fabric. Exactly one phone is the master.
6. Go **Back** and tap **Turn ON**.

Meridian saves the list in two files in the master's Termux:
- `~/.meridian/nodes.json`: the full list (names, roles, apps, which phone is master).
- `~/.meridian/nodes.txt`: one `id host port` line per phone. This is the file the fabric reads, and it re-reads it within 2 seconds.

Each phone gets a short internal id made from its name (`Kuhinja Š` becomes `kuhinja-s`, and a second phone with the same name gets `-2`). Renaming a phone later keeps its id, so the fabric's state stays matched.

If you already have a hand-written `nodes.txt` and no `nodes.json`, the sheet imports it. Lines that are not valid are left out, and the sheet tells you how many. It does not guess a master, so pick one before you turn the cluster on.

## How roles work

A role is your instruction, not a property of the phone. Under **Who takes what**, the sheet shows which phone would take each kind of job:

- A phone whose **role** matches the job comes first (`data` also means NullCloud).
- Then a phone that has the matching app ticked.
- A phone that is **down** is skipped.
- If no listed phone can take the job, the answer is **this phone** when the app is installed here, and **nobody** otherwise.

In Chat, type `family: cluster` to see the same plan as text.

**Honest status:** this routing is configured and shown, but Chat does **not yet send jobs** to other phones. The transport between phones is the next piece. Today the cluster gives you the list, the master, the on/off switch, a live view of which phones answer, and the routing plan.

## How Chat uses the apps on one phone

Chat checks which of the five Meridian apps are installed on this phone each time it needs to know. It doesn't assume all five are there. It tells its model the same list, so the model offers only apps you actually have.

| Type in Chat | What happens |
| --- | --- |
| `family: apps` or "which apps are installed?" | Shows which of the five apps are on this phone |
| `family: commands` | Shows every command Chat knows, and why any of them is not ready now |
| `family: cluster` | Lists your cluster phones, which are up, and who would take what |
| `core: status` | Shows whether Core is installed, sharing data, and whether its helper is running |
| `gaming: list` | Gaming's commands (Gaming publishes them through Core) |
| `gaming: <command> <option>` | Runs that Gaming command through Core and shows the result |
| `nullcloud: <action> <url>` | Leaves the task in NullCloud's inbox, or opens NullCloud. The result stays in NullCloud. |
| `parallel: …` | Not available yet: Parallel doesn't publish commands. Chat says so and runs nothing. You can still open Parallel from an Open button or the apps drawer. |

When the model suggests a command, it appears as a **Run** button under the answer. Nothing runs until you tap it and confirm. When the model points you to another app, you get an **Open** button only if that app is installed. Otherwise Chat says the app is not installed.

## If something is missing or off

| Situation | What you see | What to do |
| --- | --- | --- |
| The phone list is empty | "Nothing switched on: the phone list is empty." Nothing is written. | Add your phones under **Phones** |
| No master picked | "Nothing switched on: no master is picked." | Tap **Make master** on the phone that runs the fabric |
| A phone entry is wrong (address, port, duplicate) | The reason, next to that phone | Edit it. ON stays refused until the list is valid. |
| The fabric is not running | "Nothing switched on: the fabric is not answering." If an old state file is left behind, its age is shown. | Start `meridian_fabric` in Termux on the master, then turn ON again |
| A phone is off or out of range | The cluster shows "a phone is not answering" and names it. Its jobs go to the next suitable phone, or to this phone. | Bring it back. The fabric sees it on the next check. |
| Turn OFF while the fabric is not answering | "OFF is saved … it applies OFF when it starts." | Nothing more. OFF takes effect when the fabric starts. |
| Termux is not linked | "Termux is not linked." | Open Termux once from Chat |
| An app is not installed | Chat says so plainly and runs nothing | Install it, or carry on without it |
| Core missing, or its helper not running | Chat explains that Gaming commands need Core | Install or open Meridian Core and connect it |
| Core doesn't answer a command | After 60 seconds: "No answer from Meridian Core…" | Open Core and try again |

In all of these cases, Chat and the other apps on this phone keep working. The cluster switch doesn't touch your chats, models or settings.

## Safety, in plain words

- **You confirm changes.** Anything that changes the system (a Gaming command through Core, a Termux command) runs only after you send it yourself or tap **Run** and confirm.
- **Keys stay put.** API keys from **Online models** are saved in the master's Termux (`~/.meridian/keys.env`), and this sheet never sends them to other phones.
- **No surprises from the list.** ON is refused when the list is empty or invalid, when no master is picked, or when the fabric is not answering. A phone that drops out shows as down and doesn't stop the others.
- **Checking a phone is light.** The fabric only checks that each phone's port accepts a connection. "Up" means reachable, not "everything on that phone works".

## Many phones (10, 50 …)

The design is the same for 3 phones or 50: the phones you list are the cluster. The sheet holds up to 64 phones. The fabric checks the phones one after another, waiting up to 0.3 seconds for each phone that doesn't answer. With many phones down at once, a full round of checks takes longer (for example, about 15 seconds with 50 phones down). The on/off answer and the heartbeat are not slowed by this.

A network of 50 real phones **has not been tested**. Start with two or three, then add more.

## What has been checked, and what still needs real phones

Checked on a desktop computer (Chromium at phone size, with stand-ins for the phone bridges and a simulated fabric):
- `tests/familytest.js`: Chat with 1, 3 and 5 apps installed, Core missing, Core's helper down, a Core call that never answers, Parallel not commandable, Run buttons that wait for a yes, Open buttons only for installed apps.
- `tests/clustertest.js`: adding, editing and removing phones, picking the master, Croatian names, refused bad addresses and ports, refused ON for an empty list, a missing master, a fabric that is down or stale, or Termux not linked, a phone that is down, the routing plan, and Chat still answering throughout.
- The existing page tests still pass (datatest, shelltest, chatflow, chatactions, chatsheets, contracttest, prompttest, meshroles, learntest, learnapps, knowledgeapps, knowledgetest, agenttest, layerstest, settingstest, touchtest, layouttest).

Not checked yet, and needed on your phones:
- The real bridges: `appInstalled` on each phone, Termux file reads and writes through Chat, and the Cluster sheet on a real screen.
- The fabric daemon reading the new `nodes.txt` on the master, the ON/OFF round-trip, and DEGRADED when a real phone goes off.
- Two or more real phones on one network, then a larger set.
- The cluster pack's Kotlin and C++ were edited (comments, and no fixed hotspot address in `ClusterClient.findMaster`), but they were not compiled or run here.
