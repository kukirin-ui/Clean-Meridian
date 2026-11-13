.class public final Lcom/meridian/shell/I;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Ljava/lang/Runnable;


# instance fields
.field public final synthetic a:La/l;

.field public final synthetic b:La/j;

.field public final synthetic c:Ljava/lang/String;

.field public final synthetic d:Lcom/meridian/shell/MainActivity$Deck;


# direct methods
.method public constructor <init>(Lcom/meridian/shell/MainActivity$Deck;La/l;La/j;Ljava/lang/String;)V
    .locals 0

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/meridian/shell/I;->d:Lcom/meridian/shell/MainActivity$Deck;

    iput-object p2, p0, Lcom/meridian/shell/I;->a:La/l;

    iput-object p3, p0, Lcom/meridian/shell/I;->b:La/j;

    iput-object p4, p0, Lcom/meridian/shell/I;->c:Ljava/lang/String;

    return-void
.end method


# virtual methods
.method public final run()V
    .locals 12

    const-string v0, "local-download"

    const-string v1, "file:"

    const/4 v2, 0x0

    :try_start_0
    iget-object v3, p0, Lcom/meridian/shell/I;->a:La/l;

    iget-object v4, p0, Lcom/meridian/shell/I;->d:Lcom/meridian/shell/MainActivity$Deck;

    iget-object v4, v4, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    iget-object v5, p0, Lcom/meridian/shell/I;->b:La/j;

    iget-object v6, p0, Lcom/meridian/shell/I;->c:Ljava/lang/String;

    new-instance v7, Lcom/meridian/shell/H;

    const/4 v8, 0x0

    invoke-direct {v7, p0, v6, v8}, Lcom/meridian/shell/H;-><init>(Ljava/lang/Runnable;Ljava/lang/String;I)V

    invoke-virtual {v3, v4, v5, v7}, La/l;->a(Landroid/content/Context;La/j;Lcom/meridian/shell/H;)Ljava/io/File;

    move-result-object v3

    sget-object v4, Lcom/meridian/shell/llm/a;->f:Lcom/meridian/shell/llm/a;

    invoke-virtual {v4}, Lcom/meridian/shell/llm/a;->b()V

    iget-object v4, p0, Lcom/meridian/shell/I;->d:Lcom/meridian/shell/MainActivity$Deck;

    iget-object v4, v4, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    sget-object v5, Lcom/meridian/shell/MainActivity;->C:Ljava/lang/Object;

    invoke-virtual {v4}, Lcom/meridian/shell/MainActivity;->A()La/i;

    move-result-object v4

    new-instance v5, Ljava/lang/StringBuilder;

    invoke-direct {v5, v1}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v3}, Ljava/io/File;->getAbsolutePath()Ljava/lang/String;

    move-result-object v1

    invoke-virtual {v5, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v5}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v1

    iget-object v3, p0, Lcom/meridian/shell/I;->b:La/j;

    iget-object v3, v3, La/j;->b:Ljava/lang/String;

    invoke-virtual {v4, v1, v3}, La/i;->g(Ljava/lang/String;Ljava/lang/String;)V

    iget-object v1, p0, Lcom/meridian/shell/I;->d:Lcom/meridian/shell/MainActivity$Deck;

    iget-object v1, v1, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    const-string v3, "id"

    iget-object v4, p0, Lcom/meridian/shell/I;->c:Ljava/lang/String;

    const-string v5, "state"

    const-string v6, "done"

    const-string v7, "done"

    iget-object v8, p0, Lcom/meridian/shell/I;->b:La/j;

    iget-wide v8, v8, La/j;->f:J

    invoke-static {v8, v9}, Ljava/lang/Long;->valueOf(J)Ljava/lang/Long;

    move-result-object v8

    const-string v9, "total"

    iget-object v10, p0, Lcom/meridian/shell/I;->b:La/j;

    iget-wide v10, v10, La/j;->f:J

    invoke-static {v10, v11}, Ljava/lang/Long;->valueOf(J)Ljava/lang/Long;

    move-result-object v10

    filled-new-array/range {v3 .. v10}, [Ljava/lang/Object;

    move-result-object v3

    invoke-virtual {v1, v0, v3}, Lcom/meridian/shell/MainActivity;->t(Ljava/lang/String;[Ljava/lang/Object;)V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    :goto_0
    iget-object v0, p0, Lcom/meridian/shell/I;->d:Lcom/meridian/shell/MainActivity$Deck;

    iget-object v0, v0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    iput-object v2, v0, Lcom/meridian/shell/MainActivity;->i:La/l;

    goto :goto_3

    :catchall_0
    move-exception v0

    goto :goto_4

    :catch_0
    move-exception v1

    :try_start_1
    iget-object v3, p0, Lcom/meridian/shell/I;->d:Lcom/meridian/shell/MainActivity$Deck;

    iget-object v3, v3, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    const-string v4, "id"

    iget-object v5, p0, Lcom/meridian/shell/I;->c:Ljava/lang/String;

    const-string v6, "state"

    const-string v7, "fail"

    const-string v8, "message"

    invoke-virtual {v1}, Ljava/lang/Throwable;->getMessage()Ljava/lang/String;

    move-result-object v9

    if-nez v9, :cond_0

    const-string v1, "Download failed"

    :goto_1
    move-object v9, v1

    goto :goto_2

    :cond_0
    invoke-virtual {v1}, Ljava/lang/Throwable;->getMessage()Ljava/lang/String;

    move-result-object v1

    goto :goto_1

    :goto_2
    filled-new-array/range {v4 .. v9}, [Ljava/lang/Object;

    move-result-object v1

    sget-object v4, Lcom/meridian/shell/MainActivity;->C:Ljava/lang/Object;

    invoke-virtual {v3, v0, v1}, Lcom/meridian/shell/MainActivity;->t(Ljava/lang/String;[Ljava/lang/Object;)V
    :try_end_1
    .catchall {:try_start_1 .. :try_end_1} :catchall_0

    goto :goto_0

    :goto_3
    return-void

    :goto_4
    iget-object v1, p0, Lcom/meridian/shell/I;->d:Lcom/meridian/shell/MainActivity$Deck;

    iget-object v1, v1, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    iput-object v2, v1, Lcom/meridian/shell/MainActivity;->i:La/l;

    throw v0
.end method
