package com.meridian.nullcloud;

/** NcNet.publicHost (audit R1): NullCloud reads only the public web, not this phone or the local network, in any spelling
    of the address. Run: sh tests/ncnettest.sh */
public final class NcNetTest {
    static int fails = 0;

    static void check(String host, boolean want) {
        boolean got = NcNet.publicHost(host), ok = got == want;
        System.out.println((ok ? "ok   " : "FAIL ") + host + (want ? " is public" : " is refused"));
        if (!ok) fails++;
    }

    public static void main(String[] a) {
        for (String h : new String[] { "127.0.0.1", "127.8.9.10", "0.0.0.0", "[::1]", "[::]", "10.0.0.5", "172.16.4.1", "172.31.255.1",
                                       "192.168.1.1", "169.254.169.254", "[::ffff:7f00:1]", "[::ffff:192.168.1.1]", "2130706433", "0x7f000001",
                                       "[fd12:3456::1]", "[fc00::1]", "[fe80::1]", "224.0.0.1", "", null })
            check(h, false);
        for (String h : new String[] { "1.1.1.1", "8.8.8.8", "172.32.0.1", "[2606:4700:4700::1111]" }) check(h, true);
        System.out.println(fails == 0 ? "all ok" : fails + " FAILED");
        System.exit(fails == 0 ? 0 : 1);
    }
}
