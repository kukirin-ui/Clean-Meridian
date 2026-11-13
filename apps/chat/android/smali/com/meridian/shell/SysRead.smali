.class public final Lcom/meridian/shell/SysRead;
.super Ljava/lang/Object;


# direct methods
.method public static batteryTemp(Landroid/content/Context;)I
    .locals 4

    :try_start_0
    new-instance v0, Landroid/content/IntentFilter;

    const-string v1, "android.intent.action.BATTERY_CHANGED"

    invoke-direct {v0, v1}, Landroid/content/IntentFilter;-><init>(Ljava/lang/String;)V

    const/4 v1, 0x0

    invoke-virtual {p0, v1, v0}, Landroid/content/Context;->registerReceiver(Landroid/content/BroadcastReceiver;Landroid/content/IntentFilter;)Landroid/content/Intent;

    move-result-object v0

    if-eqz v0, :cond_0

    const-string v1, "temperature"

    const/16 v2, -0x3e8

    invoke-virtual {v0, v1, v2}, Landroid/content/Intent;->getIntExtra(Ljava/lang/String;I)I

    move-result v3
    :try_end_0
    .catch Ljava/lang/Throwable; {:try_start_0 .. :try_end_0} :catch_0

    return v3

    :cond_0
    const/16 v0, -0x3e8

    return v0

    :catch_0
    const/16 v0, -0x3e8

    return v0
.end method

.method public static read(Ljava/lang/String;)Ljava/lang/String;
    .locals 1

    # 2.5.1 team: one copy of the rules, in source/shared-java Sys.read (realpath check, 8 KB).
    invoke-static {p0}, Lcom/meridian/port/Sys;->read(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    return-object v0
.end method
