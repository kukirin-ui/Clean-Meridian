.class public final Lcom/meridian/shell/s;
.super Landroid/net/ConnectivityManager$NetworkCallback;
.source "SourceFile"


# instance fields
.field public final synthetic a:Lcom/meridian/shell/MainActivity;


# direct methods
.method public constructor <init>(Lcom/meridian/shell/MainActivity;)V
    .locals 0

    iput-object p1, p0, Lcom/meridian/shell/s;->a:Lcom/meridian/shell/MainActivity;

    invoke-direct {p0}, Landroid/net/ConnectivityManager$NetworkCallback;-><init>()V

    return-void
.end method


# virtual methods
.method public final onCapabilitiesChanged(Landroid/net/Network;Landroid/net/NetworkCapabilities;)V
    .locals 1

    iget-object p1, p0, Lcom/meridian/shell/s;->a:Lcom/meridian/shell/MainActivity;

    iget-object p2, p1, Lcom/meridian/shell/MainActivity;->b:Landroid/webkit/WebView;

    if-nez p2, :cond_0

    goto :goto_0

    :cond_0
    new-instance p2, Lcom/meridian/shell/t;

    const/4 v0, 0x0

    invoke-direct {p2, p1, v0}, Lcom/meridian/shell/t;-><init>(Lcom/meridian/shell/MainActivity;I)V

    invoke-virtual {p1, p2}, Landroid/app/Activity;->runOnUiThread(Ljava/lang/Runnable;)V

    :goto_0
    return-void
.end method

.method public final onLost(Landroid/net/Network;)V
    .locals 2

    iget-object p1, p0, Lcom/meridian/shell/s;->a:Lcom/meridian/shell/MainActivity;

    iget-object v0, p1, Lcom/meridian/shell/MainActivity;->b:Landroid/webkit/WebView;

    if-nez v0, :cond_0

    goto :goto_0

    :cond_0
    new-instance v0, Lcom/meridian/shell/t;

    const/4 v1, 0x0

    invoke-direct {v0, p1, v1}, Lcom/meridian/shell/t;-><init>(Lcom/meridian/shell/MainActivity;I)V

    invoke-virtual {p1, v0}, Landroid/app/Activity;->runOnUiThread(Ljava/lang/Runnable;)V

    :goto_0
    return-void
.end method
