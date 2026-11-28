.class public Lcom/meridian/nullcloud/MainActivity;
.super Landroid/app/Activity;
.source "SourceFile"


# annotations
.annotation system Ldalvik/annotation/MemberClasses;
    value = {
        Lcom/meridian/nullcloud/MainActivity$Bridge;
    }
.end annotation


# static fields
.field public static final synthetic g:I


# instance fields
.field public a:Landroid/webkit/WebView;

.field public b:Landroid/content/SharedPreferences;

.field public final c:Ljava/util/concurrent/ExecutorService;

.field public d:Ljava/lang/String;

.field public e:Lcom/meridian/nullcloud/l;

.field public f:Lcom/meridian/nullcloud/FamilyPrefs$Link;


# direct methods
.method public constructor <init>()V
    .locals 1

    invoke-direct {p0}, Landroid/app/Activity;-><init>()V

    invoke-static {}, Ljava/util/concurrent/Executors;->newCachedThreadPool()Ljava/util/concurrent/ExecutorService;

    move-result-object v0

    iput-object v0, p0, Lcom/meridian/nullcloud/MainActivity;->c:Ljava/util/concurrent/ExecutorService;

    return-void
.end method

.method public static synthetic a(Lcom/meridian/nullcloud/MainActivity;Ljava/lang/String;)V
    .locals 1

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    const-string v0, "true"

    invoke-virtual {v0, p1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p1

    if-nez p1, :cond_0

    invoke-super {p0}, Landroid/app/Activity;->onBackPressed()V

    :cond_0
    return-void
.end method

.method public static b(Lcom/meridian/nullcloud/MainActivity;Ljava/lang/String;)V
    .locals 2

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    if-eqz p1, :cond_1

    const-string v0, "mailto:kalyx.solutions@proton.me"

    invoke-virtual {p1, v0}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v0

    if-nez v0, :cond_0

    const-string v0, "https://"

    invoke-virtual {p1, v0}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v0

    if-nez v0, :cond_0

    goto :goto_0

    :cond_0
    :try_start_0
    new-instance v0, Landroid/content/Intent;

    const-string v1, "android.intent.action.VIEW"

    invoke-static {p1}, Landroid/net/Uri;->parse(Ljava/lang/String;)Landroid/net/Uri;

    move-result-object p1

    invoke-direct {v0, v1, p1}, Landroid/content/Intent;-><init>(Ljava/lang/String;Landroid/net/Uri;)V

    const/high16 p1, 0x10000000

    invoke-virtual {v0, p1}, Landroid/content/Intent;->addFlags(I)Landroid/content/Intent;

    move-result-object p1

    invoke-virtual {p0, p1}, Landroid/content/Context;->startActivity(Landroid/content/Intent;)V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    :catch_0
    :cond_1
    :goto_0
    return-void
.end method

.method public static e(Ljava/lang/String;)Ljava/lang/String;
    .locals 0

    if-nez p0, :cond_0

    const-string p0, ""

    :cond_0
    invoke-static {p0}, Lorg/json/JSONObject;->quote(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p0

    return-object p0
.end method


# virtual methods
.method public final c()V
    .locals 4

    invoke-virtual {p0}, Landroid/app/Activity;->getIntent()Landroid/content/Intent;

    move-result-object v0

    if-eqz v0, :cond_6

    const-string v1, "android.intent.action.SEND"

    invoke-virtual {v0}, Landroid/content/Intent;->getAction()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v1, v2}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-nez v1, :cond_0

    goto :goto_3

    :cond_0
    invoke-virtual {v0}, Landroid/content/Intent;->getType()Ljava/lang/String;

    move-result-object v1

    const-string v2, ""

    if-nez v1, :cond_1

    move-object v1, v2

    goto :goto_0

    :cond_1
    invoke-virtual {v0}, Landroid/content/Intent;->getType()Ljava/lang/String;

    move-result-object v1

    :goto_0
    const-string v3, "text/"

    invoke-virtual {v1, v3}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v3

    if-eqz v3, :cond_4

    const-string v1, "android.intent.extra.TEXT"

    invoke-virtual {v0, v1}, Landroid/content/Intent;->getStringExtra(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    const-string v3, "android.intent.extra.SUBJECT"

    invoke-virtual {v0, v3}, Landroid/content/Intent;->getStringExtra(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v3

    if-nez v1, :cond_2

    move-object v1, v2

    :cond_2
    invoke-static {v1}, Lorg/json/JSONObject;->quote(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    if-nez v3, :cond_3

    goto :goto_1

    :cond_3
    move-object v2, v3

    :goto_1
    invoke-static {v2}, Lorg/json/JSONObject;->quote(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v2

    filled-new-array {v1, v2}, [Ljava/lang/String;

    move-result-object v1

    const-string v2, "ncShared"

    invoke-virtual {p0, v2, v1}, Lcom/meridian/nullcloud/MainActivity;->d(Ljava/lang/String;[Ljava/lang/String;)V

    goto :goto_2

    :cond_4
    const-string v2, "application/pdf"

    invoke-virtual {v2, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-eqz v1, :cond_5

    const-string v1, "android.intent.extra.STREAM"

    invoke-virtual {v0, v1}, Landroid/content/Intent;->getParcelableExtra(Ljava/lang/String;)Landroid/os/Parcelable;

    move-result-object v1

    check-cast v1, Landroid/net/Uri;

    if-eqz v1, :cond_5

    invoke-static {p0, v1}, Lcom/meridian/nullcloud/NcBridge;->pdfFromUri(Lcom/meridian/nullcloud/MainActivity;Landroid/net/Uri;)V

    :cond_5
    :goto_2
    const-string v1, "android.intent.action.MAIN"

    invoke-virtual {v0, v1}, Landroid/content/Intent;->setAction(Ljava/lang/String;)Landroid/content/Intent;

    :cond_6
    :goto_3
    return-void
.end method

.method public final varargs d(Ljava/lang/String;[Ljava/lang/String;)V
    .locals 2

    new-instance v0, Ljava/lang/StringBuilder;

    const-string v1, "window."

    invoke-direct {v0, v1}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v0, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string v1, " && "

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v0, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const/16 p1, 0x28

    invoke-virtual {v0, p1}, Ljava/lang/StringBuilder;->append(C)Ljava/lang/StringBuilder;

    const/4 p1, 0x0

    :goto_0
    array-length v1, p2

    if-ge p1, v1, :cond_1

    if-lez p1, :cond_0

    const/16 v1, 0x2c

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(C)Ljava/lang/StringBuilder;

    :cond_0
    aget-object v1, p2, p1

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    add-int/lit8 p1, p1, 0x1

    goto :goto_0

    :cond_1
    const/16 p1, 0x29

    invoke-virtual {v0, p1}, Ljava/lang/StringBuilder;->append(C)Ljava/lang/StringBuilder;

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p1

    new-instance p2, Lcom/meridian/nullcloud/g;

    const/4 v0, 0x0

    invoke-direct {p2, p0, p1, v0}, Lcom/meridian/nullcloud/g;-><init>(Lcom/meridian/nullcloud/MainActivity;Ljava/lang/Comparable;I)V

    invoke-virtual {p0, p2}, Landroid/app/Activity;->runOnUiThread(Ljava/lang/Runnable;)V

    return-void
.end method

.method public final f(Ljava/lang/String;)V
    .locals 9

    const-string v0, "token"

    const/4 v1, 0x0

    const/4 v2, 0x1

    const-string v3, "com.termux"

    :try_start_0
    invoke-virtual {p0}, Landroid/content/Context;->getPackageManager()Landroid/content/pm/PackageManager;

    move-result-object v4

    invoke-virtual {v4, v3, v1}, Landroid/content/pm/PackageManager;->getPackageInfo(Ljava/lang/String;I)Landroid/content/pm/PackageInfo;
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    move v4, v2

    goto :goto_0

    :catch_0
    move v4, v1

    :goto_0
    const-string v5, "ncTermux"

    if-nez v4, :cond_0

    invoke-static {p1}, Lcom/meridian/nullcloud/MainActivity;->e(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p1

    const-string v0, "no-termux"

    invoke-static {v0}, Lorg/json/JSONObject;->quote(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    filled-new-array {p1, v0}, [Ljava/lang/String;

    move-result-object p1

    invoke-virtual {p0, v5, p1}, Lcom/meridian/nullcloud/MainActivity;->d(Ljava/lang/String;[Ljava/lang/String;)V

    return-void

    :cond_0
    const-string v4, "com.termux.permission.RUN_COMMAND"

    invoke-virtual {p0, v4}, Landroid/content/Context;->checkSelfPermission(Ljava/lang/String;)I

    move-result v6

    if-eqz v6, :cond_1

    iput-object p1, p0, Lcom/meridian/nullcloud/MainActivity;->d:Ljava/lang/String;

    filled-new-array {v4}, [Ljava/lang/String;

    move-result-object p1

    const/16 v0, 0x2a

    invoke-virtual {p0, p1, v0}, Landroid/app/Activity;->requestPermissions([Ljava/lang/String;I)V

    return-void

    :cond_1
    new-instance v4, Landroid/content/Intent;

    const-string v6, "com.termux.RUN_COMMAND"

    invoke-direct {v4, v6}, Landroid/content/Intent;-><init>(Ljava/lang/String;)V

    const-string v6, "com.termux.app.RunCommandService"

    invoke-virtual {v4, v3, v6}, Landroid/content/Intent;->setClassName(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    const-string v3, "com.termux.RUN_COMMAND_PATH"

    const-string v6, "/data/data/com.termux/files/usr/bin/bash"

    invoke-virtual {v4, v3, v6}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    const-string v3, "com.termux.RUN_COMMAND_WORKDIR"

    const-string v6, "/data/data/com.termux/files/home"

    invoke-virtual {v4, v3, v6}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    const-string v3, "com.termux.RUN_COMMAND_BACKGROUND"

    invoke-virtual {v4, v3, v2}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Z)Landroid/content/Intent;

    invoke-virtual {p1}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    const-string v3, "com.termux.RUN_COMMAND_ARGUMENTS"

    const/4 v6, -0x1

    invoke-virtual {p1}, Ljava/lang/String;->hashCode()I

    move-result v7

    sparse-switch v7, :sswitch_data_0

    :goto_1
    move v2, v6

    goto :goto_2

    :sswitch_0
    invoke-virtual {p1, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v2

    if-nez v2, :cond_2

    goto :goto_1

    :cond_2
    const/4 v2, 0x2

    goto :goto_2

    :sswitch_1
    const-string v7, "start"

    invoke-virtual {p1, v7}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v7

    if-nez v7, :cond_4

    goto :goto_1

    :sswitch_2
    const-string v2, "stop"

    invoke-virtual {p1, v2}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v2

    if-nez v2, :cond_3

    goto :goto_1

    :cond_3
    move v2, v1

    :cond_4
    :goto_2
    packed-switch v2, :pswitch_data_0

    return-void

    :pswitch_0
    const-string v2, "-c"

    const-string v6, "cat \"$HOME/.nullcloud-token\""

    filled-new-array {v2, v6}, [Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v4, v3, v2}, Landroid/content/Intent;->putExtra(Ljava/lang/String;[Ljava/lang/String;)Landroid/content/Intent;

    :goto_3
    new-instance v2, Landroid/content/Intent;

    const-string v3, "com.meridian.nullcloud.TOKEN"

    invoke-direct {v2, v3}, Landroid/content/Intent;-><init>(Ljava/lang/String;)V

    invoke-virtual {p0}, Landroid/content/Context;->getPackageName()Ljava/lang/String;

    move-result-object v3

    invoke-virtual {v2, v3}, Landroid/content/Intent;->setPackage(Ljava/lang/String;)Landroid/content/Intent;

    move-result-object v2

    const/4 v8, 0x0

    sget v3, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v6, 0x1f

    if-lt v3, v6, :cond_5

    const/high16 v8, 0x2000000

    :cond_5
    const/high16 v3, 0x8000000

    or-int/2addr v8, v3

    const/4 v3, 0x7

    invoke-static {p0, v3, v2, v8}, Landroid/app/PendingIntent;->getBroadcast(Landroid/content/Context;ILandroid/content/Intent;I)Landroid/app/PendingIntent;

    move-result-object v1

    const-string v2, "com.termux.RUN_COMMAND_PENDING_INTENT"

    invoke-virtual {v4, v2, v1}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Landroid/os/Parcelable;)Landroid/content/Intent;

    goto :goto_4

    :pswitch_1
    const-string v1, "-lc"

    const-string v2, "set +e; echo NULLCLOUD_URL=http://127.0.0.1:8083; if [ ! -f $HOME/nullcloud/termux/start.sh ]; then pkg install -y git || true; if [ ! -d $HOME/nullcloud/.git ]; then git clone --depth 1 https://github.com/kukirin-ui/Nullcloud $HOME/nullcloud || true; fi; bash $HOME/nullcloud/setup.sh || true; fi; if [ -f $HOME/nullcloud/termux/start.sh ]; then bash $HOME/nullcloud/termux/start.sh; fi; echo NULLCLOUD_URL=http://127.0.0.1:8083; tok=$(cat $HOME/.nullcloud-token 2>/dev/null || true); echo NULLCLOUD_TOKEN=$tok"

    filled-new-array {v1, v2}, [Ljava/lang/String;

    move-result-object v1

    invoke-virtual {v4, v3, v1}, Landroid/content/Intent;->putExtra(Ljava/lang/String;[Ljava/lang/String;)Landroid/content/Intent;

    goto :goto_3

    :pswitch_2
    const-string v1, "/data/data/com.termux/files/home/nullcloud/termux/stop.sh"

    filled-new-array {v1}, [Ljava/lang/String;

    move-result-object v1

    invoke-virtual {v4, v3, v1}, Landroid/content/Intent;->putExtra(Ljava/lang/String;[Ljava/lang/String;)Landroid/content/Intent;

    :goto_4
    :try_start_1
    invoke-virtual {p0, v4}, Landroid/content/Context;->startForegroundService(Landroid/content/Intent;)Landroid/content/ComponentName;

    invoke-virtual {v0, p1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-nez v0, :cond_6

    invoke-static {p1}, Lorg/json/JSONObject;->quote(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    const-string v1, "sent"

    invoke-static {v1}, Lorg/json/JSONObject;->quote(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    filled-new-array {v0, v1}, [Ljava/lang/String;

    move-result-object v0

    invoke-virtual {p0, v5, v0}, Lcom/meridian/nullcloud/MainActivity;->d(Ljava/lang/String;[Ljava/lang/String;)V
    :try_end_1
    .catch Ljava/lang/Exception; {:try_start_1 .. :try_end_1} :catch_1

    goto :goto_5

    :catch_1
    invoke-static {p1}, Lorg/json/JSONObject;->quote(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p1

    const-string v0, "blocked"

    invoke-static {v0}, Lorg/json/JSONObject;->quote(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    filled-new-array {p1, v0}, [Ljava/lang/String;

    move-result-object p1

    invoke-virtual {p0, v5, p1}, Lcom/meridian/nullcloud/MainActivity;->d(Ljava/lang/String;[Ljava/lang/String;)V

    :cond_6
    :goto_5
    return-void

    nop

    :sswitch_data_0
    .sparse-switch
        0x360802 -> :sswitch_2
        0x68ac462 -> :sswitch_1
        0x696b9f9 -> :sswitch_0
    .end sparse-switch

    :pswitch_data_0
    .packed-switch 0x0
        :pswitch_2
        :pswitch_1
        :pswitch_0
    .end packed-switch
.end method

.method public final onActivityResult(IILandroid/content/Intent;)V
    .locals 1

    invoke-super {p0, p1, p2, p3}, Landroid/app/Activity;->onActivityResult(IILandroid/content/Intent;)V

    invoke-static {p0, p1, p2, p3}, Lcom/meridian/nullcloud/NcBridge;->onResult(Lcom/meridian/nullcloud/MainActivity;IILandroid/content/Intent;)Z

    move-result v0

    if-eqz v0, :cond_0

    return-void

    :cond_0
    const/16 v0, 0x29

    if-ne p1, v0, :cond_1

    const/4 p1, -0x1

    if-ne p2, p1, :cond_1

    if-eqz p3, :cond_1

    invoke-virtual {p3}, Landroid/content/Intent;->getData()Landroid/net/Uri;

    move-result-object p1

    if-eqz p1, :cond_1

    invoke-virtual {p3}, Landroid/content/Intent;->getData()Landroid/net/Uri;

    move-result-object p1

    new-instance p2, Lcom/meridian/nullcloud/g;

    const/4 p3, 0x1

    invoke-direct {p2, p0, p1, p3}, Lcom/meridian/nullcloud/g;-><init>(Lcom/meridian/nullcloud/MainActivity;Ljava/lang/Comparable;I)V

    iget-object p1, p0, Lcom/meridian/nullcloud/MainActivity;->c:Ljava/util/concurrent/ExecutorService;

    invoke-interface {p1, p2}, Ljava/util/concurrent/Executor;->execute(Ljava/lang/Runnable;)V

    :cond_1
    return-void
.end method

.method public final onBackPressed()V
    .locals 3

    iget-object v0, p0, Lcom/meridian/nullcloud/MainActivity;->a:Landroid/webkit/WebView;

    if-nez v0, :cond_0

    invoke-super {p0}, Landroid/app/Activity;->onBackPressed()V

    return-void

    :cond_0
    new-instance v1, Lcom/meridian/nullcloud/h;

    invoke-direct {v1, p0}, Lcom/meridian/nullcloud/h;-><init>(Lcom/meridian/nullcloud/MainActivity;)V

    const-string v2, "window.ncBack && ncBack()"

    invoke-virtual {v0, v2, v1}, Landroid/webkit/WebView;->evaluateJavascript(Ljava/lang/String;Landroid/webkit/ValueCallback;)V

    return-void
.end method

.method public final onCreate(Landroid/os/Bundle;)V
    .locals 2

    invoke-super {p0, p1}, Landroid/app/Activity;->onCreate(Landroid/os/Bundle;)V

    const-string p1, "nullcloud"

    const/4 v0, 0x0

    invoke-virtual {p0, p1, v0}, Landroid/content/Context;->getSharedPreferences(Ljava/lang/String;I)Landroid/content/SharedPreferences;

    move-result-object p1

    iput-object p1, p0, Lcom/meridian/nullcloud/MainActivity;->b:Landroid/content/SharedPreferences;

    new-instance p1, Landroid/webkit/WebView;

    invoke-direct {p1, p0}, Landroid/webkit/WebView;-><init>(Landroid/content/Context;)V

    iput-object p1, p0, Lcom/meridian/nullcloud/MainActivity;->a:Landroid/webkit/WebView;

    const/high16 v1, -0x1000000

    invoke-virtual {p1, v1}, Landroid/webkit/WebView;->setBackgroundColor(I)V

    iget-object p1, p0, Lcom/meridian/nullcloud/MainActivity;->a:Landroid/webkit/WebView;

    invoke-virtual {p1}, Landroid/webkit/WebView;->getSettings()Landroid/webkit/WebSettings;

    move-result-object p1

    const/4 v1, 0x1

    invoke-virtual {p1, v1}, Landroid/webkit/WebSettings;->setJavaScriptEnabled(Z)V

    invoke-virtual {p1, v1}, Landroid/webkit/WebSettings;->setDomStorageEnabled(Z)V

    invoke-virtual {p1, v0}, Landroid/webkit/WebSettings;->setAllowFileAccess(Z)V

    invoke-virtual {p1, v0}, Landroid/webkit/WebSettings;->setAllowContentAccess(Z)V

    invoke-virtual {p1, v1}, Landroid/webkit/WebSettings;->setMediaPlaybackRequiresUserGesture(Z)V

    iget-object p1, p0, Lcom/meridian/nullcloud/MainActivity;->a:Landroid/webkit/WebView;

    new-instance v0, Lcom/meridian/nullcloud/k;

    invoke-direct {v0, p0}, Lcom/meridian/nullcloud/k;-><init>(Lcom/meridian/nullcloud/MainActivity;)V

    invoke-virtual {p1, v0}, Landroid/webkit/WebView;->setWebViewClient(Landroid/webkit/WebViewClient;)V

    iget-object p1, p0, Lcom/meridian/nullcloud/MainActivity;->a:Landroid/webkit/WebView;

    new-instance v0, Lcom/meridian/nullcloud/MainActivity$Bridge;

    invoke-direct {v0, p0}, Lcom/meridian/nullcloud/MainActivity$Bridge;-><init>(Lcom/meridian/nullcloud/MainActivity;)V

    const-string v1, "MeridianPhone"

    invoke-virtual {p1, v0, v1}, Landroid/webkit/WebView;->addJavascriptInterface(Ljava/lang/Object;Ljava/lang/String;)V

    # 2.5.0: MeridianImport, the one-time import from the merged app (source/shared-java/port)
    invoke-static {p1}, Lcom/meridian/port/Port;->attach(Landroid/webkit/WebView;)V

    # 3.0.00: MeridianStudio, the Studio's fetcher and web pane (apps/nullcloud/build-java)
    invoke-static {p1}, Lcom/meridian/nullcloud/NcStudio;->attach(Landroid/webkit/WebView;)V

    iget-object p1, p0, Lcom/meridian/nullcloud/MainActivity;->a:Landroid/webkit/WebView;

    new-instance v0, Lcom/meridian/nullcloud/b;

    invoke-direct {v0, p0}, Lcom/meridian/nullcloud/b;-><init>(Lcom/meridian/nullcloud/MainActivity;)V

    const-string v1, "MeridianCoreLink"

    invoke-virtual {p1, v0, v1}, Landroid/webkit/WebView;->addJavascriptInterface(Ljava/lang/Object;Ljava/lang/String;)V

    new-instance p1, Lcom/meridian/nullcloud/FamilyPrefs$Link;

    iget-object v0, p0, Lcom/meridian/nullcloud/MainActivity;->a:Landroid/webkit/WebView;

    invoke-direct {p1, p0, v0}, Lcom/meridian/nullcloud/FamilyPrefs$Link;-><init>(Landroid/app/Activity;Landroid/webkit/WebView;)V

    iput-object p1, p0, Lcom/meridian/nullcloud/MainActivity;->f:Lcom/meridian/nullcloud/FamilyPrefs$Link;

    iget-object v0, p0, Lcom/meridian/nullcloud/MainActivity;->a:Landroid/webkit/WebView;

    const-string v1, "MeridianFamily"

    invoke-virtual {v0, p1, v1}, Landroid/webkit/WebView;->addJavascriptInterface(Ljava/lang/Object;Ljava/lang/String;)V

    iget-object v0, p0, Lcom/meridian/nullcloud/MainActivity;->a:Landroid/webkit/WebView;

    new-instance p1, Lcom/meridian/nullcloud/NcBridge;

    invoke-direct {p1, p0}, Lcom/meridian/nullcloud/NcBridge;-><init>(Lcom/meridian/nullcloud/MainActivity;)V

    const-string v1, "NC"

    invoke-virtual {v0, p1, v1}, Landroid/webkit/WebView;->addJavascriptInterface(Ljava/lang/Object;Ljava/lang/String;)V

    iget-object p1, p0, Lcom/meridian/nullcloud/MainActivity;->a:Landroid/webkit/WebView;

    const-string v0, "file:///android_asset/www/index.html"

    invoke-virtual {p1, v0}, Landroid/webkit/WebView;->loadUrl(Ljava/lang/String;)V

    iget-object p1, p0, Lcom/meridian/nullcloud/MainActivity;->a:Landroid/webkit/WebView;

    invoke-virtual {p0, p1}, Landroid/app/Activity;->setContentView(Landroid/view/View;)V

    new-instance p1, Lcom/meridian/nullcloud/l;

    invoke-direct {p1, p0}, Lcom/meridian/nullcloud/l;-><init>(Lcom/meridian/nullcloud/MainActivity;)V

    iput-object p1, p0, Lcom/meridian/nullcloud/MainActivity;->e:Lcom/meridian/nullcloud/l;

    new-instance p1, Landroid/content/IntentFilter;

    const-string v0, "com.meridian.nullcloud.TOKEN"

    invoke-direct {p1, v0}, Landroid/content/IntentFilter;-><init>(Ljava/lang/String;)V

    sget v0, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v1, 0x21

    if-lt v0, v1, :cond_0

    iget-object v0, p0, Lcom/meridian/nullcloud/MainActivity;->e:Lcom/meridian/nullcloud/l;

    const/4 v1, 0x4

    invoke-virtual {p0, v0, p1, v1}, Landroid/content/Context;->registerReceiver(Landroid/content/BroadcastReceiver;Landroid/content/IntentFilter;I)Landroid/content/Intent;

    goto :goto_0

    :cond_0
    iget-object v0, p0, Lcom/meridian/nullcloud/MainActivity;->e:Lcom/meridian/nullcloud/l;

    invoke-virtual {p0, v0, p1}, Landroid/content/Context;->registerReceiver(Landroid/content/BroadcastReceiver;Landroid/content/IntentFilter;)Landroid/content/Intent;

    :goto_0
    invoke-virtual {p0}, Lcom/meridian/nullcloud/MainActivity;->q()V

    return-void
.end method

.method public final onDestroy()V
    .locals 1

    iget-object v0, p0, Lcom/meridian/nullcloud/MainActivity;->e:Lcom/meridian/nullcloud/l;

    if-eqz v0, :cond_0

    invoke-virtual {p0, v0}, Landroid/content/Context;->unregisterReceiver(Landroid/content/BroadcastReceiver;)V

    :cond_0
    iget-object v0, p0, Lcom/meridian/nullcloud/MainActivity;->f:Lcom/meridian/nullcloud/FamilyPrefs$Link;

    if-eqz v0, :cond_1

    invoke-virtual {v0}, Lcom/meridian/nullcloud/FamilyPrefs$Link;->close()V

    :cond_1
    iget-object v0, p0, Lcom/meridian/nullcloud/MainActivity;->c:Ljava/util/concurrent/ExecutorService;

    invoke-interface {v0}, Ljava/util/concurrent/ExecutorService;->shutdownNow()Ljava/util/List;

    iget-object v0, p0, Lcom/meridian/nullcloud/MainActivity;->a:Landroid/webkit/WebView;

    if-eqz v0, :cond_2

    invoke-virtual {v0}, Landroid/webkit/WebView;->destroy()V

    :cond_2
    invoke-super {p0}, Landroid/app/Activity;->onDestroy()V

    return-void
.end method

.method public final onNewIntent(Landroid/content/Intent;)V
    .locals 0

    invoke-super {p0, p1}, Landroid/app/Activity;->onNewIntent(Landroid/content/Intent;)V

    invoke-virtual {p0, p1}, Landroid/app/Activity;->setIntent(Landroid/content/Intent;)V

    invoke-virtual {p0}, Lcom/meridian/nullcloud/MainActivity;->c()V

    return-void
.end method

.method public final onRequestPermissionsResult(I[Ljava/lang/String;[I)V
    .locals 0

    invoke-super {p0, p1, p2, p3}, Landroid/app/Activity;->onRequestPermissionsResult(I[Ljava/lang/String;[I)V

    invoke-static {p0, p1, p3}, Lcom/meridian/nullcloud/NcBridge;->onPerm(Lcom/meridian/nullcloud/MainActivity;I[I)Z

    move-result p2

    if-eqz p2, :cond_0

    return-void

    :cond_0
    const/16 p2, 0x2a

    if-eq p1, p2, :cond_1

    return-void

    :cond_1
    array-length p1, p3

    const/4 p2, 0x0

    if-lez p1, :cond_2

    aget p1, p3, p2

    if-nez p1, :cond_2

    const/4 p2, 0x1

    :cond_2
    iget-object p1, p0, Lcom/meridian/nullcloud/MainActivity;->d:Ljava/lang/String;

    const/4 p3, 0x0

    iput-object p3, p0, Lcom/meridian/nullcloud/MainActivity;->d:Ljava/lang/String;

    if-eqz p2, :cond_3

    if-eqz p1, :cond_3

    invoke-virtual {p0, p1}, Lcom/meridian/nullcloud/MainActivity;->f(Ljava/lang/String;)V

    goto :goto_0

    :cond_3
    if-nez p1, :cond_4

    const-string p1, ""

    :cond_4
    invoke-static {p1}, Lorg/json/JSONObject;->quote(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p1

    const-string p2, "denied"

    invoke-static {p2}, Lorg/json/JSONObject;->quote(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p2

    filled-new-array {p1, p2}, [Ljava/lang/String;

    move-result-object p1

    const-string p2, "ncTermux"

    invoke-virtual {p0, p2, p1}, Lcom/meridian/nullcloud/MainActivity;->d(Ljava/lang/String;[Ljava/lang/String;)V

    :goto_0
    return-void
.end method

.method public final onResume()V
    .locals 1

    invoke-super {p0}, Landroid/app/Activity;->onResume()V

    # 2.5.0: the WebView resumes with the app
    invoke-direct {p0}, Lcom/meridian/nullcloud/MainActivity;->mfResume()V

    invoke-virtual {p0}, Lcom/meridian/nullcloud/MainActivity;->q()V

    iget-object v0, p0, Lcom/meridian/nullcloud/MainActivity;->f:Lcom/meridian/nullcloud/FamilyPrefs$Link;

    if-eqz v0, :cond_0

    invoke-virtual {v0}, Lcom/meridian/nullcloud/FamilyPrefs$Link;->pull()V

    :cond_0
    return-void
.end method

.method public final q()V
    .locals 4

    invoke-virtual {p0}, Landroid/app/Activity;->getWindow()Landroid/view/Window;

    move-result-object v0

    const v1, -0x7ffffc00

    invoke-virtual {v0, v1}, Landroid/view/Window;->addFlags(I)V

    const/4 v1, 0x0

    invoke-virtual {v0, v1}, Landroid/view/Window;->setStatusBarColor(I)V

    invoke-virtual {v0, v1}, Landroid/view/Window;->setNavigationBarColor(I)V

    sget v1, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v2, 0x1c

    if-lt v1, v2, :cond_0

    invoke-virtual {v0}, Landroid/view/Window;->getAttributes()Landroid/view/WindowManager$LayoutParams;

    move-result-object v2

    const/4 v3, 0x1

    iput v3, v2, Landroid/view/WindowManager$LayoutParams;->layoutInDisplayCutoutMode:I

    invoke-virtual {v0, v2}, Landroid/view/Window;->setAttributes(Landroid/view/WindowManager$LayoutParams;)V

    :cond_0
    const/16 v2, 0x1e

    if-lt v1, v2, :cond_1

    const/4 v1, 0x0

    invoke-virtual {v0, v1}, Landroid/view/Window;->setDecorFitsSystemWindows(Z)V

    invoke-virtual {v0}, Landroid/view/Window;->getDecorView()Landroid/view/View;

    move-result-object v1

    const/16 v2, 0x1706

    invoke-virtual {v1, v2}, Landroid/view/View;->setSystemUiVisibility(I)V

    invoke-virtual {v0}, Landroid/view/Window;->getInsetsController()Landroid/view/WindowInsetsController;

    move-result-object v0

    if-eqz v0, :cond_2

    invoke-static {}, Landroid/view/WindowInsets$Type;->systemBars()I

    move-result v1

    invoke-interface {v0, v1}, Landroid/view/WindowInsetsController;->hide(I)V

    const/4 v1, 0x2

    invoke-interface {v0, v1}, Landroid/view/WindowInsetsController;->setSystemBarsBehavior(I)V

    goto :goto_0

    :cond_1
    invoke-virtual {v0}, Landroid/view/Window;->getDecorView()Landroid/view/View;

    move-result-object v0

    const/16 v1, 0x1706

    invoke-virtual {v0, v1}, Landroid/view/View;->setSystemUiVisibility(I)V

    :cond_2
    :goto_0
    return-void
.end method


.method public onPause()V
    .locals 0

    invoke-direct {p0}, Lcom/meridian/nullcloud/MainActivity;->mfPause()V

    invoke-super {p0}, Landroid/app/Activity;->onPause()V

    return-void
.end method

# 2.5.0: WebView.onPause() with the activity (not pauseTimers, which is process-wide)
.method private mfPause()V
    .locals 1

    # 3.0.00: a task lease (Lease.held, Core keeps this app working) leaves the page running when you leave the app
    invoke-static {}, Lcom/meridian/port/Lease;->held()Z

    move-result v0

    if-nez v0, :mf_none

    iget-object v0, p0, Lcom/meridian/nullcloud/MainActivity;->a:Landroid/webkit/WebView;

    if-eqz v0, :mf_none

    invoke-virtual {v0}, Landroid/webkit/WebView;->onPause()V

    :mf_none
    return-void
.end method

# 2.5.0: WebView.onResume() with the activity (not pauseTimers, which is process-wide)
.method private mfResume()V
    .locals 1

    iget-object v0, p0, Lcom/meridian/nullcloud/MainActivity;->a:Landroid/webkit/WebView;

    if-eqz v0, :mf_none

    invoke-virtual {v0}, Landroid/webkit/WebView;->onResume()V

    :mf_none
    return-void
.end method