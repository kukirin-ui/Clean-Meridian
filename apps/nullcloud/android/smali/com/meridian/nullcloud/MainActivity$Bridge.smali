.class public Lcom/meridian/nullcloud/MainActivity$Bridge;
.super Ljava/lang/Object;
.source "SourceFile"


# annotations
.annotation system Ldalvik/annotation/EnclosingClass;
    value = Lcom/meridian/nullcloud/MainActivity;
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x1
    name = "Bridge"
.end annotation


# instance fields
.field final synthetic this$0:Lcom/meridian/nullcloud/MainActivity;


# direct methods
.method public constructor <init>(Lcom/meridian/nullcloud/MainActivity;)V
    .locals 0

    iput-object p1, p0, Lcom/meridian/nullcloud/MainActivity$Bridge;->this$0:Lcom/meridian/nullcloud/MainActivity;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method

.method public static synthetic a(Lcom/meridian/nullcloud/MainActivity$Bridge;)V
    .locals 0

    invoke-direct {p0}, Lcom/meridian/nullcloud/MainActivity$Bridge;->lambda$haptic$1()V

    return-void
.end method

.method public static synthetic b(Lcom/meridian/nullcloud/MainActivity$Bridge;Ljava/lang/String;)V
    .locals 0

    invoke-direct {p0, p1}, Lcom/meridian/nullcloud/MainActivity$Bridge;->lambda$openUrl$5(Ljava/lang/String;)V

    return-void
.end method

.method public static synthetic c(Lcom/meridian/nullcloud/MainActivity$Bridge;)V
    .locals 0

    invoke-direct {p0}, Lcom/meridian/nullcloud/MainActivity$Bridge;->lambda$termuxSettings$6()V

    return-void
.end method

.method public static synthetic d(Lcom/meridian/nullcloud/MainActivity$Bridge;Ljava/lang/String;)V
    .locals 0

    invoke-direct {p0, p1}, Lcom/meridian/nullcloud/MainActivity$Bridge;->lambda$share$4(Ljava/lang/String;)V

    return-void
.end method

.method public static synthetic e(Lcom/meridian/nullcloud/MainActivity$Bridge;Ljava/lang/String;)V
    .locals 0

    invoke-direct {p0, p1}, Lcom/meridian/nullcloud/MainActivity$Bridge;->lambda$openApp$0(Ljava/lang/String;)V

    return-void
.end method

.method public static synthetic f(Lcom/meridian/nullcloud/MainActivity$Bridge;Ljava/lang/String;)V
    .locals 0

    invoke-direct {p0, p1}, Lcom/meridian/nullcloud/MainActivity$Bridge;->lambda$termux$2(Ljava/lang/String;)V

    return-void
.end method

.method public static synthetic g(Lcom/meridian/nullcloud/MainActivity$Bridge;)V
    .locals 0

    invoke-direct {p0}, Lcom/meridian/nullcloud/MainActivity$Bridge;->lambda$pickPdf$3()V

    return-void
.end method

.method private synthetic lambda$haptic$1()V
    .locals 2

    iget-object v0, p0, Lcom/meridian/nullcloud/MainActivity$Bridge;->this$0:Lcom/meridian/nullcloud/MainActivity;

    iget-object v0, v0, Lcom/meridian/nullcloud/MainActivity;->a:Landroid/webkit/WebView;

    if-eqz v0, :cond_0

    const/4 v1, 0x3

    invoke-virtual {v0, v1}, Landroid/view/View;->performHapticFeedback(I)Z

    :cond_0
    return-void
.end method

.method private synthetic lambda$openApp$0(Ljava/lang/String;)V
    .locals 2

    iget-object v0, p0, Lcom/meridian/nullcloud/MainActivity$Bridge;->this$0:Lcom/meridian/nullcloud/MainActivity;

    invoke-virtual {v0}, Landroid/content/Context;->getPackageManager()Landroid/content/pm/PackageManager;

    move-result-object v0

    invoke-virtual {v0, p1}, Landroid/content/pm/PackageManager;->getLaunchIntentForPackage(Ljava/lang/String;)Landroid/content/Intent;

    move-result-object p1

    if-eqz p1, :cond_0

    iget-object v0, p0, Lcom/meridian/nullcloud/MainActivity$Bridge;->this$0:Lcom/meridian/nullcloud/MainActivity;

    const/high16 v1, 0x10000000

    invoke-virtual {p1, v1}, Landroid/content/Intent;->addFlags(I)Landroid/content/Intent;

    move-result-object p1

    invoke-virtual {v0, p1}, Landroid/content/Context;->startActivity(Landroid/content/Intent;)V

    :cond_0
    return-void
