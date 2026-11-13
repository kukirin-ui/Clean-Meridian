.class public final Lcom/meridian/nullcloud/NcBridge;
.super Ljava/lang/Object;
.source "NcBridge.java"


# static fields
.field static final JOB_ACTION:Ljava/lang/String; = "com.meridian.nullcloud.JOB"

.field static final REQ_MODEL:I = 0x2b

.field static final REQ_PDF:I = 0x2c

.field static final REQ_TERMUX:I = 0x2d

.field static final RUN_COMMAND:Ljava/lang/String; = "com.termux.permission.RUN_COMMAND"

.field static inst:Lcom/meridian/nullcloud/NcBridge;


# instance fields
.field final a:Lcom/meridian/nullcloud/MainActivity;

.field jobSeq:I

.field final live:Ljava/util/Map;
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "Ljava/util/Map",
            "<",
            "Ljava/lang/String;",
            "Ljava/net/HttpURLConnection;",
            ">;"
        }
    .end annotation
.end field

.field pendingBg:Z

.field pendingJob:Ljava/lang/String;

.field pendingScript:Ljava/lang/String;


# direct methods
.method public constructor <init>(Lcom/meridian/nullcloud/MainActivity;)V
    .locals 4

    .prologue
    .line 45
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    .line 38
    new-instance v0, Ljava/util/HashMap;

    invoke-direct {v0}, Ljava/util/HashMap;-><init>()V

    iput-object v0, p0, Lcom/meridian/nullcloud/NcBridge;->live:Ljava/util/Map;

    .line 42
    const/16 v0, 0x64

    iput v0, p0, Lcom/meridian/nullcloud/NcBridge;->jobSeq:I

    .line 46
    iput-object p1, p0, Lcom/meridian/nullcloud/NcBridge;->a:Lcom/meridian/nullcloud/MainActivity;

    .line 47
    sput-object p0, Lcom/meridian/nullcloud/NcBridge;->inst:Lcom/meridian/nullcloud/NcBridge;

    .line 49
    :try_start_0
    new-instance v0, Lcom/meridian/nullcloud/NcBridge$1;

    invoke-direct {v0, p0}, Lcom/meridian/nullcloud/NcBridge$1;-><init>(Lcom/meridian/nullcloud/NcBridge;)V

    .line 63
    new-instance v1, Landroid/content/IntentFilter;

    const-string v2, "com.meridian.nullcloud.JOB"

    invoke-direct {v1, v2}, Landroid/content/IntentFilter;-><init>(Ljava/lang/String;)V

    .line 64
    sget v2, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v3, 0x21

    if-lt v2, v3, :cond_0

    const/4 v2, 0x4

    invoke-virtual {p1, v0, v1, v2}, Lcom/meridian/nullcloud/MainActivity;->registerReceiver(Landroid/content/BroadcastReceiver;Landroid/content/IntentFilter;I)Landroid/content/Intent;

    .line 66
    :goto_0
    return-void

    .line 64
    :cond_0
    invoke-virtual {p1, v0, v1}, Lcom/meridian/nullcloud/MainActivity;->registerReceiver(Landroid/content/BroadcastReceiver;Landroid/content/IntentFilter;)Landroid/content/Intent;
    :try_end_0
    .catch Ljava/lang/Throwable; {:try_start_0 .. :try_end_0} :catch_0

    goto :goto_0

    .line 65
    :catch_0
    move-exception v0

    goto :goto_0
.end method

.method static nz(Ljava/lang/String;)Ljava/lang/String;
    .locals 0

    .prologue
    .line 113
    if-nez p0, :cond_0

    const-string p0, ""

    :cond_0
    return-object p0
.end method

