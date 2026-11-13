.class public Lcom/meridian/shell/FamilyRun;
.super Ljava/lang/Object;
.source "SourceFile"


# static fields
.field public static final ACTION:Ljava/lang/String; = "com.meridian.parallel.ACTION_RUN_COMMAND"

.field private static final MAX_COMMAND:I = 0xfa0

.field private static final MAX_OUTPUT:I = 0x7d00


# instance fields
.field private final activity:Landroid/app/Activity;

.field private caller:Ljava/lang/String;

.field private command:Ljava/lang/String;

.field private reply:Landroid/app/PendingIntent;

.field private final web:Landroid/webkit/WebView;


# direct methods
.method public constructor <init>(Landroid/app/Activity;Landroid/webkit/WebView;)V
    .locals 0

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/meridian/shell/FamilyRun;->activity:Landroid/app/Activity;

    iput-object p2, p0, Lcom/meridian/shell/FamilyRun;->web:Landroid/webkit/WebView;

    return-void
.end method

.method public static synthetic a(Lcom/meridian/shell/FamilyRun;)V
    .locals 0

    invoke-direct {p0}, Lcom/meridian/shell/FamilyRun;->lambda$take$0()V

    return-void
.end method

.method private callerOf(Landroid/content/Intent;)Ljava/lang/String;
    .locals 3

    iget-object v0, p0, Lcom/meridian/shell/FamilyRun;->activity:Landroid/app/Activity;

    invoke-virtual {v0}, Landroid/app/Activity;->getReferrer()Landroid/net/Uri;

    move-result-object v0

    if-eqz v0, :cond_0

    const-string v1, "android-app"

    invoke-virtual {v0}, Landroid/net/Uri;->getScheme()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v1, v2}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-eqz v1, :cond_0

    invoke-virtual {v0}, Landroid/net/Uri;->getHost()Ljava/lang/String;

    move-result-object v1

    if-eqz v1, :cond_0

    invoke-virtual {v0}, Landroid/net/Uri;->getHost()Ljava/lang/String;

    move-result-object p1

    return-object p1

    :cond_0
    iget-object v0, p0, Lcom/meridian/shell/FamilyRun;->reply:Landroid/app/PendingIntent;

    if-eqz v0, :cond_1

    invoke-virtual {v0}, Landroid/app/PendingIntent;->getCreatorPackage()Ljava/lang/String;

    move-result-object p1

    return-object p1

    :cond_1
    const-string v0, "caller"

    invoke-virtual {p1, v0}, Landroid/content/Intent;->getStringExtra(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p1

    if-nez p1, :cond_2

    const-string p1, "another Meridian app"

    goto :goto_0

    :cond_2
    const-string v0, "[^A-Za-z0-9_.]"

    const-string v1, ""

    invoke-virtual {p1, v0, v1}, Ljava/lang/String;->replaceAll(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object p1

    :goto_0
    return-object p1
.end method

.method private synthetic lambda$take$0()V
    .locals 3

    iget-object v0, p0, Lcom/meridian/shell/FamilyRun;->web:Landroid/webkit/WebView;

    const-string v1, "window.familyRunCheck && familyRunCheck()"

    const/4 v2, 0x0

    invoke-virtual {v0, v1, v2}, Landroid/webkit/WebView;->evaluateJavascript(Ljava/lang/String;Landroid/webkit/ValueCallback;)V

    return-void
.end method

.method private send(Landroid/app/PendingIntent;ILjava/lang/String;Ljava/lang/String;)V
    .locals 3

    const-string v0, ""

    if-nez p3, :cond_0

    move-object p3, v0

    :cond_0
    invoke-virtual {p3}, Ljava/lang/String;->length()I

    move-result v1

    const/16 v2, 0x7d00

    if-le v1, v2, :cond_1

    invoke-virtual {p3}, Ljava/lang/String;->length()I

    move-result v1

    sub-int/2addr v1, v2

    invoke-virtual {p3, v1}, Ljava/lang/String;->substring(I)Ljava/lang/String;

    move-result-object p3

    :cond_1
    new-instance v1, Landroid/content/Intent;

    invoke-direct {v1}, Landroid/content/Intent;-><init>()V

    const-string v2, "exit"

    invoke-virtual {v1, v2, p2}, Landroid/content/Intent;->putExtra(Ljava/lang/String;I)Landroid/content/Intent;

    move-result-object p2

    const-string v1, "output"

    invoke-virtual {p2, v1, p3}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    move-result-object p2

    if-nez p4, :cond_2

    move-object p4, v0

    :cond_2
    const-string p3, "command"

    invoke-virtual {p2, p3, p4}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    move-result-object p2

    :try_start_0
    iget-object p3, p0, Lcom/meridian/shell/FamilyRun;->activity:Landroid/app/Activity;

    const/4 p4, 0x0

    invoke-virtual {p1, p3, p4, p2}, Landroid/app/PendingIntent;->send(Landroid/content/Context;ILandroid/content/Intent;)V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    :catch_0
    return-void
.end method


# virtual methods
.method public done(ILjava/lang/String;Ljava/lang/String;)V
    .locals 2
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    monitor-enter p0

    :try_start_0
    iget-object v0, p0, Lcom/meridian/shell/FamilyRun;->reply:Landroid/app/PendingIntent;

    const/4 v1, 0x0

    iput-object v1, p0, Lcom/meridian/shell/FamilyRun;->reply:Landroid/app/PendingIntent;

    iput-object v1, p0, Lcom/meridian/shell/FamilyRun;->command:Ljava/lang/String;

    iput-object v1, p0, Lcom/meridian/shell/FamilyRun;->caller:Ljava/lang/String;

    monitor-exit p0
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    if-eqz v0, :cond_0

    invoke-direct {p0, v0, p1, p2, p3}, Lcom/meridian/shell/FamilyRun;->send(Landroid/app/PendingIntent;ILjava/lang/String;Ljava/lang/String;)V

    :cond_0
    return-void

    :catchall_0
    move-exception p1

    :try_start_1
    monitor-exit p0
    :try_end_1
    .catchall {:try_start_1 .. :try_end_1} :catchall_0

    throw p1
.end method

.method public declared-synchronized pending()Ljava/lang/String;
    .locals 3
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    monitor-enter p0

    :try_start_0
    iget-object v0, p0, Lcom/meridian/shell/FamilyRun;->command:Ljava/lang/String;

    if-nez v0, :cond_0

    const-string v0, ""
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    monitor-exit p0

    return-object v0

    :catchall_0
    move-exception v0

    goto :goto_0

    :cond_0
    :try_start_1
    new-instance v0, Lorg/json/JSONObject;

    invoke-direct {v0}, Lorg/json/JSONObject;-><init>()V

    const-string v1, "command"

    iget-object v2, p0, Lcom/meridian/shell/FamilyRun;->command:Ljava/lang/String;

    invoke-virtual {v0, v1, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    move-result-object v0

    const-string v1, "caller"

    iget-object v2, p0, Lcom/meridian/shell/FamilyRun;->caller:Ljava/lang/String;

    invoke-virtual {v0, v1, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    move-result-object v0

    invoke-virtual {v0}, Lorg/json/JSONObject;->toString()Ljava/lang/String;

    move-result-object v0
    :try_end_1
    .catch Ljava/lang/Exception; {:try_start_1 .. :try_end_1} :catch_0
    .catchall {:try_start_1 .. :try_end_1} :catchall_0

    monitor-exit p0

    return-object v0

    :catch_0
    :try_start_2
    const-string v0, ""
    :try_end_2
    .catchall {:try_start_2 .. :try_end_2} :catchall_0

    monitor-exit p0

    return-object v0

    :goto_0
    :try_start_3
    monitor-exit p0
    :try_end_3
    .catchall {:try_start_3 .. :try_end_3} :catchall_0

    throw v0
.end method

.method public take(Landroid/content/Intent;)Z
    .locals 6

    if-eqz p1, :cond_4

    const-string v0, "com.meridian.parallel.ACTION_RUN_COMMAND"

    invoke-virtual {p1}, Landroid/content/Intent;->getAction()Ljava/lang/String;

    move-result-object v1

    invoke-virtual {v0, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-nez v0, :cond_0

    goto :goto_3

    :cond_0
    const-string v0, "command"

    invoke-virtual {p1, v0}, Landroid/content/Intent;->getStringExtra(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    const-string v1, "android.intent.action.MAIN"

    invoke-virtual {p1, v1}, Landroid/content/Intent;->setAction(Ljava/lang/String;)Landroid/content/Intent;

    const/4 v1, 0x1

    if-eqz v0, :cond_3

    invoke-virtual {v0}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v2}, Ljava/lang/String;->isEmpty()Z

    move-result v2

    if-nez v2, :cond_3

    invoke-virtual {v0}, Ljava/lang/String;->length()I

    move-result v2

    const/16 v3, 0xfa0

    if-le v2, v3, :cond_1

    goto :goto_2

    :cond_1
    monitor-enter p0

    :try_start_0
    iget-object v2, p0, Lcom/meridian/shell/FamilyRun;->reply:Landroid/app/PendingIntent;

    if-eqz v2, :cond_2

    const-string v3, "Replaced by a newer request."

    iget-object v4, p0, Lcom/meridian/shell/FamilyRun;->command:Ljava/lang/String;

    const/4 v5, -0x1

    invoke-direct {p0, v2, v5, v3, v4}, Lcom/meridian/shell/FamilyRun;->send(Landroid/app/PendingIntent;ILjava/lang/String;Ljava/lang/String;)V

    goto :goto_0

    :catchall_0
    move-exception p1

    goto :goto_1

    :cond_2
    :goto_0
    iput-object v0, p0, Lcom/meridian/shell/FamilyRun;->command:Ljava/lang/String;

    const-string v0, "reply"

    invoke-virtual {p1, v0}, Landroid/content/Intent;->getParcelableExtra(Ljava/lang/String;)Landroid/os/Parcelable;

    move-result-object v0

    check-cast v0, Landroid/app/PendingIntent;

    iput-object v0, p0, Lcom/meridian/shell/FamilyRun;->reply:Landroid/app/PendingIntent;

    invoke-direct {p0, p1}, Lcom/meridian/shell/FamilyRun;->callerOf(Landroid/content/Intent;)Ljava/lang/String;

    move-result-object p1

    iput-object p1, p0, Lcom/meridian/shell/FamilyRun;->caller:Ljava/lang/String;

    monitor-exit p0
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    iget-object p1, p0, Lcom/meridian/shell/FamilyRun;->activity:Landroid/app/Activity;

    new-instance v0, Lcom/meridian/shell/e;

    const/4 v2, 0x1

    invoke-direct {v0, p0, v2}, Lcom/meridian/shell/e;-><init>(Ljava/lang/Object;I)V

    invoke-virtual {p1, v0}, Landroid/app/Activity;->runOnUiThread(Ljava/lang/Runnable;)V

    return v1

    :goto_1
    :try_start_1
    monitor-exit p0
    :try_end_1
    .catchall {:try_start_1 .. :try_end_1} :catchall_0

    throw p1

    :cond_3
    :goto_2
    return v1

    :cond_4
    :goto_3
    const/4 p1, 0x0

    return p1
.end method
