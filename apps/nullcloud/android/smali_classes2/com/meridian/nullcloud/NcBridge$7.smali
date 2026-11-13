.class Lcom/meridian/nullcloud/NcBridge$7;
.super Ljava/lang/Object;
.source "NcBridge.java"

# interfaces
.implements Ljava/lang/Runnable;


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Lcom/meridian/nullcloud/NcBridge;->pdfFromUri(Lcom/meridian/nullcloud/MainActivity;Landroid/net/Uri;)V
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x0
    name = null
.end annotation


# instance fields
.field final synthetic val$act:Lcom/meridian/nullcloud/MainActivity;

.field final synthetic val$b:Lcom/meridian/nullcloud/NcBridge;

.field final synthetic val$u:Landroid/net/Uri;


# direct methods
.method constructor <init>(Lcom/meridian/nullcloud/MainActivity;Landroid/net/Uri;Lcom/meridian/nullcloud/NcBridge;)V
    .locals 0
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "()V"
        }
    .end annotation

    .prologue
    .line 293
    iput-object p1, p0, Lcom/meridian/nullcloud/NcBridge$7;->val$act:Lcom/meridian/nullcloud/MainActivity;

    iput-object p2, p0, Lcom/meridian/nullcloud/NcBridge$7;->val$u:Landroid/net/Uri;

    iput-object p3, p0, Lcom/meridian/nullcloud/NcBridge$7;->val$b:Lcom/meridian/nullcloud/NcBridge;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public run()V
    .locals 6

    .prologue
    const/4 v5, 0x0

    .line 294
    new-instance v0, Lorg/json/JSONObject;

    invoke-direct {v0}, Lorg/json/JSONObject;-><init>()V

    .line 296
    :try_start_0
    iget-object v1, p0, Lcom/meridian/nullcloud/NcBridge$7;->val$act:Lcom/meridian/nullcloud/MainActivity;

    iget-object v2, p0, Lcom/meridian/nullcloud/NcBridge$7;->val$u:Landroid/net/Uri;

    invoke-static {v1, v2}, Lcom/meridian/nullcloud/NcPdf;->meta(Landroid/content/Context;Landroid/net/Uri;)[Ljava/lang/String;

    move-result-object v1

    .line 297
    iget-object v2, p0, Lcom/meridian/nullcloud/NcBridge$7;->val$act:Lcom/meridian/nullcloud/MainActivity;

    iget-object v3, p0, Lcom/meridian/nullcloud/NcBridge$7;->val$u:Landroid/net/Uri;

    const/4 v4, 0x0

    invoke-static {v2, v3, v4}, Lcom/meridian/nullcloud/NcPdf;->extract(Landroid/content/Context;Landroid/net/Uri;Ljava/io/File;)Lcom/meridian/nullcloud/NcPdf$Result;

    move-result-object v2

    .line 298
    const-string v3, "name"

    const/4 v4, 0x0

    aget-object v1, v1, v4

    invoke-virtual {v0, v3, v1}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 299
    const-string v1, "text"

    iget-object v3, v2, Lcom/meridian/nullcloud/NcPdf$Result;->text:Ljava/lang/String;

    invoke-virtual {v0, v1, v3}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 300
    const-string v1, "pages"

    iget v3, v2, Lcom/meridian/nullcloud/NcPdf$Result;->pages:I

    invoke-virtual {v0, v1, v3}, Lorg/json/JSONObject;->put(Ljava/lang/String;I)Lorg/json/JSONObject;

    .line 301
    iget-object v1, v2, Lcom/meridian/nullcloud/NcPdf$Result;->error:Ljava/lang/String;

    if-eqz v1, :cond_0

    const-string v1, "error"

    iget-object v2, v2, Lcom/meridian/nullcloud/NcPdf$Result;->error:Ljava/lang/String;

    invoke-virtual {v0, v1, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;
    :try_end_0
    .catch Ljava/lang/Throwable; {:try_start_0 .. :try_end_0} :catch_0

    .line 305
    :cond_0
    :goto_0
    iget-object v1, p0, Lcom/meridian/nullcloud/NcBridge$7;->val$b:Lcom/meridian/nullcloud/NcBridge;

    const-string v2, "ncPdfText"

    const/4 v3, 0x1

    new-array v3, v3, [Ljava/lang/String;

    invoke-virtual {v0}, Lorg/json/JSONObject;->toString()Ljava/lang/String;

    move-result-object v0

    invoke-static {v0}, Lcom/meridian/nullcloud/NcBridge;->q(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    aput-object v0, v3, v5

    invoke-virtual {v1, v2, v3}, Lcom/meridian/nullcloud/NcBridge;->cb(Ljava/lang/String;[Ljava/lang/String;)V

    .line 306
    return-void

    .line 302
    :catch_0
    move-exception v1

    .line 303
    :try_start_1
    const-string v1, "error"

    const-string v2, "Could not read that PDF."

    invoke-virtual {v0, v1, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;
    :try_end_1
    .catch Ljava/lang/Throwable; {:try_start_1 .. :try_end_1} :catch_1

    goto :goto_0

    :catch_1
    move-exception v1

    goto :goto_0
.end method
