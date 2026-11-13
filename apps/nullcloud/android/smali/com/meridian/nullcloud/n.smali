.class public final synthetic Lcom/meridian/nullcloud/n;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Ljava/lang/Runnable;


# instance fields
.field public final synthetic a:I

.field public final synthetic b:Lcom/meridian/nullcloud/MainActivity$Bridge;

.field public final synthetic c:Ljava/lang/String;


# direct methods
.method public synthetic constructor <init>(Lcom/meridian/nullcloud/MainActivity$Bridge;Ljava/lang/String;I)V
    .locals 0

    iput p3, p0, Lcom/meridian/nullcloud/n;->a:I

    iput-object p1, p0, Lcom/meridian/nullcloud/n;->b:Lcom/meridian/nullcloud/MainActivity$Bridge;

    iput-object p2, p0, Lcom/meridian/nullcloud/n;->c:Ljava/lang/String;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final run()V
    .locals 2

    iget v0, p0, Lcom/meridian/nullcloud/n;->a:I

    packed-switch v0, :pswitch_data_0

    iget-object v0, p0, Lcom/meridian/nullcloud/n;->b:Lcom/meridian/nullcloud/MainActivity$Bridge;

    iget-object v1, p0, Lcom/meridian/nullcloud/n;->c:Ljava/lang/String;

    invoke-static {v0, v1}, Lcom/meridian/nullcloud/MainActivity$Bridge;->d(Lcom/meridian/nullcloud/MainActivity$Bridge;Ljava/lang/String;)V

    return-void

    :pswitch_0
    iget-object v0, p0, Lcom/meridian/nullcloud/n;->b:Lcom/meridian/nullcloud/MainActivity$Bridge;

    iget-object v1, p0, Lcom/meridian/nullcloud/n;->c:Ljava/lang/String;

    invoke-static {v0, v1}, Lcom/meridian/nullcloud/MainActivity$Bridge;->f(Lcom/meridian/nullcloud/MainActivity$Bridge;Ljava/lang/String;)V

    return-void

    :pswitch_1
    iget-object v0, p0, Lcom/meridian/nullcloud/n;->b:Lcom/meridian/nullcloud/MainActivity$Bridge;

    iget-object v1, p0, Lcom/meridian/nullcloud/n;->c:Ljava/lang/String;

    invoke-static {v0, v1}, Lcom/meridian/nullcloud/MainActivity$Bridge;->b(Lcom/meridian/nullcloud/MainActivity$Bridge;Ljava/lang/String;)V

    return-void

    :pswitch_2
    iget-object v0, p0, Lcom/meridian/nullcloud/n;->b:Lcom/meridian/nullcloud/MainActivity$Bridge;

    iget-object v1, p0, Lcom/meridian/nullcloud/n;->c:Ljava/lang/String;

    invoke-static {v0, v1}, Lcom/meridian/nullcloud/MainActivity$Bridge;->e(Lcom/meridian/nullcloud/MainActivity$Bridge;Ljava/lang/String;)V

    return-void

    nop

    :pswitch_data_0
    .packed-switch 0x0
        :pswitch_2
        :pswitch_1
        :pswitch_0
    .end packed-switch
.end method
