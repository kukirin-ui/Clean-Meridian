.class Lcom/meridian/nullcloud/NcBridge$6;
.super Ljava/lang/Object;
.source "NcBridge.java"

# interfaces
.implements Ljava/lang/Runnable;


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Lcom/meridian/nullcloud/NcBridge;->pickPdf()V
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
    .line 252
    iput-object p1, p0, Lcom/meridian/nullcloud/NcBridge$6;->this$0:Lcom/meridian/nullcloud/NcBridge;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public run()V
    .locals 5

    .prologue
    .line 254
    :try_start_0
    new-instance v0, Landroid/content/Intent;

    const-string v1, "android.intent.action.OPEN_DOCUMENT"

    invoke-direct {v0, v1}, Landroid/content/Intent;-><init>(Ljava/lang/String;)V

    .line 255
    const-string v1, "android.intent.category.OPENABLE"

    invoke-virtual {v0, v1}, Landroid/content/Intent;->addCategory(Ljava/lang/String;)Landroid/content/Intent;

    .line 256
    const-string v1, "application/pdf"

    invoke-virtual {v0, v1}, Landroid/content/Intent;->setType(Ljava/lang/String;)Landroid/content/Intent;

    .line 257
    iget-object v1, p0, Lcom/meridian/nullcloud/NcBridge$6;->this$0:Lcom/meridian/nullcloud/NcBridge;

    iget-object v1, v1, Lcom/meridian/nullcloud/NcBridge;->a:Lcom/meridian/nullcloud/MainActivity;

    const/16 v2, 0x2c

    invoke-virtual {v1, v0, v2}, Lcom/meridian/nullcloud/MainActivity;->startActivityForResult(Landroid/content/Intent;I)V
    :try_end_0
    .catch Ljava/lang/Throwable; {:try_start_0 .. :try_end_0} :catch_0

    .line 261
    :goto_0
    return-void

    .line 258
    :catch_0
    move-exception v0

    .line 259
    iget-object v0, p0, Lcom/meridian/nullcloud/NcBridge$6;->this$0:Lcom/meridian/nullcloud/NcBridge;

    const-string v1, "ncPdfText"

    const/4 v2, 0x1

    new-array v2, v2, [Ljava/lang/String;

    const/4 v3, 0x0

    const-string v4, "{\"error\":\"No file picker on this phone.\"}"

    invoke-static {v4}, Lcom/meridian/nullcloud/NcBridge;->q(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v4

    aput-object v4, v2, v3

    invoke-virtual {v0, v1, v2}, Lcom/meridian/nullcloud/NcBridge;->cb(Ljava/lang/String;[Ljava/lang/String;)V

    goto :goto_0
.end method
