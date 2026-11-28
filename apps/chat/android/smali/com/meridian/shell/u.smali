.class public final Lcom/meridian/shell/u;
.super Landroid/webkit/WebViewClient;
.source "SourceFile"


# static fields
.field private static a:I


# direct methods
.method public constructor <init>()V
    .locals 0

    invoke-direct {p0}, Landroid/webkit/WebViewClient;-><init>()V

    return-void
.end method


# virtual methods
.method public final onRenderProcessGone(Landroid/webkit/WebView;Landroid/webkit/RenderProcessGoneDetail;)Z
    .locals 2

    invoke-static {p1, p2}, Lcom/meridian/port/Crash;->pageGone(Landroid/webkit/WebView;Landroid/webkit/RenderProcessGoneDetail;)V

    sget v0, Lcom/meridian/shell/u;->a:I

    const/4 v1, 0x2

    if-ge v0, v1, :cond_0

    add-int/lit8 v0, v0, 0x1

    sput v0, Lcom/meridian/shell/u;->a:I

    if-eqz p1, :cond_0

    :try_start_0
    const-string v0, "file:///android_asset/www/index.html"

    invoke-virtual {p1, v0}, Landroid/webkit/WebView;->loadUrl(Ljava/lang/String;)V
    :try_end_0
    .catch Ljava/lang/Throwable; {:try_start_0 .. :try_end_0} :catch_0

    :catch_0
    :cond_0
    const/4 v0, 0x1

    return v0
.end method

.method public final shouldOverrideUrlLoading(Landroid/webkit/WebView;Landroid/webkit/WebResourceRequest;)Z
    .locals 0

    invoke-static {p1, p2}, Lcom/meridian/port/NavGuard;->override(Landroid/webkit/WebView;Landroid/webkit/WebResourceRequest;)Z

    move-result p1

    return p1
.end method
