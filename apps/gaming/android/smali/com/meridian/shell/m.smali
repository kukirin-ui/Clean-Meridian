.class public final Lcom/meridian/shell/m;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Ljava/lang/Runnable;


# instance fields
.field public final synthetic a:I

.field public final synthetic b:Ljava/lang/Object;


# direct methods
.method public synthetic constructor <init>(Ljava/lang/Object;I)V
    .locals 0

    iput p2, p0, Lcom/meridian/shell/m;->a:I

    iput-object p1, p0, Lcom/meridian/shell/m;->b:Ljava/lang/Object;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final run()V
    .locals 5

    iget v0, p0, Lcom/meridian/shell/m;->a:I

    packed-switch v0, :pswitch_data_0

    iget-object v0, p0, Lcom/meridian/shell/m;->b:Ljava/lang/Object;

    check-cast v0, Lcom/meridian/shell/ProfileWatchService;

    :try_start_0
    invoke-static {v0}, Lcom/meridian/shell/ProfileWatchService;->a(Lcom/meridian/shell/ProfileWatchService;)V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    :catch_0
    iget-object v0, v0, Lcom/meridian/shell/ProfileWatchService;->a:Landroid/os/Handler;

    const-wide/16 v1, 0x4e20

    invoke-virtual {v0, p0, v1, v2}, Landroid/os/Handler;->postDelayed(Ljava/lang/Runnable;J)Z

    return-void

    :pswitch_0
    iget-object v0, p0, Lcom/meridian/shell/m;->b:Ljava/lang/Object;

    check-cast v0, Landroid/webkit/PermissionRequest;

    invoke-virtual {v0}, Landroid/webkit/PermissionRequest;->deny()V

    return-void

    :pswitch_1
    iget-object v0, p0, Lcom/meridian/shell/m;->b:Ljava/lang/Object;

    check-cast v0, Lcom/meridian/shell/GameBubbleService;

    iget-object v1, v0, Lcom/meridian/shell/GameBubbleService;->b:Landroid/widget/Button;

    if-nez v1, :cond_0

    goto :goto_0

    :cond_0
    iget-object v1, v0, Lcom/meridian/shell/GameBubbleService;->d:Ljava/lang/String;

    new-instance v2, Ljava/lang/Thread;

    new-instance v3, Lcom/meridian/shell/l;

    const/4 v4, 0x1

    invoke-direct {v3, p0, v1, v4}, Lcom/meridian/shell/l;-><init>(Ljava/lang/Object;Ljava/lang/Object;I)V

    const-string v1, "fps-probe"

    invoke-direct {v2, v3, v1}, Ljava/lang/Thread;-><init>(Ljava/lang/Runnable;Ljava/lang/String;)V

    invoke-virtual {v2}, Ljava/lang/Thread;->start()V

    iget-object v0, v0, Lcom/meridian/shell/GameBubbleService;->f:Landroid/os/Handler;

    const-wide/16 v1, 0xfa0

    invoke-virtual {v0, p0, v1, v2}, Landroid/os/Handler;->postDelayed(Ljava/lang/Runnable;J)Z

    :goto_0
    return-void

    nop

    :pswitch_data_0
    .packed-switch 0x0
        :pswitch_1
        :pswitch_0
    .end packed-switch
.end method