.end method

.method private synthetic lambda$openUrl$5(Ljava/lang/String;)V
    .locals 1

    iget-object v0, p0, Lcom/meridian/nullcloud/MainActivity$Bridge;->this$0:Lcom/meridian/nullcloud/MainActivity;

    invoke-static {v0, p1}, Lcom/meridian/nullcloud/MainActivity;->b(Lcom/meridian/nullcloud/MainActivity;Ljava/lang/String;)V

    return-void
.end method

.method private synthetic lambda$pickPdf$3()V
    .locals 3

    new-instance v0, Landroid/content/Intent;

    const-string v1, "android.intent.action.OPEN_DOCUMENT"

    invoke-direct {v0, v1}, Landroid/content/Intent;-><init>(Ljava/lang/String;)V

    const-string v1, "android.intent.category.OPENABLE"

    invoke-virtual {v0, v1}, Landroid/content/Intent;->addCategory(Ljava/lang/String;)Landroid/content/Intent;

    move-result-object v0

    const-string v1, "application/pdf"

    invoke-virtual {v0, v1}, Landroid/content/Intent;->setType(Ljava/lang/String;)Landroid/content/Intent;

    move-result-object v0

    :try_start_0
    iget-object v1, p0, Lcom/meridian/nullcloud/MainActivity$Bridge;->this$0:Lcom/meridian/nullcloud/MainActivity;

    const/16 v2, 0x29

    invoke-virtual {v1, v0, v2}, Landroid/app/Activity;->startActivityForResult(Landroid/content/Intent;I)V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    :catch_0
    return-void
.end method

.method private synthetic lambda$share$4(Ljava/lang/String;)V
    .locals 2

    new-instance v0, Landroid/content/Intent;

    const-string v1, "android.intent.action.SEND"

    invoke-direct {v0, v1}, Landroid/content/Intent;-><init>(Ljava/lang/String;)V

    const-string v1, "text/plain"

    invoke-virtual {v0, v1}, Landroid/content/Intent;->setType(Ljava/lang/String;)Landroid/content/Intent;

    move-result-object v0

    if-nez p1, :cond_0

    const-string p1, ""

    :cond_0
    const-string v1, "android.intent.extra.TEXT"

    invoke-virtual {v0, v1, p1}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    move-result-object p1

    iget-object v0, p0, Lcom/meridian/nullcloud/MainActivity$Bridge;->this$0:Lcom/meridian/nullcloud/MainActivity;

    const/4 v1, 0x0

    invoke-static {p1, v1}, Landroid/content/Intent;->createChooser(Landroid/content/Intent;Ljava/lang/CharSequence;)Landroid/content/Intent;

    move-result-object p1

    invoke-virtual {v0, p1}, Landroid/content/Context;->startActivity(Landroid/content/Intent;)V

    return-void
.end method

.method private synthetic lambda$termux$2(Ljava/lang/String;)V
    .locals 2

    iget-object v0, p0, Lcom/meridian/nullcloud/MainActivity$Bridge;->this$0:Lcom/meridian/nullcloud/MainActivity;

    if-nez p1, :cond_0

    const-string p1, ""

    :cond_0
    sget v1, Lcom/meridian/nullcloud/MainActivity;->g:I

    invoke-virtual {v0, p1}, Lcom/meridian/nullcloud/MainActivity;->f(Ljava/lang/String;)V

    return-void
.end method

.method private synthetic lambda$termuxSettings$6()V
    .locals 4

    :try_start_0
    iget-object v0, p0, Lcom/meridian/nullcloud/MainActivity$Bridge;->this$0:Lcom/meridian/nullcloud/MainActivity;

    new-instance v1, Landroid/content/Intent;

    const-string v2, "android.settings.APPLICATION_DETAILS_SETTINGS"

    const-string v3, "package:com.termux"

    invoke-static {v3}, Landroid/net/Uri;->parse(Ljava/lang/String;)Landroid/net/Uri;

    move-result-object v3

    invoke-direct {v1, v2, v3}, Landroid/content/Intent;-><init>(Ljava/lang/String;Landroid/net/Uri;)V

    invoke-virtual {v0, v1}, Landroid/content/Context;->startActivity(Landroid/content/Intent;)V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    :catch_0
    return-void
