.class public final Lcom/meridian/shell/v;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Ljava/lang/Runnable;


# instance fields
.field public final synthetic a:I

.field public final synthetic b:Ljava/lang/String;

.field public final synthetic c:Lcom/meridian/shell/MainActivity;


# direct methods
.method public synthetic constructor <init>(Lcom/meridian/shell/MainActivity;Ljava/lang/String;I)V
    .locals 0

    iput p3, p0, Lcom/meridian/shell/v;->a:I

    iput-object p1, p0, Lcom/meridian/shell/v;->c:Lcom/meridian/shell/MainActivity;

    iput-object p2, p0, Lcom/meridian/shell/v;->b:Ljava/lang/String;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final run()V
    .locals 3

    iget v0, p0, Lcom/meridian/shell/v;->a:I

    packed-switch v0, :pswitch_data_0

    iget-object v0, p0, Lcom/meridian/shell/v;->c:Lcom/meridian/shell/MainActivity;

    iget-object v0, v0, Lcom/meridian/shell/MainActivity;->b:Landroid/webkit/WebView;

    if-eqz v0, :cond_0

    iget-object v1, p0, Lcom/meridian/shell/v;->b:Ljava/lang/String;

    const/4 v2, 0x0

    invoke-virtual {v0, v1, v2}, Landroid/webkit/WebView;->evaluateJavascript(Ljava/lang/String;Landroid/webkit/ValueCallback;)V

    :cond_0
    return-void

    :pswitch_0
    iget-object v0, p0, Lcom/meridian/shell/v;->c:Lcom/meridian/shell/MainActivity;

    iget-object v0, v0, Lcom/meridian/shell/MainActivity;->b:Landroid/webkit/WebView;

    if-eqz v0, :cond_1

    iget-object v1, p0, Lcom/meridian/shell/v;->b:Ljava/lang/String;

    const/4 v2, 0x0

    invoke-virtual {v0, v1, v2}, Landroid/webkit/WebView;->evaluateJavascript(Ljava/lang/String;Landroid/webkit/ValueCallback;)V

    :cond_1
    return-void

    nop

    :pswitch_data_0
    .packed-switch 0x0
        :pswitch_0
    .end packed-switch
.end method
