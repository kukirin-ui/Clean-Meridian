.class Lcom/meridian/nullcloud/NcBridge$1;
.super Landroid/content/BroadcastReceiver;
.source "NcBridge.java"


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Lcom/meridian/nullcloud/NcBridge;-><init>(Lcom/meridian/nullcloud/MainActivity;)V
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x0
    name = null
.end annotation


# instance fields
.field final synthetic this$0:Lcom/meridian/nullcloud/NcBridge;


# direct methods
.method constructor <init>(Lcom/meridian/nullcloud/NcBridge;)V
    .locals 0

    .prologue
    .line 49
    iput-object p1, p0, Lcom/meridian/nullcloud/NcBridge$1;->this$0:Lcom/meridian/nullcloud/NcBridge;

    invoke-direct {p0}, Landroid/content/BroadcastReceiver;-><init>()V

    return-void
.end method


# virtual methods
.method public onReceive(Landroid/content/Context;Landroid/content/Intent;)V
    .locals 6

    .prologue
    const/4 v0, -0x1

    .line 51
    const-string v1, "ncJob"

    invoke-virtual {p2, v1}, Landroid/content/Intent;->getStringExtra(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    .line 52
    const-string v2, "result"

    invoke-virtual {p2, v2}, Landroid/content/Intent;->getBundleExtra(Ljava/lang/String;)Landroid/os/Bundle;

    move-result-object v2

    .line 53
    new-instance v3, Lorg/json/JSONObject;

    invoke-direct {v3}, Lorg/json/JSONObject;-><init>()V

    .line 55
    :try_start_0
    const-string v4, "code"

    if-nez v2, :cond_0

    :goto_0
    invoke-virtual {v3, v4, v0}, Lorg/json/JSONObject;->put(Ljava/lang/String;I)Lorg/json/JSONObject;

    .line 56
    const-string v4, "out"

    if-nez v2, :cond_1

    const-string v0, ""

    :goto_1
    invoke-virtual {v3, v4, v0}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 57
    const-string v4, "err"

    if-nez v2, :cond_2

    const-string v0, ""

    :goto_2
    invoke-virtual {v3, v4, v0}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 58
    const-string v4, "errmsg"

    if-nez v2, :cond_3

    const-string v0, ""

    :goto_3
    invoke-virtual {v3, v4, v0}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;
    :try_end_0
    .catch Ljava/lang/Throwable; {:try_start_0 .. :try_end_0} :catch_0

    .line 60
    :goto_4
    iget-object v0, p0, Lcom/meridian/nullcloud/NcBridge$1;->this$0:Lcom/meridian/nullcloud/NcBridge;

    const-string v2, "ncJob"

    const/4 v4, 0x2

    new-array v4, v4, [Ljava/lang/String;

    const/4 v5, 0x0

    invoke-static {v1}, Lcom/meridian/nullcloud/NcBridge;->q(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    aput-object v1, v4, v5

    const/4 v1, 0x1

    invoke-virtual {v3}, Lorg/json/JSONObject;->toString()Ljava/lang/String;

    move-result-object v3

    invoke-static {v3}, Lcom/meridian/nullcloud/NcBridge;->q(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v3

    aput-object v3, v4, v1

    invoke-virtual {v0, v2, v4}, Lcom/meridian/nullcloud/NcBridge;->cb(Ljava/lang/String;[Ljava/lang/String;)V

    .line 61
    return-void

    .line 55
    :cond_0
    :try_start_1
    const-string v0, "exitCode"

    const/4 v5, -0x1

    invoke-virtual {v2, v0, v5}, Landroid/os/Bundle;->getInt(Ljava/lang/String;I)I

    move-result v0

    goto :goto_0

    .line 56
    :cond_1
    const-string v0, "stdout"

    const-string v5, ""

    invoke-virtual {v2, v0, v5}, Landroid/os/Bundle;->getString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    invoke-static {v0}, Lcom/meridian/nullcloud/NcBridge;->nz(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    goto :goto_1

    .line 57
    :cond_2
    const-string v0, "stderr"

    const-string v5, ""

    invoke-virtual {v2, v0, v5}, Landroid/os/Bundle;->getString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    invoke-static {v0}, Lcom/meridian/nullcloud/NcBridge;->nz(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    goto :goto_2

    .line 58
    :cond_3
    const-string v0, "errmsg"

    const-string v5, ""

    invoke-virtual {v2, v0, v5}, Landroid/os/Bundle;->getString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    invoke-static {v0}, Lcom/meridian/nullcloud/NcBridge;->nz(Ljava/lang/String;)Ljava/lang/String;
    :try_end_1
    .catch Ljava/lang/Throwable; {:try_start_1 .. :try_end_1} :catch_0

    move-result-object v0

    goto :goto_3

    .line 59
    :catch_0
    move-exception v0

    goto :goto_4
.end method