.end method


# virtual methods
.method public appInstalled(Ljava/lang/String;)Z
    .locals 3
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    const/4 v0, 0x0

    if-eqz p1, :cond_0

    invoke-virtual {p1}, Ljava/lang/String;->isEmpty()Z

    move-result v1

    if-nez v1, :cond_0

    iget-object v1, p0, Lcom/meridian/nullcloud/MainActivity$Bridge;->this$0:Lcom/meridian/nullcloud/MainActivity;

    sget v2, Lcom/meridian/nullcloud/MainActivity;->g:I

    invoke-virtual {v1}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    :try_start_0
    invoke-virtual {v1}, Landroid/content/Context;->getPackageManager()Landroid/content/pm/PackageManager;

    move-result-object v1

    invoke-virtual {v1, p1, v0}, Landroid/content/pm/PackageManager;->getPackageInfo(Ljava/lang/String;I)Landroid/content/pm/PackageInfo;
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    const/4 v0, 0x1

    :catch_0
    :cond_0
    return v0
.end method

.method public copy(Ljava/lang/String;)V
    .locals 2
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    iget-object v0, p0, Lcom/meridian/nullcloud/MainActivity$Bridge;->this$0:Lcom/meridian/nullcloud/MainActivity;

    const-string v1, "clipboard"

    invoke-virtual {v0, v1}, Landroid/content/Context;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Landroid/content/ClipboardManager;

    if-eqz v0, :cond_1

    if-nez p1, :cond_0

    const-string p1, ""

    :cond_0
    const-string v1, "NullCloud"

    invoke-static {v1, p1}, Landroid/content/ClipData;->newPlainText(Ljava/lang/CharSequence;Ljava/lang/CharSequence;)Landroid/content/ClipData;

    move-result-object p1

    invoke-virtual {v0, p1}, Landroid/content/ClipboardManager;->setPrimaryClip(Landroid/content/ClipData;)V

    :cond_1
    return-void
.end method

.method public haptic()V
    .locals 3
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    iget-object v0, p0, Lcom/meridian/nullcloud/MainActivity$Bridge;->this$0:Lcom/meridian/nullcloud/MainActivity;

    new-instance v1, Lcom/meridian/nullcloud/m;

    const/4 v2, 0x2

    invoke-direct {v1, p0, v2}, Lcom/meridian/nullcloud/m;-><init>(Lcom/meridian/nullcloud/MainActivity$Bridge;I)V

    invoke-virtual {v0, v1}, Landroid/app/Activity;->runOnUiThread(Ljava/lang/Runnable;)V

    return-void
.end method

.method public hasToken()Z
    .locals 3
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    iget-object v0, p0, Lcom/meridian/nullcloud/MainActivity$Bridge;->this$0:Lcom/meridian/nullcloud/MainActivity;

    iget-object v0, v0, Lcom/meridian/nullcloud/MainActivity;->b:Landroid/content/SharedPreferences;

    const-string v1, "token"

    const-string v2, ""

    invoke-interface {v0, v1, v2}, Landroid/content/SharedPreferences;->getString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/String;->isEmpty()Z

    move-result v0

    xor-int/lit8 v0, v0, 0x1

    return v0
.end method

.method public openApp(Ljava/lang/String;)V
    .locals 3
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    if-eqz p1, :cond_1

    const-string v0, "com.meridian."

    invoke-virtual {p1, v0}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v0

    if-nez v0, :cond_0

    goto :goto_0

    :cond_0
    iget-object v0, p0, Lcom/meridian/nullcloud/MainActivity$Bridge;->this$0:Lcom/meridian/nullcloud/MainActivity;

    new-instance v1, Lcom/meridian/nullcloud/n;

    const/4 v2, 0x0

    invoke-direct {v1, p0, p1, v2}, Lcom/meridian/nullcloud/n;-><init>(Lcom/meridian/nullcloud/MainActivity$Bridge;Ljava/lang/String;I)V

    invoke-virtual {v0, v1}, Landroid/app/Activity;->runOnUiThread(Ljava/lang/Runnable;)V

    :cond_1
    :goto_0
    return-void
