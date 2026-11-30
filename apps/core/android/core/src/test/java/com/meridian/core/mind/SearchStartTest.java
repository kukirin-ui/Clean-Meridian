package com.meridian.core.mind;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertNull;
import static org.junit.Assert.assertTrue;

import org.junit.Test;

/**
 * 3.0.1.4 search by meaning's Repair (Alen, S26: "this time Termux said: exit 0", and Repair showed nothing): what the starter
 * (knowledge/pack/scripts/search-up.sh) printed becomes PASS only on READY with exit 0, and every other end has its reason.
 */
public class SearchStartTest {

    @Test public void readyWithExitZeroIsTheOnlyPass() {
        assertNull(Maintenance.searchVerdict("STEP 1/4 checking\nOK embedding answers\nOK search answers\nREADY embed=8085 search=8086\n\nexit 0\n", 0, ""));
        assertTrue(Maintenance.searchVerdict("READY embed=8085 search=8086\n\nexit 1\n", 1, "") != null);
        assertTrue(Maintenance.searchVerdict("OK started (pid 1, try 1)\n\nexit 0\n", 0, "") != null);
    }

    @Test public void theOldEndingIsNoLongerShownAsTermuxsAnswer() {
        /* what the old repair script printed when the server never answered: an empty FAILED, then the job's exit 0 */
        String why = Maintenance.plainWhy("FAILED \n\nexit 0\n");
        assertFalse(why, why.equals("exit 0."));
        assertTrue(why, why.startsWith("Termux ended the job without a result (exit 0)"));
    }

    @Test public void eachEndHasItsReason() {
        assertTrue(Maintenance.searchVerdict("STEP 2/4 x\nKILLED the server disappeared while starting and its log has no error\n\nexit 1\n", 1, "")
            .contains("Disable child process restrictions"));
        String loading = Maintenance.searchVerdict("UNRESOLVED still loading after 150 s (pid 9); it may answer a little later\n\nexit 2\n", 2, "");
        assertTrue(loading, loading.startsWith(Maintenance.STILL_LOADING));
        assertTrue(Maintenance.searchVerdict("FAILED the server stopped while starting: error: failed to load model '/x.gguf'\n\nexit 1\n", 1, "")
            .contains("failed to load model"));
        assertTrue(Maintenance.searchVerdict("FAILED embedding model missing: /h/models/Q.gguf\n\nexit 1\n", 1, "").contains("0.6B model is not in ~/models"));
        assertTrue(Maintenance.searchVerdict("LOW_RAM available_kb=524288 required_kb=1048576\nFAILED too little free memory\n\nexit 1\n", 1, "").contains("512 MB"));
        assertTrue(Maintenance.searchVerdict("FAILED port 8085 is occupied by a program that is not Meridian's embedding server\n\nexit 1\n", 1, "").contains("another program"));
        assertTrue(Maintenance.searchVerdict("", -1, "Termux did not start the job. Open Termux once, then try again.").contains("Open Termux once"));
    }

    @Test public void thePageSeesTheStepWhileItRuns() {
        assertNull(Maintenance.stepOf(""));
        assertEquals("the embedding model on port 8085", Maintenance.stepOf("STEP 1/4 checking what search needs\nSTEP 2/4 the embedding model on port 8085\n"));
        assertEquals("started (pid 7, try 1) (loading the model)", Maintenance.stepOf("STEP 2/4 the embedding model on port 8085\nOK started (pid 7, try 1)\nWAIT 10\nWAIT 20\n"));
    }
}
