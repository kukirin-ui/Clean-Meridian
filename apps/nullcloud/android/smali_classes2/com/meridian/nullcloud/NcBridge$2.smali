.class Lcom/meridian/nullcloud/NcBridge$2;
.super Ljava/lang/Object;
.source "NcBridge.java"

# interfaces
.implements Ljava/lang/Runnable;


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Lcom/meridian/nullcloud/NcBridge;->fetch(Ljava/lang/String;Ljava/lang/String;)V
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x0
    name = null
.end annotation


# instance fields
.field final synthetic this$0:Lcom/meridian/nullcloud/NcBridge;

.field final synthetic val$id:Ljava/lang/String;

.field final synthetic val$url:Ljava/lang/String;


# direct methods
.method constructor <init>(Lcom/meridian/nullcloud/NcBridge;Ljava/lang/String;Ljava/lang/String;)V
    .locals 0
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "()V"
        }
    .end annotation

    .prologue
    .line 156
    iput-object p1, p0, Lcom/meridian/nullcloud/NcBridge$2;->this$0:Lcom/meridian/nullcloud/NcBridge;

    iput-object p2, p0, Lcom/meridian/nullcloud/NcBridge$2;->val$url:Ljava/lang/String;

    iput-object p3, p0, Lcom/meridian/nullcloud/NcBridge$2;->val$id:Ljava/lang/String;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public run()V
    .locals 6

    .prologue
    const/4 v5, 0x0

    .line 157
    new-instance v1, Lorg/json/JSONObject;

    invoke-direct {v1}, Lorg/json/JSONObject;-><init>()V

    .line 159
    :try_start_0
    iget-object v0, p0, Lcom/meridian/nullcloud/NcBridge$2;->val$url:Ljava/lang/String;

    iget-object v2, p0, Lcom/meridian/nullcloud/NcBridge$2;->this$0:Lcom/meridian/nullcloud/NcBridge;

    iget-object v2, v2, Lcom/meridian/nullcloud/NcBridge;->a:Lcom/meridian/nullcloud/MainActivity;

    invoke-virtual {v2}, Lcom/meridian/nullcloud/MainActivity;->getCacheDir()Ljava/io/File;

    move-result-object v2

    invoke-static {v0, v2}, Lcom/meridian/nullcloud/NcNet;->get(Ljava/lang/String;Ljava/io/File;)Lcom/meridian/nullcloud/NcNet$Page;

    move-result-object v0

    .line 160
    const-string v2, "status"

    iget v3, v0, Lcom/meridian/nullcloud/NcNet$Page;->status:I

    invoke-virtual {v1, v2, v3}, Lorg/json/JSONObject;->put(Ljava/lang/String;I)Lorg/json/JSONObject;

    .line 161
    const-string v2, "url"

    iget-object v3, v0, Lcom/meridian/nullcloud/NcNet$Page;->url:Ljava/lang/String;

    invoke-virtual {v1, v2, v3}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 162
    const-string v2, "type"

    iget-object v3, v0, Lcom/meridian/nullcloud/NcNet$Page;->type:Ljava/lang/String;

    invoke-virtual {v1, v2, v3}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 163
    iget-object v2, v0, Lcom/meridian/nullcloud/NcNet$Page;->pdfFile:Ljava/io/File;

    if-eqz v2, :cond_1

    .line 164
    iget-object v2, p0, Lcom/meridian/nullcloud/NcBridge$2;->this$0:Lcom/meridian/nullcloud/NcBridge;

    iget-object v2, v2, Lcom/meridian/nullcloud/NcBridge;->a:Lcom/meridian/nullcloud/MainActivity;

    const/4 v3, 0x0

    iget-object v4, v0, Lcom/meridian/nullcloud/NcNet$Page;->pdfFile:Ljava/io/File;

    invoke-static {v2, v3, v4}, Lcom/meridian/nullcloud/NcPdf;->extract(Landroid/content/Context;Landroid/net/Uri;Ljava/io/File;)Lcom/meridian/nullcloud/NcPdf$Result;

    move-result-object v2

    .line 165
    const-string v3, "kind"

    const-string v4, "pdf"

    invoke-virtual {v1, v3, v4}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 166
    const-string v3, "text"

    iget-object v4, v2, Lcom/meridian/nullcloud/NcPdf$Result;->text:Ljava/lang/String;

    invoke-virtual {v1, v3, v4}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 167
    const-string v3, "pages"

    iget v4, v2, Lcom/meridian/nullcloud/NcPdf$Result;->pages:I

    invoke-virtual {v1, v3, v4}, Lorg/json/JSONObject;->put(Ljava/lang/String;I)Lorg/json/JSONObject;

    .line 168
    iget-object v3, v2, Lcom/meridian/nullcloud/NcPdf$Result;->error:Ljava/lang/String;

    if-eqz v3, :cond_0

    const-string v3, "error"

    iget-object v2, v2, Lcom/meridian/nullcloud/NcPdf$Result;->error:Ljava/lang/String;

    invoke-virtual {v1, v3, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;
    :try_end_0
    .catch Ljava/lang/Throwable; {:try_start_0 .. :try_end_0} :catch_0

    .line 169
    :cond_0
    :try_start_1
    iget-object v0, v0, Lcom/meridian/nullcloud/NcNet$Page;->pdfFile:Ljava/io/File;

    invoke-virtual {v0}, Ljava/io/File;->delete()Z
    :try_end_1
    .catch Ljava/lang/Throwable; {:try_start_1 .. :try_end_1} :catch_2

    .line 177
    :goto_0
    iget-object v0, p0, Lcom/meridian/nullcloud/NcBridge$2;->this$0:Lcom/meridian/nullcloud/NcBridge;

    const-string v2, "ncFetched"

    const/4 v3, 0x2

    new-array v3, v3, [Ljava/lang/String;

    iget-object v4, p0, Lcom/meridian/nullcloud/NcBridge$2;->val$id:Ljava/lang/String;

    invoke-static {v4}, Lcom/meridian/nullcloud/NcBridge;->q(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v4

    aput-object v4, v3, v5

    const/4 v4, 0x1

    invoke-virtual {v1}, Lorg/json/JSONObject;->toString()Ljava/lang/String;

    move-result-object v1

    aput-object v1, v3, v4

    invoke-virtual {v0, v2, v3}, Lcom/meridian/nullcloud/NcBridge;->cb(Ljava/lang/String;[Ljava/lang/String;)V

    .line 178
    return-void

    .line 171
    :cond_1
    :try_start_2
    const-string v2, "kind"

    const-string v3, "html"

    invoke-virtual {v1, v2, v3}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 172
    const-string v2, "html"

    iget-object v0, v0, Lcom/meridian/nullcloud/NcNet$Page;->body:Ljava/lang/String;

    invoke-virtual {v1, v2, v0}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;
    :try_end_2
    .catch Ljava/lang/Throwable; {:try_start_2 .. :try_end_2} :catch_0

    goto :goto_0

    .line 174
    :catch_0
    move-exception v0

    .line 175
    :try_start_3
    const-string v2, "status"

    const/4 v3, 0x0

    invoke-virtual {v1, v2, v3}, Lorg/json/JSONObject;->put(Ljava/lang/String;I)Lorg/json/JSONObject;

    const-string v2, "error"

    invoke-virtual {v0}, Ljava/lang/Throwable;->getMessage()Ljava/lang/String;

    move-result-object v0

    invoke-static {v0}, Ljava/lang/String;->valueOf(Ljava/lang/Object;)Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v1, v2, v0}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;
    :try_end_3
    .catch Ljava/lang/Throwable; {:try_start_3 .. :try_end_3} :catch_1

    goto :goto_0

    :catch_1
    move-exception v0

    goto :goto_0

    .line 169
    :catch_2
    move-exception v0

    goto :goto_0
.end method