.end method

.method public openUrl(Ljava/lang/String;)V
    .locals 3
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    invoke-static {p1}, Lcom/meridian/port/NavGuard;->allowOpen(Ljava/lang/String;)Z

    move-result v0

    if-nez v0, :cond_open_ok

    return-void

    :cond_open_ok

    iget-object v0, p0, Lcom/meridian/nullcloud/MainActivity$Bridge;->this$0:Lcom/meridian/nullcloud/MainActivity;

    new-instance v1, Lcom/meridian/nullcloud/n;

    const/4 v2, 0x1

    invoke-direct {v1, p0, p1, v2}, Lcom/meridian/nullcloud/n;-><init>(Lcom/meridian/nullcloud/MainActivity$Bridge;Ljava/lang/String;I)V

    invoke-virtual {v0, v1}, Landroid/app/Activity;->runOnUiThread(Ljava/lang/Runnable;)V

    return-void
.end method

.method public pickPdf()V
    .locals 3
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    iget-object v0, p0, Lcom/meridian/nullcloud/MainActivity$Bridge;->this$0:Lcom/meridian/nullcloud/MainActivity;

    new-instance v1, Lcom/meridian/nullcloud/m;

    const/4 v2, 0x0

    invoke-direct {v1, p0, v2}, Lcom/meridian/nullcloud/m;-><init>(Lcom/meridian/nullcloud/MainActivity$Bridge;I)V

    invoke-virtual {v0, v1}, Landroid/app/Activity;->runOnUiThread(Ljava/lang/Runnable;)V

    return-void
.end method

.method public ready()V
    .locals 3
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    iget-object v0, p0, Lcom/meridian/nullcloud/MainActivity$Bridge;->this$0:Lcom/meridian/nullcloud/MainActivity;

    new-instance v1, Lcom/meridian/nullcloud/e;

    const/4 v2, 0x1

    invoke-direct {v1, v0, v2}, Lcom/meridian/nullcloud/e;-><init>(Ljava/lang/Object;I)V

    invoke-virtual {v0, v1}, Landroid/app/Activity;->runOnUiThread(Ljava/lang/Runnable;)V

    return-void
.end method

