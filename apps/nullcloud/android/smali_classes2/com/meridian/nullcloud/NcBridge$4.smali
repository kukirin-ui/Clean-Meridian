.class Lcom/meridian/nullcloud/NcBridge$4;
.super Ljava/lang/Object;
.source "NcBridge.java"

# interfaces
.implements Ljava/lang/Runnable;


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Lcom/meridian/nullcloud/NcBridge;->stop(Ljava/lang/String;)V
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x0
    name = null
.end annotation


# instance fields
.field final synthetic this$0:Lcom/meridian/nullcloud/NcBridge;

.field final synthetic val$c:Ljava/net/HttpURLConnection;


# direct methods
.method constructor <init>(Lcom/meridian/nullcloud/NcBridge;Ljava/net/HttpURLConnection;)V
    .locals 0
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "()V"
        }
    .end annotation

    .prologue
    .line 231
    iput-object p1, p0, Lcom/meridian/nullcloud/NcBridge$4;->this$0:Lcom/meridian/nullcloud/NcBridge;

    iput-object p2, p0, Lcom/meridian/nullcloud/NcBridge$4;->val$c:Ljava/net/HttpURLConnection;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public run()V
    .locals 1

    .prologue
    .line 231
    :try_start_0
    iget-object v0, p0, Lcom/meridian/nullcloud/NcBridge$4;->val$c:Ljava/net/HttpURLConnection;

    invoke-virtual {v0}, Ljava/net/HttpURLConnection;->disconnect()V
    :try_end_0
    .catch Ljava/lang/Throwable; {:try_start_0 .. :try_end_0} :catch_0

    :goto_0
    return-void

    :catch_0
    move-exception v0

    goto :goto_0
.end method
