.class public final Lcom/meridian/shell/J;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Ljava/lang/Runnable;


# instance fields
.field public final synthetic a:Lcom/meridian/shell/MainActivity$Deck;


# direct methods
.method public constructor <init>(Lcom/meridian/shell/MainActivity$Deck;)V
    .locals 0

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/meridian/shell/J;->a:Lcom/meridian/shell/MainActivity$Deck;

    return-void
.end method


# virtual methods
.method public final run()V
    .locals 12

    const-string v0, "https://speed.cloudflare.com/__down?bytes=1000"

    :try_start_0
    iget-object v1, p0, Lcom/meridian/shell/J;->a:Lcom/meridian/shell/MainActivity$Deck;

    iget-object v1, v1, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    const/16 v2, 0xfa0

    invoke-static {v1, v0, v2}, Lcom/meridian/shell/MainActivity;->k(Lcom/meridian/shell/MainActivity;Ljava/lang/String;I)[J

    const/4 v1, 0x0

    const-wide v3, 0x7fffffffffffffffL

    move v5, v1

    move-wide v6, v3

    :goto_0
    const/4 v8, 0x3

    if-ge v5, v8, :cond_1

    iget-object v8, p0, Lcom/meridian/shell/J;->a:Lcom/meridian/shell/MainActivity$Deck;

    iget-object v8, v8, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    invoke-static {v8, v0, v2}, Lcom/meridian/shell/MainActivity;->k(Lcom/meridian/shell/MainActivity;Ljava/lang/String;I)[J

    move-result-object v8

    const/4 v9, 0x2

    aget-wide v9, v8, v9

    cmp-long v8, v9, v6

    if-gez v8, :cond_0

    move-wide v6, v9

    :cond_0
    add-int/lit8 v5, v5, 0x1

    goto :goto_0

    :catchall_0
    move-exception v0

    goto :goto_1

    :cond_1
    iget-object v0, p0, Lcom/meridian/shell/J;->a:Lcom/meridian/shell/MainActivity$Deck;

    iget-object v0, v0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    const-string v2, "https://speed.cloudflare.com/__down?bytes=2000000"

    const v5, 0x2625a0

    invoke-static {v0, v2, v5}, Lcom/meridian/shell/MainActivity;->k(Lcom/meridian/shell/MainActivity;Ljava/lang/String;I)[J

    move-result-object v0

    const/high16 v2, 0x40000

    new-array v5, v2, [B

    new-instance v8, Ljava/util/Random;

    invoke-direct {v8}, Ljava/util/Random;-><init>()V

    invoke-virtual {v8, v5}, Ljava/util/Random;->nextBytes([B)V

    iget-object v8, p0, Lcom/meridian/shell/J;->a:Lcom/meridian/shell/MainActivity$Deck;

    iget-object v8, v8, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    invoke-static {v8, v5}, Lcom/meridian/shell/MainActivity;->i(Lcom/meridian/shell/MainActivity;[B)J

    move-result-wide v8

    new-instance v5, Lorg/json/JSONObject;

    invoke-direct {v5}, Lorg/json/JSONObject;-><init>()V

    const-string v10, "ok"

    const/4 v11, 0x1

    invoke-virtual {v5, v10, v11}, Lorg/json/JSONObject;->put(Ljava/lang/String;Z)Lorg/json/JSONObject;

    const-string v10, "ping"

    cmp-long v3, v6, v3

    if-nez v3, :cond_2

    const-wide/16 v6, 0x0

    :cond_2
    invoke-virtual {v5, v10, v6, v7}, Lorg/json/JSONObject;->put(Ljava/lang/String;J)Lorg/json/JSONObject;

    const-string v3, "downBytes"

    aget-wide v6, v0, v1

    invoke-virtual {v5, v3, v6, v7}, Lorg/json/JSONObject;->put(Ljava/lang/String;J)Lorg/json/JSONObject;

    const-string v1, "downMs"

    aget-wide v3, v0, v11

    invoke-virtual {v5, v1, v3, v4}, Lorg/json/JSONObject;->put(Ljava/lang/String;J)Lorg/json/JSONObject;

    const-string v0, "upBytes"

    invoke-virtual {v5, v0, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;I)Lorg/json/JSONObject;

    const-string v0, "upMs"

    invoke-virtual {v5, v0, v8, v9}, Lorg/json/JSONObject;->put(Ljava/lang/String;J)Lorg/json/JSONObject;

    iget-object v0, p0, Lcom/meridian/shell/J;->a:Lcom/meridian/shell/MainActivity$Deck;

    iget-object v0, v0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    invoke-virtual {v5}, Lorg/json/JSONObject;->toString()Ljava/lang/String;

    move-result-object v1

    iput-object v1, v0, Lcom/meridian/shell/MainActivity;->j:Ljava/lang/String;
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    goto :goto_3

    :goto_1
    invoke-virtual {v0}, Ljava/lang/Throwable;->getMessage()Ljava/lang/String;

    move-result-object v1

    if-nez v1, :cond_3

    invoke-virtual {v0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/Class;->getSimpleName()Ljava/lang/String;

    move-result-object v0

    goto :goto_2

    :cond_3
    invoke-virtual {v0}, Ljava/lang/Throwable;->getMessage()Ljava/lang/String;

    move-result-object v0

    :goto_2
    iget-object v1, p0, Lcom/meridian/shell/J;->a:Lcom/meridian/shell/MainActivity$Deck;

    iget-object v1, v1, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    new-instance v2, Ljava/lang/StringBuilder;

    const-string v3, "{\"ok\":false,\"error\":"

    invoke-direct {v2, v3}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-static {v0}, Lorg/json/JSONObject;->quote(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v2, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string v0, "}"

    invoke-virtual {v2, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    iput-object v0, v1, Lcom/meridian/shell/MainActivity;->j:Ljava/lang/String;

    :goto_3
    return-void
.end method
