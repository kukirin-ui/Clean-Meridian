.class public final Lcom/meridian/shell/G;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Ljava/lang/Runnable;


# instance fields
.field public final synthetic a:Z

.field public final synthetic b:Ljava/lang/String;

.field public final synthetic c:La/j;

.field public final synthetic d:Lcom/meridian/shell/MainActivity$Deck;


# direct methods
.method public constructor <init>(Lcom/meridian/shell/MainActivity$Deck;ZLjava/lang/String;La/j;)V
    .locals 0

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/meridian/shell/G;->d:Lcom/meridian/shell/MainActivity$Deck;

    iput-boolean p2, p0, Lcom/meridian/shell/G;->a:Z

    iput-object p3, p0, Lcom/meridian/shell/G;->b:Ljava/lang/String;

    iput-object p4, p0, Lcom/meridian/shell/G;->c:La/j;

    return-void
.end method


# virtual methods
.method public final run()V
    .locals 21

    move-object/from16 v1, p0

    iget-object v0, v1, Lcom/meridian/shell/G;->c:La/j;

    iget-boolean v2, v1, Lcom/meridian/shell/G;->a:Z

    const-string v3, "local-probe"

    iget-object v4, v1, Lcom/meridian/shell/G;->d:Lcom/meridian/shell/MainActivity$Deck;

    if-eqz v2, :cond_0

    iget-object v2, v4, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    invoke-static {v2}, Lcom/meridian/shell/ChatNet;->vpnActive(Landroid/content/Context;)Z

    move-result v2

    if-nez v2, :cond_0

    iget-object v0, v4, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    sget-object v7, Ljava/lang/Boolean;->FALSE:Ljava/lang/Boolean;

    iget-object v5, v1, Lcom/meridian/shell/G;->b:Ljava/lang/String;

    const-string v6, "ok"

    const-string v4, "id"

    const-string v8, "message"

    const-string v9, "VPN-only is on and no VPN is active; the download was not started."

    filled-new-array/range {v4 .. v9}, [Ljava/lang/Object;

    move-result-object v2

    sget-object v4, Lcom/meridian/shell/MainActivity;->C:Ljava/lang/Object;

    invoke-virtual {v0, v3, v2}, Lcom/meridian/shell/MainActivity;->t(Ljava/lang/String;[Ljava/lang/Object;)V

    return-void

    :cond_0
    :try_start_0
    invoke-static {v0}, La/l;->c(La/j;)J

    move-result-wide v5
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    const-wide/16 v7, 0x0

    cmp-long v2, v5, v7

    iget-wide v7, v0, La/j;->f:J

    if-lez v2, :cond_2

    cmp-long v9, v5, v7

    if-nez v9, :cond_1

    goto :goto_0

    :cond_1
    const/4 v9, 0x0

    goto :goto_1

    :cond_2
    :goto_0
    const/4 v9, 0x1

    :goto_1
    :try_start_1
    iget-object v10, v4, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    const-string v11, "id"

    iget-object v12, v1, Lcom/meridian/shell/G;->b:Ljava/lang/String;

    const-string v13, "ok"

    invoke-static {v9}, Ljava/lang/Boolean;->valueOf(Z)Ljava/lang/Boolean;

    move-result-object v14

    const-string v15, "bytes"

    if-lez v2, :cond_3

    goto :goto_2

    :cond_3
    move-wide v5, v7

    :goto_2
    invoke-static {v5, v6}, Ljava/lang/Long;->valueOf(J)Ljava/lang/Long;

    move-result-object v16

    const-string v17, "label"

    iget-object v0, v0, La/j;->b:Ljava/lang/String;

    const-string v19, "message"

    if-eqz v9, :cond_4

    const-string v2, ""

    :goto_3
    move-object/from16 v20, v2

    goto :goto_4

    :catch_0
    move-exception v0

    goto :goto_5

    :cond_4
    const-string v2, "Server size differs from the expected file; not downloading."

    goto :goto_3

    :goto_4
    move-object/from16 v18, v0

    filled-new-array/range {v11 .. v20}, [Ljava/lang/Object;

    move-result-object v0

    sget-object v2, Lcom/meridian/shell/MainActivity;->C:Ljava/lang/Object;

    invoke-virtual {v10, v3, v0}, Lcom/meridian/shell/MainActivity;->t(Ljava/lang/String;[Ljava/lang/Object;)V
    :try_end_1
    .catch Ljava/lang/Exception; {:try_start_1 .. :try_end_1} :catch_0

    goto :goto_6

    :goto_5
    iget-object v2, v4, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    sget-object v7, Ljava/lang/Boolean;->FALSE:Ljava/lang/Boolean;

    new-instance v4, Ljava/lang/StringBuilder;

    const-string v5, "Could not reach Hugging Face: "

    invoke-direct {v4, v5}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v0}, Ljava/lang/Throwable;->getMessage()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v4, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v4}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v9

    const-string v6, "ok"

    const-string v8, "message"

    const-string v4, "id"

    iget-object v5, v1, Lcom/meridian/shell/G;->b:Ljava/lang/String;

    filled-new-array/range {v4 .. v9}, [Ljava/lang/Object;

    move-result-object v0

    sget-object v4, Lcom/meridian/shell/MainActivity;->C:Ljava/lang/Object;

    invoke-virtual {v2, v3, v0}, Lcom/meridian/shell/MainActivity;->t(Ljava/lang/String;[Ljava/lang/Object;)V

    :goto_6
    return-void
.end method
