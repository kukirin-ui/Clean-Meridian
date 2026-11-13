.class public final Lcom/meridian/shell/s;
.super Landroid/webkit/WebChromeClient;
.source "SourceFile"


# instance fields
.field public final synthetic a:Lcom/meridian/shell/MainActivity;


# direct methods
.method public constructor <init>(Lcom/meridian/shell/MainActivity;)V
    .locals 0

    iput-object p1, p0, Lcom/meridian/shell/s;->a:Lcom/meridian/shell/MainActivity;

    invoke-direct {p0}, Landroid/webkit/WebChromeClient;-><init>()V

    return-void
.end method


# virtual methods
.method public final onPermissionRequest(Landroid/webkit/PermissionRequest;)V
    .locals 2

    new-instance v0, Lcom/meridian/shell/k;

    const/4 v1, 0x4

    invoke-direct {v0, p1, v1}, Lcom/meridian/shell/k;-><init>(Ljava/lang/Object;I)V

    iget-object p1, p0, Lcom/meridian/shell/s;->a:Lcom/meridian/shell/MainActivity;

    invoke-virtual {p1, v0}, Landroid/app/Activity;->runOnUiThread(Ljava/lang/Runnable;)V

    return-void
.end method
