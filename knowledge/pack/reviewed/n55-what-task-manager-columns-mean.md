# What Task Manager columns mean
- **Question:** What do the CPU, Memory, Disk, Network, and GPU percentage columns in Windows Task Manager mean?
- **Also asked as:** what does the CPU, Memory, Disk, Network, GPU column in Task Manager mean; Task Manager columns meaning; what is the Disk percentage column in Windows Task Manager
- **Answer:** In Windows Task Manager's Processes tab, each resource column shows real-time hardware usage per app and across the whole system. CPU is the percentage of total processor time being used (100% means every core is fully loaded); Memory shows active physical RAM used in MB or GB (private working set); Disk shows the percentage of active read/write bandwidth capacity on your storage drive; Network shows current throughput in Mbps; and GPU shows graphics engine utilization.
- **Problem:** What the CPU, Memory, Disk, Network, and GPU percentage columns mean in Windows Task Manager.
- **Steps:**
  1. Open Windows Task Manager's Processes tab.
  2. Read the CPU column: it shows the percentage of total processor time being used; 100% means every core is fully loaded.
  3. Read the Memory column: it shows active physical RAM used in MB or GB (private working set); high usage is normal if Windows caches data, unless total usage stays above 90% and triggers heavy disk paging.
  4. Read the Disk column: it shows the percentage of active read/write bandwidth capacity on your storage drive; sustained 100% on a boot drive indicates a bottleneck or failing disk.
  5. Read the Network column: it shows current throughput in Mbps.
  6. Read the GPU column: it shows graphics engine utilization.
  7. Use the Example as a check: if Task Manager shows Disk at `100%` with only `2.5 MB/s` transfer speed on an older hard drive, small random reads are saturating the drive's IOPS limit.
  8. Check yourself: the Task Manager column that measures active storage read/write saturation is Disk.
- **Why it works:** The card states that each resource column in the Processes tab shows real-time hardware usage per app and across the whole system, and defines each column's meaning directly.
- **How we know:** Not recorded in the card.
- **Open:** The card's cited source (Microsoft Learn, 'Task Manager', https://learn.microsoft.com/en-us/sysinternals/resources/windows-internals) was checked on 2026-11-15 and opens a book page, not a description of the columns, so it does not actually support the column definitions.
- **Kind:** reference
- **Branch:** 5.5 Windows configuration and administration
- **Example:** If Task Manager shows Disk at `100%` with only `2.5 MB/s` transfer speed on an older hard drive, small random reads are saturating the drive's IOPS limit.
- **Common mistakes:** Assuming 75% RAM usage is bad when Windows intentionally uses free RAM to cache frequently opened programs.
- **Check yourself:** Which Task Manager column measures active storage read/write saturation? (Disk)
- **Sources:** Microsoft Learn, "Task Manager", https://learn.microsoft.com/en-us/sysinternals/resources/windows-internals, 2026.
- **As of:** 2026-11
- **Source check:** checked in a browser on 2026-11-15: the link opens a book page, not a description of the columns; needs a better source
