.class public final Lcom/meridian/shell/E;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Ljava/lang/Runnable;


# instance fields
.field public final synthetic a:Ljava/lang/String;

.field public final synthetic b:J

.field public final synthetic c:F

.field public final synthetic d:Lcom/meridian/shell/MainActivity$Deck;


# direct methods
.method public constructor <init>(Lcom/meridian/shell/MainActivity$Deck;Ljava/lang/String;JF)V
    .locals 0

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/meridian/shell/E;->d:Lcom/meridian/shell/MainActivity$Deck;

    iput-object p2, p0, Lcom/meridian/shell/E;->a:Ljava/lang/String;

    iput-wide p3, p0, Lcom/meridian/shell/E;->b:J

    iput p5, p0, Lcom/meridian/shell/E;->c:F

    return-void
.end method


# virtual methods
.method public final run()V
    .locals 6

    const/4 v0, 0x0

    :try_start_0
    iget-object v1, p0, Lcom/meridian/shell/E;->d:Lcom/meridian/shell/MainActivity$Deck;

    iget-object v1, v1, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    iget-object v1, v1, Lcom/meridian/shell/MainActivity;->d:Lcom/meridian/shell/d;

    iget-object v2, p0, Lcom/meridian/shell/E;->a:Ljava/lang/String;

    iget-wide v3, p0, Lcom/meridian/shell/E;->b:J

    new-instance v5, Lcom/meridian/shell/D;

    invoke-direct {v5, p0}, Lcom/meridian/shell/D;-><init>(Lcom/meridian/shell/E;)V

    invoke-virtual {v1, v2, v3, v4, v5}, Lcom/meridian/shell/d;->a(Ljava/lang/String;JLcom/meridian/shell/D;)V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_1
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    :catch_0
    :goto_0
    iget-object v1, p0, Lcom/meridian/shell/E;->d:Lcom/meridian/shell/MainActivity$Deck;

    iget-object v1, v1, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    iput-boolean v0, v1, Lcom/meridian/shell/MainActivity;->f:Z

    goto :goto_3

    :catchall_0
    move-exception v1

    goto :goto_2

    :catch_1
    move-exception v1

    :try_start_1
    new-instance v2, Lorg/json/JSONObject;

    invoke-direct {v2}, Lorg/json/JSONObject;-><init>()V

    const-string v3, "kind"

    iget-object v4, p0, Lcom/meridian/shell/E;->a:Ljava/lang/String;

    invoke-virtual {v2, v3, v4}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const-string v3, "error"

    invoke-virtual {v1}, Ljava/lang/Throwable;->getMessage()Ljava/lang/String;

    move-result-object v4

    if-nez v4, :cond_0

    const-string v1, "fail"

    goto :goto_1

    :cond_0
    invoke-virtual {v1}, Ljava/lang/Throwable;->getMessage()Ljava/lang/String;

    move-result-object v1

    :goto_1
    invoke-virtual {v2, v3, v1}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;
    :try_end_1
    .catch Ljava/lang/Exception; {:try_start_1 .. :try_end_1} :catch_0
    .catchall {:try_start_1 .. :try_end_1} :catchall_0

    goto :goto_0

    :goto_2
    iget-object v2, p0, Lcom/meridian/shell/E;->d:Lcom/meridian/shell/MainActivity$Deck;

    iget-object v2, v2, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    iput-boolean v0, v2, Lcom/meridian/shell/MainActivity;->f:Z

    throw v1

    :goto_3
    return-void
.end method
