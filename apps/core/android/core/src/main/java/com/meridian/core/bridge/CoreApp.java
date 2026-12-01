// SPDX-License-Identifier: Apache-2.0
package com.meridian.core.bridge;

import android.app.Application;

import app.meridian.core.bridge.CoreRuntime;

/** Application entry: loads persisted Core state and wires elevation. */
public final class CoreApp extends Application {
    @Override public void onCreate() {
        super.onCreate();
        CoreRuntime.init(this);
        com.meridian.core.mem.MemoryGovernor.init(this);   /* 3.0.16: memory pressure for Core's page and the family (tlm.mem) */
    }
}
