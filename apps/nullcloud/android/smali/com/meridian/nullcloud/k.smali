.class public final Lcom/meridian/nullcloud/k;
.super Landroid/webkit/WebViewClient;
.source "SourceFile"


# instance fields
.field public final synthetic a:Lcom/meridian/nullcloud/MainActivity;


# direct methods
.method public constructor <init>(Lcom/meridian/nullcloud/MainActivity;)V
    .locals 0

    iput-object p1, p0, Lcom/meridian/nullcloud/k;->a:Lcom/meridian/nullcloud/MainActivity;

    invoke-direct {p0}, Landroid/webkit/WebViewClient;-><init>()V

    return-void
.end method


# virtual methods
.method public final onRenderProcessGone(Landroid/webkit/WebView;Landroid/webkit/RenderProcessGoneDetail;)Z
    .locals 1

    # 3.0.10: a dead WebView is never reused (it froze the screen): Crash.recover starts the screen over, or Safe Mode
    invoke-static {p1, p2}, Lcom/meridian/port/Crash;->recover(Landroid/webkit/WebView;Landroid/webkit/RenderProcessGoneDetail;)Z

    move-result v0

    return v0
.end method

.method public final shouldOverrideUrlLoading(Landroid/webkit/WebView;Landroid/webkit/WebResourceRequest;)Z
    .locals 0

    invoke-static {p1, p2}, Lcom/meridian/port/NavGuard;->override(Landroid/webkit/WebView;Landroid/webkit/WebResourceRequest;)Z

    move-result p1

    return p1
.end method
