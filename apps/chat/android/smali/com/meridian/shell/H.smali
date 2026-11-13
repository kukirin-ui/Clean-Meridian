.class public final synthetic Lcom/meridian/shell/H;
.super Ljava/lang/Object;
.source "SourceFile"


# instance fields
.field public final synthetic a:I

.field public final synthetic b:Ljava/lang/String;

.field public final synthetic c:Ljava/lang/Runnable;


# direct methods
.method public synthetic constructor <init>(Ljava/lang/Runnable;Ljava/lang/String;I)V
    .locals 0

    iput p3, p0, Lcom/meridian/shell/H;->a:I

    iput-object p1, p0, Lcom/meridian/shell/H;->c:Ljava/lang/Runnable;

    iput-object p2, p0, Lcom/meridian/shell/H;->b:Ljava/lang/String;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final a(JJLjava/lang/String;)V
    .locals 9

    iget-object v0, p0, Lcom/meridian/shell/H;->c:Ljava/lang/Runnable;

    iget v1, p0, Lcom/meridian/shell/H;->a:I

    packed-switch v1, :pswitch_data_0

    check-cast v0, Lcom/meridian/shell/M;

    iget-object v0, v0, Lcom/meridian/shell/M;->c:Lcom/meridian/shell/MainActivity$Deck;

    iget-object v0, v0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    invoke-static {p1, p2}, Ljava/lang/Long;->valueOf(J)Ljava/lang/Long;

    move-result-object v6

    invoke-static {p3, p4}, Ljava/lang/Long;->valueOf(J)Ljava/lang/Long;

    move-result-object v8

    const-string v5, "done"

    const-string v7, "total"

    const-string v1, "key"

    iget-object v2, p0, Lcom/meridian/shell/H;->b:Ljava/lang/String;

    const-string v3, "state"

    move-object v4, p5

    filled-new-array/range {v1 .. v8}, [Ljava/lang/Object;

    move-result-object p1

    sget-object p2, Lcom/meridian/shell/MainActivity;->C:Ljava/lang/Object;

    const-string p2, "hf-download"

    invoke-virtual {v0, p2, p1}, Lcom/meridian/shell/MainActivity;->t(Ljava/lang/String;[Ljava/lang/Object;)V

    return-void

    :pswitch_0
    check-cast v0, Lcom/meridian/shell/I;

    iget-object v0, v0, Lcom/meridian/shell/I;->d:Lcom/meridian/shell/MainActivity$Deck;

    iget-object v0, v0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    invoke-static {p1, p2}, Ljava/lang/Long;->valueOf(J)Ljava/lang/Long;

    move-result-object v6

    invoke-static {p3, p4}, Ljava/lang/Long;->valueOf(J)Ljava/lang/Long;

    move-result-object v8

    const-string v5, "done"

    const-string v7, "total"

    const-string v1, "id"

    iget-object v2, p0, Lcom/meridian/shell/H;->b:Ljava/lang/String;

    const-string v3, "state"

    move-object v4, p5

    filled-new-array/range {v1 .. v8}, [Ljava/lang/Object;

    move-result-object p1

    sget-object p2, Lcom/meridian/shell/MainActivity;->C:Ljava/lang/Object;

    const-string p2, "local-download"

    invoke-virtual {v0, p2, p1}, Lcom/meridian/shell/MainActivity;->t(Ljava/lang/String;[Ljava/lang/Object;)V

    return-void

    nop

    :pswitch_data_0
    .packed-switch 0x0
        :pswitch_0
    .end packed-switch
.end method
