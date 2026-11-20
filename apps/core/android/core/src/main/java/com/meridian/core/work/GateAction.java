package com.meridian.core.work;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** 2.6.58: the owner's answer to "NullCloud is waiting for the model" (Allow now / Deny), from Core's own notification. */
public class GateAction extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent in) {
        String app = in.getStringExtra("app"), id = in.getStringExtra("id");
        if (app == null || id == null) return;
        WorkService.answer(app, id, "allow".equals(in.getStringExtra("answer")));
    }
}
