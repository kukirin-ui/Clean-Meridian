.class public final Lcom/meridian/shell/m;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Ljava/lang/Runnable;


# instance fields
.field public final synthetic a:I

.field public final synthetic b:I

.field public final synthetic c:Lcom/meridian/shell/MainActivity;


# direct methods
.method public synthetic constructor <init>(Lcom/meridian/shell/MainActivity;II)V
    .locals 0

    iput p3, p0, Lcom/meridian/shell/m;->a:I

    iput-object p1, p0, Lcom/meridian/shell/m;->c:Lcom/meridian/shell/MainActivity;

    iput p2, p0, Lcom/meridian/shell/m;->b:I

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final run()V
    .locals 3

    iget v0, p0, Lcom/meridian/shell/m;->a:I

    packed-switch v0, :pswitch_data_0

    iget v0, p0, Lcom/meridian/shell/m;->b:I

    sget v1, Lcom/meridian/shell/MainActivity;->N:I

    if-ne v0, v1, :cond_0

    const-string v0, "checking"

    sget-object v1, Lcom/meridian/shell/MainActivity;->L:Ljava/lang/String;

    invoke-virtual {v0, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-eqz v0, :cond_0

    iget-object v0, p0, Lcom/meridian/shell/m;->c:Lcom/meridian/shell/MainActivity;

    const-string v1, "timeout"

    const-string v2, ""

    invoke-virtual {v0, v1, v2}, Lcom/meridian/shell/MainActivity;->M(Ljava/lang/String;Ljava/lang/String;)V

    :cond_0
    return-void

    :pswitch_0
    iget-object v0, p0, Lcom/meridian/shell/m;->c:Lcom/meridian/shell/MainActivity;

    iget v1, v0, Lcom/meridian/shell/MainActivity;->w:I

    iget v2, p0, Lcom/meridian/shell/m;->b:I

    if-ne v2, v1, :cond_2

    iget-boolean v1, v0, Lcom/meridian/shell/MainActivity;->u:Z

    if-eqz v1, :cond_2

    iget-boolean v1, v0, Lcom/meridian/shell/MainActivity;->s:Z

    if-nez v1, :cond_1

    goto :goto_0

    :cond_1
    invoke-virtual {v0}, Lcom/meridian/shell/MainActivity;->O()V

    :cond_2
    :goto_0
    return-void

    :pswitch_data_0
    .packed-switch 0x0
        :pswitch_0
    .end packed-switch
.end method