.method public static onPerm(Lcom/meridian/nullcloud/MainActivity;I[I)Z
    .locals 7

    .prologue
    const/4 v6, 0x0

    const/4 v1, 0x1

    const/4 v2, 0x0

    .line 446
    sget-object v4, Lcom/meridian/nullcloud/NcBridge;->inst:Lcom/meridian/nullcloud/NcBridge;

    .line 447
    if-eqz v4, :cond_0

    const/16 v0, 0x2d

    if-eq p1, v0, :cond_1

    :cond_0
    move v1, v2

    .line 454
    :goto_0
    return v1

    .line 448
    :cond_1
    if-eqz p2, :cond_3

    array-length v0, p2

    if-lez v0, :cond_3

    aget v0, p2, v2

    if-nez v0, :cond_3

    move v0, v1

    .line 449
    :goto_1
    iget-object v5, v4, Lcom/meridian/nullcloud/NcBridge;->pendingScript:Ljava/lang/String;

    iget-object v3, v4, Lcom/meridian/nullcloud/NcBridge;->pendingJob:Ljava/lang/String;

    .line 450
    iput-object v6, v4, Lcom/meridian/nullcloud/NcBridge;->pendingScript:Ljava/lang/String;

    .line 451
    iput-object v6, v4, Lcom/meridian/nullcloud/NcBridge;->pendingJob:Ljava/lang/String;

    .line 452
    if-eqz v0, :cond_2

    if-nez v5, :cond_4

    :cond_2
    const-string v0, "denied"

    .line 453
    :goto_2
    const-string v5, "ncTermuxResult"

    const/4 v6, 0x2

    new-array v6, v6, [Ljava/lang/String;

    invoke-static {v0}, Lcom/meridian/nullcloud/NcBridge;->q(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    aput-object v0, v6, v2

    if-nez v3, :cond_6

    const-string v0, ""

    :goto_3
    invoke-static {v0}, Lcom/meridian/nullcloud/NcBridge;->q(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    aput-object v0, v6, v1

    invoke-virtual {v4, v5, v6}, Lcom/meridian/nullcloud/NcBridge;->cb(Ljava/lang/String;[Ljava/lang/String;)V

    goto :goto_0

    :cond_3
    move v0, v2

    .line 448
    goto :goto_1

    .line 452
    :cond_4
    if-eqz v3, :cond_5

    invoke-virtual {v4, v3, v5}, Lcom/meridian/nullcloud/NcBridge;->sendJob(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    goto :goto_2

    :cond_5
    iget-boolean v0, v4, Lcom/meridian/nullcloud/NcBridge;->pendingBg:Z

    invoke-virtual {v4, v5, v0}, Lcom/meridian/nullcloud/NcBridge;->send(Ljava/lang/String;Z)Ljava/lang/String;

    move-result-object v0

    goto :goto_2

    :cond_6
    move-object v0, v3

    .line 453
    goto :goto_3
.end method

.method public static onResult(Lcom/meridian/nullcloud/MainActivity;IILandroid/content/Intent;)Z
    .locals 10

    .prologue
    const/16 v4, 0x2b

    const/4 v1, 0x0

    const/4 v0, 0x1

    .line 266
    sget-object v3, Lcom/meridian/nullcloud/NcBridge;->inst:Lcom/meridian/nullcloud/NcBridge;

    .line 267
    if-eqz v3, :cond_0

    if-eq p1, v4, :cond_1

    const/16 v2, 0x2c

    if-eq p1, v2, :cond_1

    :cond_0
    move v0, v1

    .line 286
    :goto_0
    return v0

    .line 268
    :cond_1
    const/4 v2, -0x1

    if-ne p2, v2, :cond_2

    if-eqz p3, :cond_2

    invoke-virtual {p3}, Landroid/content/Intent;->getData()Landroid/net/Uri;

    move-result-object v2

    .line 269
    :goto_1
    if-ne p1, v4, :cond_4

    .line 270
    new-instance v4, Lorg/json/JSONObject;

    invoke-direct {v4}, Lorg/json/JSONObject;-><init>()V

    .line 272
    if-nez v2, :cond_3

    :try_start_0
    const-string v2, "cancel"

    const/4 v5, 0x1

    invoke-virtual {v4, v2, v5}, Lorg/json/JSONObject;->put(Ljava/lang/String;Z)Lorg/json/JSONObject;
    :try_end_0
    .catch Ljava/lang/Throwable; {:try_start_0 .. :try_end_0} :catch_0

    .line 281
    :goto_2
    const-string v2, "ncModel"

    new-array v5, v0, [Ljava/lang/String;

    invoke-virtual {v4}, Lorg/json/JSONObject;->toString()Ljava/lang/String;

    move-result-object v4

    invoke-static {v4}, Lcom/meridian/nullcloud/NcBridge;->q(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v4

    aput-object v4, v5, v1

    invoke-virtual {v3, v2, v5}, Lcom/meridian/nullcloud/NcBridge;->cb(Ljava/lang/String;[Ljava/lang/String;)V

    goto :goto_0

    .line 268
    :cond_2
    const/4 v2, 0x0

    goto :goto_1

    .line 274
    :cond_3
    :try_start_1
    invoke-static {p0, v2}, Lcom/meridian/nullcloud/NcPdf;->meta(Landroid/content/Context;Landroid/net/Uri;)[Ljava/lang/String;

    move-result-object v5

    .line 275
    const-string v6, "name"

    const/4 v7, 0x0

    aget-object v7, v5, v7

    invoke-virtual {v4, v6, v7}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 276
    const-string v6, "size"

    const/4 v7, 0x1

    aget-object v7, v5, v7

    invoke-static {v7}, Ljava/lang/Long;->parseLong(Ljava/lang/String;)J

    move-result-wide v8

    invoke-virtual {v4, v6, v8, v9}, Lorg/json/JSONObject;->put(Ljava/lang/String;J)Lorg/json/JSONObject;

    .line 277
    const-string v6, "path"

    const/4 v7, 0x0

    aget-object v5, v5, v7

    invoke-static {v2, v5}, Lcom/meridian/nullcloud/NcBridge;->pathOf(Landroid/net/Uri;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v5

    invoke-virtual {v4, v6, v5}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 278
    const-string v5, "uri"

    invoke-virtual {v2}, Ljava/lang/Object;->toString()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v4, v5, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;
    :try_end_1
    .catch Ljava/lang/Throwable; {:try_start_1 .. :try_end_1} :catch_0

    goto :goto_2

    .line 280
    :catch_0
    move-exception v2

    goto :goto_2

    .line 283
    :cond_4
    if-nez v2, :cond_5

    const-string v2, "ncPdfText"

    new-array v4, v0, [Ljava/lang/String;

    const-string v5, "{\"cancel\":true}"

    invoke-static {v5}, Lcom/meridian/nullcloud/NcBridge;->q(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v5

    aput-object v5, v4, v1

    invoke-virtual {v3, v2, v4}, Lcom/meridian/nullcloud/NcBridge;->cb(Ljava/lang/String;[Ljava/lang/String;)V

    goto :goto_0

    .line 284
    :cond_5
    invoke-static {p0, v2}, Lcom/meridian/nullcloud/NcBridge;->pdfFromUri(Lcom/meridian/nullcloud/MainActivity;Landroid/net/Uri;)V

    goto :goto_0
.end method

.method static pathOf(Landroid/net/Uri;Ljava/lang/String;)Ljava/lang/String;
    .locals 5

    .prologue
    .line 312
    :try_start_0
    invoke-virtual {p0}, Landroid/net/Uri;->getAuthority()Ljava/lang/String;

    move-result-object v0

    .line 313
    invoke-static {p0}, Landroid/provider/DocumentsContract;->getDocumentId(Landroid/net/Uri;)Ljava/lang/String;

    move-result-object v1

    .line 314
    if-eqz v1, :cond_2

    .line 315
    const-string v2, "raw:"

    invoke-virtual {v1, v2}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v2

    if-eqz v2, :cond_0

    const/4 v0, 0x4

    invoke-virtual {v1, v0}, Ljava/lang/String;->substring(I)Ljava/lang/String;

    move-result-object v0

    .line 325
    :goto_0
    return-object v0

    .line 316
    :cond_0
    const-string v2, "com.android.externalstorage.documents"

    invoke-virtual {v2, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v2

    if-eqz v2, :cond_2

    .line 317
    const/16 v0, 0x3a

    invoke-virtual {v1, v0}, Ljava/lang/String;->indexOf(I)I

    move-result v0

    .line 318
    const/4 v2, 0x0

    invoke-virtual {v1, v2, v0}, Ljava/lang/String;->substring(II)Ljava/lang/String;

    move-result-object v2

    add-int/lit8 v0, v0, 0x1

    invoke-virtual {v1, v0}, Ljava/lang/String;->substring(I)Ljava/lang/String;

    move-result-object v1

    .line 319
    new-instance v3, Ljava/lang/StringBuilder;

    invoke-direct {v3}, Ljava/lang/StringBuilder;-><init>()V

    const-string v0, "primary"

    invoke-virtual {v0, v2}, Ljava/lang/String;->equalsIgnoreCase(Ljava/lang/String;)Z

    move-result v0

    if-eqz v0, :cond_1

    const-string v0, "/storage/emulated/0/"

    :goto_1
    invoke-virtual {v3, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    goto :goto_0

    :cond_1
    new-instance v0, Ljava/lang/StringBuilder;

    invoke-direct {v0}, Ljava/lang/StringBuilder;-><init>()V

    const-string v4, "/storage/"

    invoke-virtual {v0, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    const-string v2, "/"

    invoke-virtual {v0, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    goto :goto_1

    .line 322
    :cond_2
    const-string v1, "com.android.providers.downloads.documents"

    invoke-virtual {v1, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-eqz v0, :cond_3

    if-eqz p1, :cond_3

    invoke-virtual {p1}, Ljava/lang/String;->length()I

    move-result v0

    if-lez v0, :cond_3

    .line 323
    new-instance v0, Ljava/lang/StringBuilder;

    invoke-direct {v0}, Ljava/lang/StringBuilder;-><init>()V

    const-string v1, "/storage/emulated/0/Download/"

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;
    :try_end_0
    .catch Ljava/lang/Throwable; {:try_start_0 .. :try_end_0} :catch_0

    move-result-object v0

    goto :goto_0

    .line 324
    :catch_0
    move-exception v0

    .line 325
    :cond_3
    const-string v0, ""

    goto :goto_0
.end method

.method public static pdfFromUri(Lcom/meridian/nullcloud/MainActivity;Landroid/net/Uri;)V
    .locals 2

    .prologue
    .line 291
    sget-object v0, Lcom/meridian/nullcloud/NcBridge;->inst:Lcom/meridian/nullcloud/NcBridge;

    .line 292
    if-nez v0, :cond_0

    .line 307
    :goto_0
    return-void

    .line 293
    :cond_0
    new-instance v1, Lcom/meridian/nullcloud/NcBridge$7;

    invoke-direct {v1, p0, p1, v0}, Lcom/meridian/nullcloud/NcBridge$7;-><init>(Lcom/meridian/nullcloud/MainActivity;Landroid/net/Uri;Lcom/meridian/nullcloud/NcBridge;)V

    invoke-virtual {v0, v1}, Lcom/meridian/nullcloud/NcBridge;->bg(Ljava/lang/Runnable;)V

    goto :goto_0
.end method

.method static q(Ljava/lang/String;)Ljava/lang/String;
    .locals 1

    .prologue
    .line 68
    if-nez p0, :cond_0

    const-string p0, ""

    :cond_0
    invoke-static {p0}, Lorg/json/JSONObject;->quote(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    return-object v0
.end method


# virtual methods
.method bg(Ljava/lang/Runnable;)V
    .locals 1

    .prologue
    .line 75
    :try_start_0
    iget-object v0, p0, Lcom/meridian/nullcloud/NcBridge;->a:Lcom/meridian/nullcloud/MainActivity;

    iget-object v0, v0, Lcom/meridian/nullcloud/MainActivity;->c:Ljava/util/concurrent/ExecutorService;

    invoke-interface {v0, p1}, Ljava/util/concurrent/ExecutorService;->execute(Ljava/lang/Runnable;)V
    :try_end_0
    .catch Ljava/lang/Throwable; {:try_start_0 .. :try_end_0} :catch_0

    .line 76
    :goto_0
    return-void

    .line 75
    :catch_0
    move-exception v0

    new-instance v0, Ljava/lang/Thread;

    invoke-direct {v0, p1}, Ljava/lang/Thread;-><init>(Ljava/lang/Runnable;)V

    invoke-virtual {v0}, Ljava/lang/Thread;->start()V

    goto :goto_0
.end method

.method public brain()Ljava/lang/String;
    .locals 1
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 483
    iget-object v0, p0, Lcom/meridian/nullcloud/NcBridge;->a:Lcom/meridian/nullcloud/MainActivity;

    invoke-static {v0}, Lcom/meridian/nullcloud/NcFamily;->brain(Landroid/content/Context;)Ljava/lang/String;

    move-result-object v0

    return-object v0
.end method

.method varargs cb(Ljava/lang/String;[Ljava/lang/String;)V
    .locals 1

    .prologue
    .line 71
    :try_start_0
    iget-object v0, p0, Lcom/meridian/nullcloud/NcBridge;->a:Lcom/meridian/nullcloud/MainActivity;

    invoke-virtual {v0, p1, p2}, Lcom/meridian/nullcloud/MainActivity;->d(Ljava/lang/String;[Ljava/lang/String;)V
    :try_end_0
    .catch Ljava/lang/Throwable; {:try_start_0 .. :try_end_0} :catch_0

    .line 72
    :goto_0
    return-void

    .line 71
    :catch_0
    move-exception v0

    goto :goto_0
.end method

.method public clip()Ljava/lang/String;
    .locals 2
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 118
    :try_start_0
    iget-object v0, p0, Lcom/meridian/nullcloud/NcBridge;->a:Lcom/meridian/nullcloud/MainActivity;

    const-string v1, "clipboard"

    invoke-virtual {v0, v1}, Lcom/meridian/nullcloud/MainActivity;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Landroid/content/ClipboardManager;

    .line 119
    if-eqz v0, :cond_0

    invoke-virtual {v0}, Landroid/content/ClipboardManager;->hasPrimaryClip()Z

    move-result v1

    if-nez v1, :cond_1

    :cond_0
    const-string v0, ""

    .line 126
    :goto_0
    return-object v0

    .line 120
    :cond_1
    invoke-virtual {v0}, Landroid/content/ClipboardManager;->getPrimaryClip()Landroid/content/ClipData;

    move-result-object v1

    .line 121
    if-eqz v1, :cond_2

    invoke-virtual {v1}, Landroid/content/ClipData;->getItemCount()I

    move-result v0

    if-nez v0, :cond_3

    :cond_2
    const-string v0, ""

    goto :goto_0

    .line 122
    :cond_3
    const/4 v0, 0x0

    invoke-virtual {v1, v0}, Landroid/content/ClipData;->getItemAt(I)Landroid/content/ClipData$Item;

    move-result-object v0

    invoke-virtual {v0}, Landroid/content/ClipData$Item;->getText()Ljava/lang/CharSequence;

    move-result-object v0

    .line 123
    if-nez v0, :cond_4

    const/4 v0, 0x0

    invoke-virtual {v1, v0}, Landroid/content/ClipData;->getItemAt(I)Landroid/content/ClipData$Item;

    move-result-object v0

    iget-object v1, p0, Lcom/meridian/nullcloud/NcBridge;->a:Lcom/meridian/nullcloud/MainActivity;

    invoke-virtual {v0, v1}, Landroid/content/ClipData$Item;->coerceToText(Landroid/content/Context;)Ljava/lang/CharSequence;

    move-result-object v0

    .line 124
    :cond_4
    if-nez v0, :cond_5

    const-string v0, ""

    goto :goto_0

    :cond_5
    invoke-interface {v0}, Ljava/lang/CharSequence;->toString()Ljava/lang/String;
    :try_end_0
    .catch Ljava/lang/Throwable; {:try_start_0 .. :try_end_0} :catch_0

    move-result-object v0

    goto :goto_0

    .line 125
    :catch_0
    move-exception v0

    .line 126
    const-string v0, ""

    goto :goto_0
.end method

.method public device()Ljava/lang/String;
    .locals 7
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    const-wide/16 v2, 0x0

    .line 82
    new-instance v4, Lorg/json/JSONObject;

    invoke-direct {v4}, Lorg/json/JSONObject;-><init>()V

    .line 84
    :try_start_0
    const-string v0, "manufacturer"

    sget-object v1, Landroid/os/Build;->MANUFACTURER:Ljava/lang/String;

    invoke-static {v1}, Lcom/meridian/nullcloud/NcBridge;->nz(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    invoke-virtual {v4, v0, v1}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 85
    const-string v0, "brand"

    sget-object v1, Landroid/os/Build;->BRAND:Ljava/lang/String;

    invoke-static {v1}, Lcom/meridian/nullcloud/NcBridge;->nz(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    invoke-virtual {v4, v0, v1}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 86
    const-string v0, "model"

    sget-object v1, Landroid/os/Build;->MODEL:Ljava/lang/String;

    invoke-static {v1}, Lcom/meridian/nullcloud/NcBridge;->nz(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    invoke-virtual {v4, v0, v1}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 87
    const-string v0, "device"

    sget-object v1, Landroid/os/Build;->DEVICE:Ljava/lang/String;

    invoke-static {v1}, Lcom/meridian/nullcloud/NcBridge;->nz(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    invoke-virtual {v4, v0, v1}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 88
    const-string v0, "hardware"

    sget-object v1, Landroid/os/Build;->HARDWARE:Ljava/lang/String;

    invoke-static {v1}, Lcom/meridian/nullcloud/NcBridge;->nz(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    invoke-virtual {v4, v0, v1}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 89
    const-string v0, "board"

    sget-object v1, Landroid/os/Build;->BOARD:Ljava/lang/String;

    invoke-static {v1}, Lcom/meridian/nullcloud/NcBridge;->nz(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    invoke-virtual {v4, v0, v1}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 90
    const-string v0, "sdk"

    sget v1, Landroid/os/Build$VERSION;->SDK_INT:I

    invoke-virtual {v4, v0, v1}, Lorg/json/JSONObject;->put(Ljava/lang/String;I)Lorg/json/JSONObject;

    .line 91
    const-string v0, "release"

    sget-object v1, Landroid/os/Build$VERSION;->RELEASE:Ljava/lang/String;

    invoke-static {v1}, Lcom/meridian/nullcloud/NcBridge;->nz(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    invoke-virtual {v4, v0, v1}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 92
    const-string v0, ""

    const-string v1, ""

    .line 93
    sget v5, Landroid/os/Build$VERSION;->SDK_INT:I
    :try_end_0
    .catch Ljava/lang/Throwable; {:try_start_0 .. :try_end_0} :catch_0

    const/16 v6, 0x1f

    if-lt v5, v6, :cond_0

    .line 94
    :try_start_1
    sget-object v5, Landroid/os/Build;->SOC_MODEL:Ljava/lang/String;

    invoke-static {v5}, Lcom/meridian/nullcloud/NcBridge;->nz(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    sget-object v5, Landroid/os/Build;->SOC_MANUFACTURER:Ljava/lang/String;

    invoke-static {v5}, Lcom/meridian/nullcloud/NcBridge;->nz(Ljava/lang/String;)Ljava/lang/String;
    :try_end_1
    .catch Ljava/lang/Throwable; {:try_start_1 .. :try_end_1} :catch_3

    move-result-object v1

    .line 96
    :cond_0
    :goto_0
    :try_start_2
    const-string v5, "soc"

    invoke-virtual {v4, v5, v0}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 97
    const-string v0, "socMaker"

    invoke-virtual {v4, v0, v1}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;
    :try_end_2
    .catch Ljava/lang/Throwable; {:try_start_2 .. :try_end_2} :catch_0

    .line 100
    :try_start_3
    iget-object v0, p0, Lcom/meridian/nullcloud/NcBridge;->a:Lcom/meridian/nullcloud/MainActivity;

    const-string v1, "activity"

    invoke-virtual {v0, v1}, Lcom/meridian/nullcloud/MainActivity;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Landroid/app/ActivityManager;

    .line 101
    new-instance v5, Landroid/app/ActivityManager$MemoryInfo;

    invoke-direct {v5}, Landroid/app/ActivityManager$MemoryInfo;-><init>()V

    .line 102
    invoke-virtual {v0, v5}, Landroid/app/ActivityManager;->getMemoryInfo(Landroid/app/ActivityManager$MemoryInfo;)V

    .line 103
    iget-wide v0, v5, Landroid/app/ActivityManager$MemoryInfo;->totalMem:J
    :try_end_3
    .catch Ljava/lang/Throwable; {:try_start_3 .. :try_end_3} :catch_1

    .line 104
    :try_start_4
    iget-wide v2, v5, Landroid/app/ActivityManager$MemoryInfo;->availMem:J
    :try_end_4
    .catch Ljava/lang/Throwable; {:try_start_4 .. :try_end_4} :catch_2

    .line 106
    :goto_1
    :try_start_5
    const-string v5, "ramBytes"

    invoke-virtual {v4, v5, v0, v1}, Lorg/json/JSONObject;->put(Ljava/lang/String;J)Lorg/json/JSONObject;

    .line 107
    const-string v0, "ramFree"

    invoke-virtual {v4, v0, v2, v3}, Lorg/json/JSONObject;->put(Ljava/lang/String;J)Lorg/json/JSONObject;

    .line 108
    const-string v0, "cores"

    invoke-static {}, Ljava/lang/Runtime;->getRuntime()Ljava/lang/Runtime;

    move-result-object v1

    invoke-virtual {v1}, Ljava/lang/Runtime;->availableProcessors()I

    move-result v1

    invoke-virtual {v4, v0, v1}, Lorg/json/JSONObject;->put(Ljava/lang/String;I)Lorg/json/JSONObject;
    :try_end_5
    .catch Ljava/lang/Throwable; {:try_start_5 .. :try_end_5} :catch_0

    .line 110
    :goto_2
    invoke-virtual {v4}, Lorg/json/JSONObject;->toString()Ljava/lang/String;

    move-result-object v0

    return-object v0

    .line 109
    :catch_0
    move-exception v0

    goto :goto_2

    .line 105
    :catch_1
    move-exception v0

    move-wide v0, v2

    goto :goto_1

    :catch_2
    move-exception v5

    goto :goto_1

    .line 94
    :catch_3
    move-exception v5

    goto :goto_0
.end method

.method public dlCancel(Ljava/lang/String;)V
    .locals 6
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 374
    :try_start_0
    iget-object v0, p0, Lcom/meridian/nullcloud/NcBridge;->a:Lcom/meridian/nullcloud/MainActivity;

    const-string v1, "download"

    invoke-virtual {v0, v1}, Lcom/meridian/nullcloud/MainActivity;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Landroid/app/DownloadManager;

    .line 375
    const/4 v1, 0x1

    new-array v1, v1, [J

    const/4 v2, 0x0

    invoke-static {p1}, Ljava/lang/Long;->parseLong(Ljava/lang/String;)J

    move-result-wide v4

    aput-wide v4, v1, v2

    invoke-virtual {v0, v1}, Landroid/app/DownloadManager;->remove([J)I
    :try_end_0
    .catch Ljava/lang/Throwable; {:try_start_0 .. :try_end_0} :catch_0

    .line 377
    :goto_0
    return-void

    .line 376
    :catch_0
    move-exception v0

    goto :goto_0
.end method

.method public dlStatus(Ljava/lang/String;)Ljava/lang/String;
    .locals 8
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 352
    new-instance v2, Lorg/json/JSONObject;

    invoke-direct {v2}, Lorg/json/JSONObject;-><init>()V

    .line 353
    const/4 v1, 0x0

    .line 355
    :try_start_0
    iget-object v0, p0, Lcom/meridian/nullcloud/NcBridge;->a:Lcom/meridian/nullcloud/MainActivity;

    const-string v3, "download"

    invoke-virtual {v0, v3}, Lcom/meridian/nullcloud/MainActivity;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Landroid/app/DownloadManager;

    .line 356
    new-instance v3, Landroid/app/DownloadManager$Query;

    invoke-direct {v3}, Landroid/app/DownloadManager$Query;-><init>()V

    const/4 v4, 0x1

    new-array v4, v4, [J

    const/4 v5, 0x0

    invoke-static {p1}, Ljava/lang/Long;->parseLong(Ljava/lang/String;)J

    move-result-wide v6

    aput-wide v6, v4, v5

    invoke-virtual {v3, v4}, Landroid/app/DownloadManager$Query;->setFilterById([J)Landroid/app/DownloadManager$Query;

    move-result-object v3

    invoke-virtual {v0, v3}, Landroid/app/DownloadManager;->query(Landroid/app/DownloadManager$Query;)Landroid/database/Cursor;
    :try_end_0
    .catch Ljava/lang/Throwable; {:try_start_0 .. :try_end_0} :catch_5
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    move-result-object v0

    .line 357
    if-eqz v0, :cond_1

    :try_start_1
    invoke-interface {v0}, Landroid/database/Cursor;->moveToFirst()Z

    move-result v1

    if-eqz v1, :cond_1

    .line 358
    const-string v1, "status"

    const-string v3, "status"

    invoke-interface {v0, v3}, Landroid/database/Cursor;->getColumnIndex(Ljava/lang/String;)I

    move-result v3

    invoke-interface {v0, v3}, Landroid/database/Cursor;->getInt(I)I

    move-result v3

    invoke-virtual {v2, v1, v3}, Lorg/json/JSONObject;->put(Ljava/lang/String;I)Lorg/json/JSONObject;

    .line 359
    const-string v1, "done"

    const-string v3, "bytes_so_far"

    invoke-interface {v0, v3}, Landroid/database/Cursor;->getColumnIndex(Ljava/lang/String;)I

    move-result v3

    invoke-interface {v0, v3}, Landroid/database/Cursor;->getLong(I)J

    move-result-wide v4

    invoke-virtual {v2, v1, v4, v5}, Lorg/json/JSONObject;->put(Ljava/lang/String;J)Lorg/json/JSONObject;

    .line 360
    const-string v1, "total"

    const-string v3, "total_size"

    invoke-interface {v0, v3}, Landroid/database/Cursor;->getColumnIndex(Ljava/lang/String;)I

    move-result v3

    invoke-interface {v0, v3}, Landroid/database/Cursor;->getLong(I)J

    move-result-wide v4

    invoke-virtual {v2, v1, v4, v5}, Lorg/json/JSONObject;->put(Ljava/lang/String;J)Lorg/json/JSONObject;

    .line 361
    const-string v1, "reason"

    const-string v3, "reason"

    invoke-interface {v0, v3}, Landroid/database/Cursor;->getColumnIndex(Ljava/lang/String;)I

    move-result v3

    invoke-interface {v0, v3}, Landroid/database/Cursor;->getInt(I)I

    move-result v3

    invoke-virtual {v2, v1, v3}, Lorg/json/JSONObject;->put(Ljava/lang/String;I)Lorg/json/JSONObject;
    :try_end_1
    .catch Ljava/lang/Throwable; {:try_start_1 .. :try_end_1} :catch_0
    .catchall {:try_start_1 .. :try_end_1} :catchall_1

    .line 366
    :goto_0
    if-eqz v0, :cond_0

    :try_start_2
    invoke-interface {v0}, Landroid/database/Cursor;->close()V
    :try_end_2
    .catch Ljava/lang/Throwable; {:try_start_2 .. :try_end_2} :catch_2

    .line 368
    :cond_0
    :goto_1
    invoke-virtual {v2}, Lorg/json/JSONObject;->toString()Ljava/lang/String;

    move-result-object v0

    return-object v0

    .line 362
    :cond_1
    :try_start_3
    const-string v1, "status"

    const/4 v3, -0x1

    invoke-virtual {v2, v1, v3}, Lorg/json/JSONObject;->put(Ljava/lang/String;I)Lorg/json/JSONObject;
    :try_end_3
    .catch Ljava/lang/Throwable; {:try_start_3 .. :try_end_3} :catch_0
    .catchall {:try_start_3 .. :try_end_3} :catchall_1

    goto :goto_0

    .line 363
    :catch_0
    move-exception v1

    .line 364
    :goto_2
    :try_start_4
    const-string v1, "status"

    const/4 v3, -0x1

    invoke-virtual {v2, v1, v3}, Lorg/json/JSONObject;->put(Ljava/lang/String;I)Lorg/json/JSONObject;
    :try_end_4
    .catch Ljava/lang/Throwable; {:try_start_4 .. :try_end_4} :catch_4
    .catchall {:try_start_4 .. :try_end_4} :catchall_1

    .line 366
    :goto_3
    if-eqz v0, :cond_0

    :try_start_5
    invoke-interface {v0}, Landroid/database/Cursor;->close()V
    :try_end_5
    .catch Ljava/lang/Throwable; {:try_start_5 .. :try_end_5} :catch_1

    goto :goto_1

    :catch_1
    move-exception v0

    goto :goto_1

    :catchall_0
    move-exception v0

    move-object v2, v0

    move-object v3, v1

    :goto_4
    if-eqz v3, :cond_2

    :try_start_6
    invoke-interface {v3}, Landroid/database/Cursor;->close()V
    :try_end_6
    .catch Ljava/lang/Throwable; {:try_start_6 .. :try_end_6} :catch_3

    .line 367
    :cond_2
    :goto_5
    throw v2

    .line 366
    :catch_2
    move-exception v0

    goto :goto_1

    :catch_3
    move-exception v0

    goto :goto_5

    :catchall_1
    move-exception v1

    move-object v2, v1

    move-object v3, v0

    goto :goto_4

    .line 364
    :catch_4
    move-exception v1

    goto :goto_3

    .line 363
    :catch_5
    move-exception v0

    move-object v0, v1

    goto :goto_2
.end method

.method public download(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;
    .locals 5
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 333
    if-eqz p1, :cond_0

    :try_start_0
    const-string v0, "https://"

    invoke-virtual {p1, v0}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v0

    if-nez v0, :cond_1

    :cond_0
    const-string v0, "err:bad url"

    .line 346
    :goto_0
    return-object v0

    .line 334
    :cond_1
    if-eqz p2, :cond_2

    const-string v0, "[A-Za-z0-9._-]{3,160}"

    invoke-virtual {p2, v0}, Ljava/lang/String;->matches(Ljava/lang/String;)Z

    move-result v0

    if-nez v0, :cond_3

    :cond_2
    const-string v0, "err:bad name"

    goto :goto_0

    .line 335
    :cond_3
    iget-object v0, p0, Lcom/meridian/nullcloud/NcBridge;->a:Lcom/meridian/nullcloud/MainActivity;

    const-string v1, "download"

    invoke-virtual {v0, v1}, Lcom/meridian/nullcloud/MainActivity;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Landroid/app/DownloadManager;

    .line 336
    new-instance v1, Landroid/app/DownloadManager$Request;

    invoke-static {p1}, Landroid/net/Uri;->parse(Ljava/lang/String;)Landroid/net/Uri;

    move-result-object v2

    invoke-direct {v1, v2}, Landroid/app/DownloadManager$Request;-><init>(Landroid/net/Uri;)V

    .line 337
    const-string v2, "Download"

    new-instance v3, Ljava/lang/StringBuilder;

    invoke-direct {v3}, Ljava/lang/StringBuilder;-><init>()V

    const-string v4, "MeridianModels/"

    invoke-virtual {v3, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v3

    invoke-virtual {v3, p2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v3

    invoke-virtual {v3}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v3

    invoke-virtual {v1, v2, v3}, Landroid/app/DownloadManager$Request;->setDestinationInExternalPublicDir(Ljava/lang/String;Ljava/lang/String;)Landroid/app/DownloadManager$Request;

    .line 338
    const/4 v2, 0x1

    invoke-virtual {v1, v2}, Landroid/app/DownloadManager$Request;->setNotificationVisibility(I)Landroid/app/DownloadManager$Request;

    .line 339
    invoke-virtual {v1, p2}, Landroid/app/DownloadManager$Request;->setTitle(Ljava/lang/CharSequence;)Landroid/app/DownloadManager$Request;

    .line 340
    const-string v2, "NullCloud model"

    invoke-virtual {v1, v2}, Landroid/app/DownloadManager$Request;->setDescription(Ljava/lang/CharSequence;)Landroid/app/DownloadManager$Request;

    .line 341
    const/4 v2, 0x1

    invoke-virtual {v1, v2}, Landroid/app/DownloadManager$Request;->setAllowedOverMetered(Z)Landroid/app/DownloadManager$Request;

    .line 342
    const/4 v2, 0x1

    invoke-virtual {v1, v2}, Landroid/app/DownloadManager$Request;->setAllowedOverRoaming(Z)Landroid/app/DownloadManager$Request;

    .line 343
    invoke-virtual {v0, v1}, Landroid/app/DownloadManager;->enqueue(Landroid/app/DownloadManager$Request;)J

    move-result-wide v0

    .line 344
    invoke-static {v0, v1}, Ljava/lang/String;->valueOf(J)Ljava/lang/String;
    :try_end_0
    .catch Ljava/lang/Throwable; {:try_start_0 .. :try_end_0} :catch_0

    move-result-object v0

    goto :goto_0

    .line 345
    :catch_0
    move-exception v0

    .line 346
    new-instance v1, Ljava/lang/StringBuilder;

    invoke-direct {v1}, Ljava/lang/StringBuilder;-><init>()V

    const-string v2, "err:"

    invoke-virtual {v1, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v1

    invoke-virtual {v0}, Ljava/lang/Throwable;->getMessage()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v1, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    goto :goto_0
.end method

.method public fetch(Ljava/lang/String;Ljava/lang/String;)V
    .locals 1
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 156
    new-instance v0, Lcom/meridian/nullcloud/NcBridge$2;

    invoke-direct {v0, p0, p2, p1}, Lcom/meridian/nullcloud/NcBridge$2;-><init>(Lcom/meridian/nullcloud/NcBridge;Ljava/lang/String;Ljava/lang/String;)V

    invoke-virtual {p0, v0}, Lcom/meridian/nullcloud/NcBridge;->bg(Ljava/lang/Runnable;)V

    .line 179
    return-void
.end method

.method public getPref(Ljava/lang/String;)Ljava/lang/String;
    .locals 3
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 148
    if-nez p1, :cond_0

    const-string v0, ""

    .line 149
    :goto_0
    return-object v0

    :cond_0
    iget-object v0, p0, Lcom/meridian/nullcloud/NcBridge;->a:Lcom/meridian/nullcloud/MainActivity;

    const-string v1, "nullcloud"

    const/4 v2, 0x0

    invoke-virtual {v0, v1, v2}, Lcom/meridian/nullcloud/MainActivity;->getSharedPreferences(Ljava/lang/String;I)Landroid/content/SharedPreferences;

    move-result-object v0

    new-instance v1, Ljava/lang/StringBuilder;

    invoke-direct {v1}, Ljava/lang/StringBuilder;-><init>()V

    const-string v2, "v16_"

    invoke-virtual {v1, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v1

    invoke-virtual {v1, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v1

    invoke-virtual {v1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v1

    const-string v2, ""

    invoke-interface {v0, v1, v2}, Landroid/content/SharedPreferences;->getString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    goto :goto_0
.end method

.method public health(Ljava/lang/String;)Ljava/lang/String;
    .locals 1
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 185
    invoke-static {p1}, Lcom/meridian/nullcloud/NcNet;->isLocal(Ljava/lang/String;)Z

    move-result v0

    if-nez v0, :cond_0

    const-string v0, "0"

    .line 186
    :goto_0
    return-object v0

    :cond_0
    const/16 v0, 0x5dc

    invoke-static {p1, v0}, Lcom/meridian/nullcloud/NcNet;->quickGet(Ljava/lang/String;I)Ljava/lang/String;

    move-result-object v0

    goto :goto_0
.end method

.method public installed(Ljava/lang/String;)Ljava/lang/String;
    .locals 2
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 133
    :try_start_0
    iget-object v0, p0, Lcom/meridian/nullcloud/NcBridge;->a:Lcom/meridian/nullcloud/MainActivity;

    invoke-virtual {v0}, Lcom/meridian/nullcloud/MainActivity;->getPackageManager()Landroid/content/pm/PackageManager;

    move-result-object v0

    const/4 v1, 0x0

    invoke-virtual {v0, p1, v1}, Landroid/content/pm/PackageManager;->getPackageInfo(Ljava/lang/String;I)Landroid/content/pm/PackageInfo;

    .line 134
    const-string v0, "1"
    :try_end_0
    .catch Ljava/lang/Throwable; {:try_start_0 .. :try_end_0} :catch_0

    .line 136
    :goto_0
    return-object v0

    .line 135
    :catch_0
    move-exception v0

    .line 136
    const-string v0, ""

    goto :goto_0
.end method

.method public llm(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
    .locals 4
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 191
    invoke-static {p2}, Lcom/meridian/nullcloud/NcNet;->isLocal(Ljava/lang/String;)Z

    move-result v0

    if-nez v0, :cond_0

    const-string v0, "ncLlmDone"

    const/4 v1, 0x3

    new-array v1, v1, [Ljava/lang/String;

    const/4 v2, 0x0

    invoke-static {p1}, Lcom/meridian/nullcloud/NcBridge;->q(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v3

    aput-object v3, v1, v2

    const/4 v2, 0x1

    const-string v3, "0"

    aput-object v3, v1, v2

    const/4 v2, 0x2

    const-string v3, "Only a model on this phone is allowed."

    invoke-static {v3}, Lcom/meridian/nullcloud/NcBridge;->q(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v3

    aput-object v3, v1, v2

    invoke-virtual {p0, v0, v1}, Lcom/meridian/nullcloud/NcBridge;->cb(Ljava/lang/String;[Ljava/lang/String;)V

    .line 225
    :goto_0
    return-void

    .line 192
    :cond_0
    new-instance v0, Lcom/meridian/nullcloud/NcBridge$3;

    invoke-direct {v0, p0, p2, p1, p3}, Lcom/meridian/nullcloud/NcBridge$3;-><init>(Lcom/meridian/nullcloud/NcBridge;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V

    invoke-virtual {p0, v0}, Lcom/meridian/nullcloud/NcBridge;->bg(Ljava/lang/Runnable;)V

    goto :goto_0
.end method

.method public openApp(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;
    .locals 1
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 488
    iget-object v0, p0, Lcom/meridian/nullcloud/NcBridge;->a:Lcom/meridian/nullcloud/MainActivity;

    invoke-static {v0, p1, p2}, Lcom/meridian/nullcloud/NcFamily;->open(Landroid/content/Context;Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    return-object v0
.end method

.method public pickModel()V
    .locals 2
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 238
    iget-object v0, p0, Lcom/meridian/nullcloud/NcBridge;->a:Lcom/meridian/nullcloud/MainActivity;

    new-instance v1, Lcom/meridian/nullcloud/NcBridge$5;

    invoke-direct {v1, p0}, Lcom/meridian/nullcloud/NcBridge$5;-><init>(Lcom/meridian/nullcloud/NcBridge;)V

    invoke-virtual {v0, v1}, Lcom/meridian/nullcloud/MainActivity;->runOnUiThread(Ljava/lang/Runnable;)V

    .line 248
    return-void
.end method

.method public pickPdf()V
    .locals 2
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 252
    iget-object v0, p0, Lcom/meridian/nullcloud/NcBridge;->a:Lcom/meridian/nullcloud/MainActivity;

    new-instance v1, Lcom/meridian/nullcloud/NcBridge$6;

    invoke-direct {v1, p0}, Lcom/meridian/nullcloud/NcBridge$6;-><init>(Lcom/meridian/nullcloud/NcBridge;)V

    invoke-virtual {v0, v1}, Lcom/meridian/nullcloud/MainActivity;->runOnUiThread(Ljava/lang/Runnable;)V

    .line 262
    return-void
.end method

.method public saveText(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;
    .locals 3
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 462
    if-eqz p1, :cond_0

    :try_start_0
    const-string v0, "[\\w .()-]{1,120}\\.(md|txt)"

    invoke-virtual {p1, v0}, Ljava/lang/String;->matches(Ljava/lang/String;)Z

    move-result v0

    if-nez v0, :cond_1

    :cond_0
    const-string v0, "err:bad name"

    .line 474
    :goto_0
    return-object v0

    .line 463
    :cond_1
    new-instance v1, Landroid/content/ContentValues;

    invoke-direct {v1}, Landroid/content/ContentValues;-><init>()V

    .line 464
    const-string v0, "_display_name"

    invoke-virtual {v1, v0, p1}, Landroid/content/ContentValues;->put(Ljava/lang/String;Ljava/lang/String;)V

    .line 465
    const-string v2, "mime_type"

    const-string v0, ".md"

    invoke-virtual {p1, v0}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z

    move-result v0

    if-eqz v0, :cond_2

    const-string v0, "text/markdown"

    :goto_1
    invoke-virtual {v1, v2, v0}, Landroid/content/ContentValues;->put(Ljava/lang/String;Ljava/lang/String;)V

    .line 466
    const-string v0, "relative_path"

    const-string v2, "Download/NullCloud"

    invoke-virtual {v1, v0, v2}, Landroid/content/ContentValues;->put(Ljava/lang/String;Ljava/lang/String;)V

    .line 467
    iget-object v0, p0, Lcom/meridian/nullcloud/NcBridge;->a:Lcom/meridian/nullcloud/MainActivity;

    invoke-virtual {v0}, Lcom/meridian/nullcloud/MainActivity;->getContentResolver()Landroid/content/ContentResolver;

    move-result-object v0

    sget-object v2, Landroid/provider/MediaStore$Downloads;->EXTERNAL_CONTENT_URI:Landroid/net/Uri;

    invoke-virtual {v0, v2, v1}, Landroid/content/ContentResolver;->insert(Landroid/net/Uri;Landroid/content/ContentValues;)Landroid/net/Uri;

    move-result-object v0

    .line 468
    if-nez v0, :cond_3

    const-string v0, "err:no storage"

    goto :goto_0

    .line 465
    :cond_2
    const-string v0, "text/plain"

    goto :goto_1

    .line 469
    :cond_3
    iget-object v1, p0, Lcom/meridian/nullcloud/NcBridge;->a:Lcom/meridian/nullcloud/MainActivity;

    invoke-virtual {v1}, Lcom/meridian/nullcloud/MainActivity;->getContentResolver()Landroid/content/ContentResolver;

    move-result-object v1

    invoke-virtual {v1, v0}, Landroid/content/ContentResolver;->openOutputStream(Landroid/net/Uri;)Ljava/io/OutputStream;

    move-result-object v0

    .line 470
    if-nez p2, :cond_4

    const-string p2, ""

    :cond_4
    const-string v1, "UTF-8"

    invoke-virtual {p2, v1}, Ljava/lang/String;->getBytes(Ljava/lang/String;)[B

    move-result-object v1

    invoke-virtual {v0, v1}, Ljava/io/OutputStream;->write([B)V

    .line 471
    invoke-virtual {v0}, Ljava/io/OutputStream;->close()V

    .line 472
    new-instance v0, Ljava/lang/StringBuilder;

    invoke-direct {v0}, Ljava/lang/StringBuilder;-><init>()V

    const-string v1, "Download/NullCloud/"

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;
    :try_end_0
    .catch Ljava/lang/Throwable; {:try_start_0 .. :try_end_0} :catch_0

    move-result-object v0

    goto :goto_0

    .line 473
    :catch_0
    move-exception v0

    .line 474
    new-instance v1, Ljava/lang/StringBuilder;

    invoke-direct {v1}, Ljava/lang/StringBuilder;-><init>()V

    const-string v2, "err:"

    invoke-virtual {v1, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v1

    invoke-virtual {v0}, Ljava/lang/Throwable;->getMessage()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v1, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    goto :goto_0
.end method

.method send(Ljava/lang/String;Z)Ljava/lang/String;
    .locals 5

    .prologue
    .line 430
    :try_start_0
    new-instance v0, Landroid/content/Intent;

    const-string v1, "com.termux.RUN_COMMAND"

    invoke-direct {v0, v1}, Landroid/content/Intent;-><init>(Ljava/lang/String;)V

    .line 431
    const-string v1, "com.termux"

    const-string v2, "com.termux.app.RunCommandService"

    invoke-virtual {v0, v1, v2}, Landroid/content/Intent;->setClassName(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    .line 432
    const-string v1, "com.termux.RUN_COMMAND_PATH"

    const-string v2, "/data/data/com.termux/files/usr/bin/bash"

    invoke-virtual {v0, v1, v2}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    .line 433
    const-string v1, "com.termux.RUN_COMMAND_ARGUMENTS"

    const/4 v2, 0x2

    new-array v2, v2, [Ljava/lang/String;

    const/4 v3, 0x0

    const-string v4, "-lc"

    aput-object v4, v2, v3

    const/4 v3, 0x1

    aput-object p1, v2, v3

    invoke-virtual {v0, v1, v2}, Landroid/content/Intent;->putExtra(Ljava/lang/String;[Ljava/lang/String;)Landroid/content/Intent;

    .line 434
    const-string v1, "com.termux.RUN_COMMAND_WORKDIR"

    const-string v2, "/data/data/com.termux/files/home"

    invoke-virtual {v0, v1, v2}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    .line 435
    const-string v1, "com.termux.RUN_COMMAND_BACKGROUND"

    invoke-virtual {v0, v1, p2}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Z)Landroid/content/Intent;

    .line 436
    if-nez p2, :cond_0

    const-string v1, "com.termux.RUN_COMMAND_SESSION_ACTION"

    const-string v2, "0"

    invoke-virtual {v0, v1, v2}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    .line 437
    :cond_0
    iget-object v1, p0, Lcom/meridian/nullcloud/NcBridge;->a:Lcom/meridian/nullcloud/MainActivity;

    invoke-virtual {v1, v0}, Lcom/meridian/nullcloud/MainActivity;->startForegroundService(Landroid/content/Intent;)Landroid/content/ComponentName;

    .line 438
    const-string v0, "sent"
    :try_end_0
    .catch Ljava/lang/Throwable; {:try_start_0 .. :try_end_0} :catch_0

    .line 440
    :goto_0
    return-object v0

    .line 439
    :catch_0
    move-exception v0

    .line 440
    const-string v0, "blocked"

    goto :goto_0
.end method

.method sendJob(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;
    .locals 6

    .prologue
    .line 410
    :try_start_0
    new-instance v0, Landroid/content/Intent;

    const-string v1, "com.meridian.nullcloud.JOB"

    invoke-direct {v0, v1}, Landroid/content/Intent;-><init>(Ljava/lang/String;)V

    .line 411
    iget-object v1, p0, Lcom/meridian/nullcloud/NcBridge;->a:Lcom/meridian/nullcloud/MainActivity;

    invoke-virtual {v1}, Lcom/meridian/nullcloud/MainActivity;->getPackageName()Ljava/lang/String;

    move-result-object v1

    invoke-virtual {v0, v1}, Landroid/content/Intent;->setPackage(Ljava/lang/String;)Landroid/content/Intent;

    .line 412
    const-string v1, "ncJob"

    invoke-virtual {v0, v1, p1}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    .line 413
    iget-object v1, p0, Lcom/meridian/nullcloud/NcBridge;->a:Lcom/meridian/nullcloud/MainActivity;

    iget v2, p0, Lcom/meridian/nullcloud/NcBridge;->jobSeq:I

    add-int/lit8 v2, v2, 0x1

    iput v2, p0, Lcom/meridian/nullcloud/NcBridge;->jobSeq:I

    const/high16 v3, 0xa000000

    invoke-static {v1, v2, v0, v3}, Landroid/app/PendingIntent;->getBroadcast(Landroid/content/Context;ILandroid/content/Intent;I)Landroid/app/PendingIntent;

    move-result-object v0

    .line 414
    new-instance v1, Landroid/content/Intent;

    const-string v2, "com.termux.RUN_COMMAND"

    invoke-direct {v1, v2}, Landroid/content/Intent;-><init>(Ljava/lang/String;)V

    .line 415
    const-string v2, "com.termux"

    const-string v3, "com.termux.app.RunCommandService"

    invoke-virtual {v1, v2, v3}, Landroid/content/Intent;->setClassName(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    .line 416
    const-string v2, "com.termux.RUN_COMMAND_PATH"

    const-string v3, "/data/data/com.termux/files/usr/bin/bash"

    invoke-virtual {v1, v2, v3}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    .line 417
    const-string v2, "com.termux.RUN_COMMAND_ARGUMENTS"

    const/4 v3, 0x2

    new-array v3, v3, [Ljava/lang/String;

    const/4 v4, 0x0

    const-string v5, "-lc"

    aput-object v5, v3, v4

    const/4 v4, 0x1

    aput-object p2, v3, v4

    invoke-virtual {v1, v2, v3}, Landroid/content/Intent;->putExtra(Ljava/lang/String;[Ljava/lang/String;)Landroid/content/Intent;

    .line 418
    const-string v2, "com.termux.RUN_COMMAND_WORKDIR"

    const-string v3, "/data/data/com.termux/files/home"

    invoke-virtual {v1, v2, v3}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    .line 419
    const-string v2, "com.termux.RUN_COMMAND_BACKGROUND"

    const/4 v3, 0x1

    invoke-virtual {v1, v2, v3}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Z)Landroid/content/Intent;

    .line 420
    const-string v2, "com.termux.RUN_COMMAND_PENDING_INTENT"

    invoke-virtual {v1, v2, v0}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Landroid/os/Parcelable;)Landroid/content/Intent;

    .line 421
    iget-object v0, p0, Lcom/meridian/nullcloud/NcBridge;->a:Lcom/meridian/nullcloud/MainActivity;

    invoke-virtual {v0, v1}, Lcom/meridian/nullcloud/MainActivity;->startForegroundService(Landroid/content/Intent;)Landroid/content/ComponentName;

    .line 422
    const-string v0, "sent"
    :try_end_0
    .catch Ljava/lang/Throwable; {:try_start_0 .. :try_end_0} :catch_0

    .line 424
    :goto_0
    return-object v0

    .line 423
    :catch_0
    move-exception v0

    .line 424
    const-string v0, "blocked"

    goto :goto_0
.end method

.method public setPref(Ljava/lang/String;Ljava/lang/String;)V
    .locals 3
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 142
    if-eqz p1, :cond_0

    const-string v0, "[a-zA-Z0-9_]{1,40}"

    invoke-virtual {p1, v0}, Ljava/lang/String;->matches(Ljava/lang/String;)Z

    move-result v0

    if-nez v0, :cond_1

    .line 144
    :cond_0
    :goto_0
    return-void

    .line 143
    :cond_1
    iget-object v0, p0, Lcom/meridian/nullcloud/NcBridge;->a:Lcom/meridian/nullcloud/MainActivity;

    const-string v1, "nullcloud"

    const/4 v2, 0x0

    invoke-virtual {v0, v1, v2}, Lcom/meridian/nullcloud/MainActivity;->getSharedPreferences(Ljava/lang/String;I)Landroid/content/SharedPreferences;

    move-result-object v0

    invoke-interface {v0}, Landroid/content/SharedPreferences;->edit()Landroid/content/SharedPreferences$Editor;

    move-result-object v0

    new-instance v1, Ljava/lang/StringBuilder;

    invoke-direct {v1}, Ljava/lang/StringBuilder;-><init>()V

    const-string v2, "v16_"

    invoke-virtual {v1, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v1

    invoke-virtual {v1, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v1

    invoke-virtual {v1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v1

    if-nez p2, :cond_2

    const-string p2, ""

    :cond_2
    invoke-interface {v0, v1, p2}, Landroid/content/SharedPreferences$Editor;->putString(Ljava/lang/String;Ljava/lang/String;)Landroid/content/SharedPreferences$Editor;

    move-result-object v0

    invoke-interface {v0}, Landroid/content/SharedPreferences$Editor;->apply()V

    goto :goto_0
.end method

.method public stop(Ljava/lang/String;)V
    .locals 2
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 230
    iget-object v1, p0, Lcom/meridian/nullcloud/NcBridge;->live:Ljava/util/Map;

    monitor-enter v1

    :try_start_0
    iget-object v0, p0, Lcom/meridian/nullcloud/NcBridge;->live:Ljava/util/Map;

    invoke-interface {v0, p1}, Ljava/util/Map;->remove(Ljava/lang/Object;)Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Ljava/net/HttpURLConnection;

    monitor-exit v1
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    .line 231
    if-eqz v0, :cond_0

    new-instance v1, Lcom/meridian/nullcloud/NcBridge$4;

    invoke-direct {v1, p0, v0}, Lcom/meridian/nullcloud/NcBridge$4;-><init>(Lcom/meridian/nullcloud/NcBridge;Ljava/net/HttpURLConnection;)V

    invoke-virtual {p0, v1}, Lcom/meridian/nullcloud/NcBridge;->bg(Ljava/lang/Runnable;)V

    .line 232
    :cond_0
    return-void

    .line 230
    :catchall_0
    move-exception v0

    :try_start_1
    monitor-exit v1
    :try_end_1
    .catchall {:try_start_1 .. :try_end_1} :catchall_0

    throw v0
.end method

.method public termux(Ljava/lang/String;Z)Ljava/lang/String;
    .locals 4
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    const/4 v3, 0x0

    .line 384
    :try_start_0
    iget-object v0, p0, Lcom/meridian/nullcloud/NcBridge;->a:Lcom/meridian/nullcloud/MainActivity;

    invoke-virtual {v0}, Lcom/meridian/nullcloud/MainActivity;->getPackageManager()Landroid/content/pm/PackageManager;

    move-result-object v0

    const-string v1, "com.termux"

    const/4 v2, 0x0

    invoke-virtual {v0, v1, v2}, Landroid/content/pm/PackageManager;->getPackageInfo(Ljava/lang/String;I)Landroid/content/pm/PackageInfo;
    :try_end_0
    .catch Ljava/lang/Throwable; {:try_start_0 .. :try_end_0} :catch_0

    .line 385
    iget-object v0, p0, Lcom/meridian/nullcloud/NcBridge;->a:Lcom/meridian/nullcloud/MainActivity;

    const-string v1, "com.termux.permission.RUN_COMMAND"

    invoke-virtual {v0, v1}, Lcom/meridian/nullcloud/MainActivity;->checkSelfPermission(Ljava/lang/String;)I

    move-result v0

    if-eqz v0, :cond_0

    .line 386
    iput-object p1, p0, Lcom/meridian/nullcloud/NcBridge;->pendingScript:Ljava/lang/String;

    .line 387
    iput-boolean p2, p0, Lcom/meridian/nullcloud/NcBridge;->pendingBg:Z

    .line 388
    iget-object v0, p0, Lcom/meridian/nullcloud/NcBridge;->a:Lcom/meridian/nullcloud/MainActivity;

    const/4 v1, 0x1

    new-array v1, v1, [Ljava/lang/String;

    const-string v2, "com.termux.permission.RUN_COMMAND"

    aput-object v2, v1, v3

    const/16 v2, 0x2d

    invoke-virtual {v0, v1, v2}, Lcom/meridian/nullcloud/MainActivity;->requestPermissions([Ljava/lang/String;I)V

    .line 389
    const-string v0, "asking"

    .line 391
    :goto_0
    return-object v0

    .line 384
    :catch_0
    move-exception v0

    const-string v0, "no-termux"

    goto :goto_0

    .line 391
    :cond_0
    invoke-virtual {p0, p1, p2}, Lcom/meridian/nullcloud/NcBridge;->send(Ljava/lang/String;Z)Ljava/lang/String;

    move-result-object v0

    goto :goto_0
.end method

.method public termuxJob(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;
    .locals 5
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    const/4 v4, 0x1

    const/4 v3, 0x0

    .line 397
    :try_start_0
    iget-object v0, p0, Lcom/meridian/nullcloud/NcBridge;->a:Lcom/meridian/nullcloud/MainActivity;

    invoke-virtual {v0}, Lcom/meridian/nullcloud/MainActivity;->getPackageManager()Landroid/content/pm/PackageManager;

    move-result-object v0

    const-string v1, "com.termux"

    const/4 v2, 0x0

    invoke-virtual {v0, v1, v2}, Landroid/content/pm/PackageManager;->getPackageInfo(Ljava/lang/String;I)Landroid/content/pm/PackageInfo;
    :try_end_0
    .catch Ljava/lang/Throwable; {:try_start_0 .. :try_end_0} :catch_0

    .line 398
    iget-object v0, p0, Lcom/meridian/nullcloud/NcBridge;->a:Lcom/meridian/nullcloud/MainActivity;

    const-string v1, "com.termux.permission.RUN_COMMAND"

    invoke-virtual {v0, v1}, Lcom/meridian/nullcloud/MainActivity;->checkSelfPermission(Ljava/lang/String;)I

    move-result v0

    if-eqz v0, :cond_0

    .line 399
    iput-object p2, p0, Lcom/meridian/nullcloud/NcBridge;->pendingScript:Ljava/lang/String;

    .line 400
    iput-boolean v4, p0, Lcom/meridian/nullcloud/NcBridge;->pendingBg:Z

    .line 401
    iput-object p1, p0, Lcom/meridian/nullcloud/NcBridge;->pendingJob:Ljava/lang/String;

    .line 402
    iget-object v0, p0, Lcom/meridian/nullcloud/NcBridge;->a:Lcom/meridian/nullcloud/MainActivity;

    new-array v1, v4, [Ljava/lang/String;

    const-string v2, "com.termux.permission.RUN_COMMAND"

    aput-object v2, v1, v3

    const/16 v2, 0x2d

    invoke-virtual {v0, v1, v2}, Lcom/meridian/nullcloud/MainActivity;->requestPermissions([Ljava/lang/String;I)V

    .line 403
    const-string v0, "asking"

    .line 405
    :goto_0
    return-object v0

    .line 397
    :catch_0
    move-exception v0

    const-string v0, "no-termux"

    goto :goto_0

    .line 405
    :cond_0
    invoke-virtual {p0, p1, p2}, Lcom/meridian/nullcloud/NcBridge;->sendJob(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    goto :goto_0
.end method
