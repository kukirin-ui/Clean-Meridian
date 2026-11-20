package com.meridian.core.mind;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** 3.0.00: the owner's answer to the Caretaker's file notice (Allow, Always allow, Not now). Not exported: only Core's own notice. */
public class CareAction extends BroadcastReceiver {
    @Override public void onReceive(Context c, Intent i) {
        String what = i.getStringExtra("what");
        if ("once".equals(what) || "always".equals(what) || "no".equals(what)) Caretaker.answer(c.getApplicationContext(), what);
    }
}
