package com.meridian.core.mind;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertNull;
import static org.junit.Assert.assertTrue;

import org.junit.Test;

/** 3.0.00 Health: the error catalogue matches real error texts to their repair, and Core repairs by itself only when allowed. */
public class MaintRulesTest {

    private static String fix(String err) { MaintRules.Rule r = MaintRules.match(err); return r == null ? "UNKNOWN" : r.fix == null ? "OWNER:" + r.key : r.fix; }

    @Test public void errorsMeetTheirRepair() {
        assertEquals("storage", fix("cp: error writing 'model.gguf': No space left on device"));
        assertEquals("storage", fix("android.database.sqlite.SQLiteFullException: database or disk is full (code 13 SQLITE_FULL)"));
        assertEquals("deepcheck", fix("android.database.sqlite.SQLiteDatabaseCorruptException: database disk image is malformed"));
        assertEquals("search", fix("curl: (7) Failed to connect to 127.0.0.1 port 8085 after 0 ms: Connection refused"));
        assertEquals("termuxagain", fix("bash: python3: command not found"));
        assertEquals("termuxagain", fix("CANNOT LINK EXECUTABLE \"llama-server\": library \"libc++_shared.so\" not found"));
        assertEquals("termuxagain", fix("ModuleNotFoundError: No module named 'numpy'"));
        assertEquals("setup", fix("FAILED Qwen3-Embedding-0.6B-Q8_0.gguf: SHA-256 mismatch"));
        assertEquals("OWNER:termuxperm", fix("java.lang.SecurityException: Permission Denial: starting Intent { cmp=com.termux/.app.RunCommandService } requires com.termux.permission.RUN_COMMAND"));
        assertEquals("OWNER:chatmodel", fix("curl: (7) Failed to connect to 127.0.0.1 port 8080: Connection refused"));
        assertEquals("OWNER:offline", fix("curl: (6) Could not resolve host: github.com"));
        assertEquals("OWNER:memory", fix("java.lang.OutOfMemoryError: Failed to allocate a 268435472 byte allocation"));
        /* not known: never guessed */
        assertEquals("UNKNOWN", fix("TypeError: Cannot read properties of undefined (reading 'map')"));
        assertNull(MaintRules.match(""));
        assertNull(MaintRules.match(null));
    }

    @Test public void gistAndGrouping() {
        assertEquals("bash: python3: command not found", MaintRules.gist("STEP 2/6 tools\n\nbash: python3: command not found\n"));
        assertEquals("~/x.sh: line 3: boom", MaintRules.gist("/data/data/com.termux/files/home/x.sh: line 3: boom"));
        assertEquals(MaintRules.sameAs("job 1234 failed at 0x7f3a9c21"), MaintRules.sameAs("job 98 failed at 0x11aa22bb"));
    }

    @Test public void coreRepairsByItselfOnlyWhenAllowed() {
        assertTrue(Maintenance.autoAllowed(Maintenance.WRITE, false, true, 0));
        assertTrue(Maintenance.autoAllowed(Maintenance.WRITE, false, true, 2));
        assertFalse("3 tries a day, then it waits for you", Maintenance.autoAllowed(Maintenance.WRITE, false, true, 3));
        assertFalse("read only shows", Maintenance.autoAllowed(Maintenance.READ, false, true, 0));
        assertFalse("suspended autonomy stops it", Maintenance.autoAllowed(Maintenance.WRITE, true, true, 0));
        assertFalse("only safe repairs", Maintenance.autoAllowed(Maintenance.WRITE, false, false, 0));
        assertEquals("All good. Nothing needs you.", Maintenance.summary(0, 0));
        assertEquals("One thing needs you.", Maintenance.summary(1, 3));
        assertEquals("All works. 2 things are worth a look.", Maintenance.summary(0, 2));
    }
}