.method public request(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
    .locals 7
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    const-string v0, "GET"

    if-nez p2, :cond_0

    move-object v3, v0

    goto :goto_0

    :cond_0
    invoke-virtual {p2}, Ljava/lang/String;->toUpperCase()Ljava/lang/String;

    move-result-object p2

    move-object v3, p2

    :goto_0
    invoke-virtual {v3, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p2

    if-nez p2, :cond_1

    const-string p2, "POST"

    invoke-virtual {v3, p2}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p2

    if-nez p2, :cond_1

    const-string p2, "DELETE"

    invoke-virtual {v3, p2}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p2

    if-nez p2, :cond_1

    return-void

    :cond_1
    iget-object p2, p0, Lcom/meridian/nullcloud/MainActivity$Bridge;->this$0:Lcom/meridian/nullcloud/MainActivity;

    if-nez p3, :cond_2

    const-string p3, "/"

    :cond_2
    move-object v4, p3

    sget p3, Lcom/meridian/nullcloud/MainActivity;->g:I

    invoke-virtual {p2}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    new-instance p3, Lcom/meridian/nullcloud/i;

    move-object v1, p3

    move-object v2, p2

    move-object v5, p4

    move-object v6, p1

    invoke-direct/range {v1 .. v6}, Lcom/meridian/nullcloud/i;-><init>(Lcom/meridian/nullcloud/MainActivity;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V

    iget-object p1, p2, Lcom/meridian/nullcloud/MainActivity;->c:Ljava/util/concurrent/ExecutorService;

    invoke-interface {p1, p3}, Ljava/util/concurrent/Executor;->execute(Ljava/lang/Runnable;)V

    return-void
.end method

.method public server()Ljava/lang/String;
    .locals 3
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    iget-object v0, p0, Lcom/meridian/nullcloud/MainActivity$Bridge;->this$0:Lcom/meridian/nullcloud/MainActivity;

    sget v1, Lcom/meridian/nullcloud/MainActivity;->g:I

    invoke-virtual {v0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    const-string v1, "nullcloud"

    const/4 v2, 0x0

    invoke-virtual {v0, v1, v2}, Landroid/content/Context;->getSharedPreferences(Ljava/lang/String;I)Landroid/content/SharedPreferences;

    move-result-object v0

    const-string v1, "server"

    const-string v2, "http://127.0.0.1:8080"

    invoke-interface {v0, v1, v2}, Landroid/content/SharedPreferences;->getString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    return-object v0
.end method

.method public setServer(Ljava/lang/String;)Z
    .locals 3
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    const/4 v0, 0x0

    if-nez p1, :cond_0

    goto :goto_1

    :cond_0
    invoke-virtual {p1}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object p1

    const-string v1, "/+$"

    const-string v2, ""

    invoke-virtual {p1, v1, v2}, Ljava/lang/String;->replaceAll(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object p1

    const-string v1, "http://(127\\.0\\.0\\.1|localhost)(:\\d{1,5})?"

    invoke-virtual {p1, v1}, Ljava/lang/String;->matches(Ljava/lang/String;)Z

    move-result v1

    if-eqz v1, :cond_1

    :goto_0
    move-object v0, p1

    goto :goto_1

    :cond_1
    const-string v1, "https://[A-Za-z0-9.-]+(:\\d{1,5})?"

    invoke-virtual {p1, v1}, Ljava/lang/String;->matches(Ljava/lang/String;)Z

    move-result v1

    if-eqz v1, :cond_2

    goto :goto_0

    :cond_2
    :goto_1
    if-nez v0, :cond_3

    const/4 p1, 0x0

    return p1

    :cond_3
    iget-object p1, p0, Lcom/meridian/nullcloud/MainActivity$Bridge;->this$0:Lcom/meridian/nullcloud/MainActivity;

    iget-object p1, p1, Lcom/meridian/nullcloud/MainActivity;->b:Landroid/content/SharedPreferences;

    invoke-interface {p1}, Landroid/content/SharedPreferences;->edit()Landroid/content/SharedPreferences$Editor;

    move-result-object p1

    const-string v1, "server"

    invoke-interface {p1, v1, v0}, Landroid/content/SharedPreferences$Editor;->putString(Ljava/lang/String;Ljava/lang/String;)Landroid/content/SharedPreferences$Editor;

    move-result-object p1

    invoke-interface {p1}, Landroid/content/SharedPreferences$Editor;->apply()V

    const/4 p1, 0x1

    return p1
.end method

.method public setToken(Ljava/lang/String;)Z
    .locals 2
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    if-nez p1, :cond_0

    const-string p1, ""

    goto :goto_0

    :cond_0
    invoke-virtual {p1}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object p1

    :goto_0
    invoke-virtual {p1}, Ljava/lang/String;->isEmpty()Z

    move-result v0

    if-nez v0, :cond_1

    const-string v0, "[A-Za-z0-9_-]{8,128}"

    invoke-virtual {p1, v0}, Ljava/lang/String;->matches(Ljava/lang/String;)Z

    move-result v0

    if-nez v0, :cond_1

    const/4 p1, 0x0

    return p1

    :cond_1
    iget-object v0, p0, Lcom/meridian/nullcloud/MainActivity$Bridge;->this$0:Lcom/meridian/nullcloud/MainActivity;

    iget-object v0, v0, Lcom/meridian/nullcloud/MainActivity;->b:Landroid/content/SharedPreferences;

    invoke-interface {v0}, Landroid/content/SharedPreferences;->edit()Landroid/content/SharedPreferences$Editor;

    move-result-object v0

    const-string v1, "token"

    invoke-interface {v0, v1, p1}, Landroid/content/SharedPreferences$Editor;->putString(Ljava/lang/String;Ljava/lang/String;)Landroid/content/SharedPreferences$Editor;

    move-result-object p1

    invoke-interface {p1}, Landroid/content/SharedPreferences$Editor;->apply()V

    const/4 p1, 0x1

    return p1
.end method

.method public share(Ljava/lang/String;)V
    .locals 3
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    iget-object v0, p0, Lcom/meridian/nullcloud/MainActivity$Bridge;->this$0:Lcom/meridian/nullcloud/MainActivity;

    new-instance v1, Lcom/meridian/nullcloud/n;

    const/4 v2, 0x3

    invoke-direct {v1, p0, p1, v2}, Lcom/meridian/nullcloud/n;-><init>(Lcom/meridian/nullcloud/MainActivity$Bridge;Ljava/lang/String;I)V

    invoke-virtual {v0, v1}, Landroid/app/Activity;->runOnUiThread(Ljava/lang/Runnable;)V

    return-void
.end method

.method public termux(Ljava/lang/String;)V
    .locals 3
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    iget-object v0, p0, Lcom/meridian/nullcloud/MainActivity$Bridge;->this$0:Lcom/meridian/nullcloud/MainActivity;

    new-instance v1, Lcom/meridian/nullcloud/n;

    const/4 v2, 0x2

    invoke-direct {v1, p0, p1, v2}, Lcom/meridian/nullcloud/n;-><init>(Lcom/meridian/nullcloud/MainActivity$Bridge;Ljava/lang/String;I)V

    invoke-virtual {v0, v1}, Landroid/app/Activity;->runOnUiThread(Ljava/lang/Runnable;)V

    return-void
.end method

.method public termuxSettings()V
    .locals 3
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    iget-object v0, p0, Lcom/meridian/nullcloud/MainActivity$Bridge;->this$0:Lcom/meridian/nullcloud/MainActivity;

    new-instance v1, Lcom/meridian/nullcloud/m;

    const/4 v2, 0x1

    invoke-direct {v1, p0, v2}, Lcom/meridian/nullcloud/m;-><init>(Lcom/meridian/nullcloud/MainActivity$Bridge;I)V

    invoke-virtual {v0, v1}, Landroid/app/Activity;->runOnUiThread(Ljava/lang/Runnable;)V

    return-void
.end method

.method public version()Ljava/lang/String;
    .locals 3
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    :try_start_0
    iget-object v0, p0, Lcom/meridian/nullcloud/MainActivity$Bridge;->this$0:Lcom/meridian/nullcloud/MainActivity;

    invoke-virtual {v0}, Landroid/content/Context;->getPackageManager()Landroid/content/pm/PackageManager;

    move-result-object v0

    iget-object v1, p0, Lcom/meridian/nullcloud/MainActivity$Bridge;->this$0:Lcom/meridian/nullcloud/MainActivity;

    invoke-virtual {v1}, Landroid/content/Context;->getPackageName()Ljava/lang/String;

    move-result-object v1

    const/4 v2, 0x0

    invoke-virtual {v0, v1, v2}, Landroid/content/pm/PackageManager;->getPackageInfo(Ljava/lang/String;I)Landroid/content/pm/PackageInfo;

    move-result-object v0

    iget-object v0, v0, Landroid/content/pm/PackageInfo;->versionName:Ljava/lang/String;
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    return-object v0

    :catch_0
    const-string v0, ""

    return-object v0
.end method

.method public sysRead(Ljava/lang/String;)Ljava/lang/String;
    .locals 1
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    # 2.5.1: CPU/memory/temperature reads without Core, same rules as Chat (source/shared-java/port Sys.read)
    invoke-static {p1}, Lcom/meridian/port/Sys;->read(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    return-object v0
.end method

.method public batteryTemp()I
    .locals 1
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    # 2.5.1: battery temperature in tenths of a degree, -1000 when unknown, like Chat (source/shared-java/port Sys.batteryTemp)
    iget-object v0, p0, Lcom/meridian/nullcloud/MainActivity$Bridge;->this$0:Lcom/meridian/nullcloud/MainActivity;

    invoke-static {v0}, Lcom/meridian/port/Sys;->batteryTemp(Landroid/content/Context;)I

    move-result v0

    return v0
.end method

.method public hideKeyboard()V
    .locals 1
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    # 2.5.1: the page calls MeridianPhone.hideKeyboard after Send (source/shared-java/port Sys.hideKeyboard)
    iget-object v0, p0, Lcom/meridian/nullcloud/MainActivity$Bridge;->this$0:Lcom/meridian/nullcloud/MainActivity;

    invoke-static {v0}, Lcom/meridian/port/Sys;->hideKeyboard(Landroid/app/Activity;)V

    return-void
.end method
