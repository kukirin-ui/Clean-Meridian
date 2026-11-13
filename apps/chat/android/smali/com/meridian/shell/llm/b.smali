.class public final Lcom/meridian/shell/llm/b;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Lcom/meridian/shell/agent/LocalModelPort;


# instance fields
.field public final a:Landroid/content/Context;

.field public final b:La/i;

.field public volatile c:Ljava/lang/String;


# direct methods
.method public constructor <init>(Lcom/meridian/shell/MainActivity;La/i;)V
    .locals 0

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    invoke-virtual {p1}, Landroid/content/Context;->getApplicationContext()Landroid/content/Context;

    move-result-object p1

    iput-object p1, p0, Lcom/meridian/shell/llm/b;->a:Landroid/content/Context;

    iput-object p2, p0, Lcom/meridian/shell/llm/b;->b:La/i;

    return-void
.end method


# virtual methods
.method public final generate(Ljava/util/List;IFLjava/util/List;Lcom/meridian/shell/agent/AgentEvents;)Ljava/lang/String;
    .locals 15

    move-object v1, p0

    move-object/from16 v0, p1

    new-instance v2, La/n;

    iget-object v3, v1, Lcom/meridian/shell/llm/b;->b:La/i;

    invoke-virtual {v3}, La/i;->c()F

    move-result v3

    iget-object v4, v1, Lcom/meridian/shell/llm/b;->a:Landroid/content/Context;

    invoke-direct {v2, v4, v3}, La/n;-><init>(Landroid/content/Context;F)V

    const/4 v3, 0x0

    iput-object v3, v1, Lcom/meridian/shell/llm/b;->c:Ljava/lang/String;

    const/4 v3, 0x0

    filled-new-array {v3}, [I

    move-result-object v4

    sget-object v5, Lcom/meridian/shell/llm/a;->f:Lcom/meridian/shell/llm/a;

    new-instance v13, La/h;

    move-object/from16 v6, p5

    invoke-direct {v13, p0, v6, v4, v2}, La/h;-><init>(Lcom/meridian/shell/llm/b;Lcom/meridian/shell/agent/AgentEvents;[ILa/n;)V

    iget-object v2, v5, Lcom/meridian/shell/llm/a;->a:Ljava/lang/Object;

    monitor-enter v2

    :try_start_0
    iget-wide v6, v5, Lcom/meridian/shell/llm/a;->b:J

    const-wide/16 v8, 0x0

    cmp-long v4, v6, v8

    if-eqz v4, :cond_3

    invoke-interface/range {p1 .. p1}, Ljava/util/List;->size()I

    move-result v4

    new-array v8, v4, [[B

    invoke-interface/range {p1 .. p1}, Ljava/util/List;->size()I

    move-result v4

    new-array v9, v4, [[B

    move v4, v3

    :goto_0
    invoke-interface/range {p1 .. p1}, Ljava/util/List;->size()I

    move-result v6

    const/4 v14, 0x1

    if-ge v4, v6, :cond_0

    invoke-interface {v0, v4}, Ljava/util/List;->get(I)Ljava/lang/Object;

    move-result-object v6

    check-cast v6, [Ljava/lang/String;

    aget-object v6, v6, v3

    sget-object v7, Ljava/nio/charset/StandardCharsets;->UTF_8:Ljava/nio/charset/Charset;

    invoke-virtual {v6, v7}, Ljava/lang/String;->getBytes(Ljava/nio/charset/Charset;)[B

    move-result-object v6

    aput-object v6, v8, v4

    invoke-interface {v0, v4}, Ljava/util/List;->get(I)Ljava/lang/Object;

    move-result-object v6

    check-cast v6, [Ljava/lang/String;

    aget-object v6, v6, v14

    invoke-virtual {v6, v7}, Ljava/lang/String;->getBytes(Ljava/nio/charset/Charset;)[B

    move-result-object v6

    aput-object v6, v9, v4

    add-int/lit8 v4, v4, 0x1

    goto :goto_0

    :catchall_0
    move-exception v0

    goto :goto_3

    :cond_0
    invoke-interface/range {p4 .. p4}, Ljava/util/List;->size()I

    move-result v0

    new-array v12, v0, [[B

    move v0, v3

    :goto_1
    invoke-interface/range {p4 .. p4}, Ljava/util/List;->size()I

    move-result v4

    if-ge v0, v4, :cond_1

    move-object/from16 v4, p4

    invoke-interface {v4, v0}, Ljava/util/List;->get(I)Ljava/lang/Object;

    move-result-object v6

    check-cast v6, Ljava/lang/String;

    sget-object v7, Ljava/nio/charset/StandardCharsets;->UTF_8:Ljava/nio/charset/Charset;

    invoke-virtual {v6, v7}, Ljava/lang/String;->getBytes(Ljava/nio/charset/Charset;)[B

    move-result-object v6

    aput-object v6, v12, v0
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    add-int/lit8 v0, v0, 0x1

    goto :goto_1

    :cond_1
    :try_start_1
    iget-wide v6, v5, Lcom/meridian/shell/llm/a;->b:J

    move/from16 v10, p2

    move/from16 v11, p3

    invoke-static/range {v6 .. v13}, Lcom/meridian/shell/llm/LlamaNative;->nativeChat(J[[B[[BIF[[BLcom/meridian/shell/llm/LlamaNative$PieceSink;)[[B

    move-result-object v0
    :try_end_1
    .catchall {:try_start_1 .. :try_end_1} :catchall_1

    :try_start_2
    new-instance v4, Lorg/json/JSONObject;

    new-instance v5, Ljava/lang/String;

    aget-object v3, v0, v3

    sget-object v6, Ljava/nio/charset/StandardCharsets;->UTF_8:Ljava/nio/charset/Charset;

    invoke-direct {v5, v3, v6}, Ljava/lang/String;-><init>([BLjava/nio/charset/Charset;)V

    invoke-direct {v4, v5}, Lorg/json/JSONObject;-><init>(Ljava/lang/String;)V

    new-instance v3, Ljava/lang/String;

    aget-object v0, v0, v14

    invoke-direct {v3, v0, v6}, Ljava/lang/String;-><init>([BLjava/nio/charset/Charset;)V

    monitor-exit v2

    return-object v3

    :catchall_1
    move-exception v0

    new-instance v3, Ljava/lang/IllegalStateException;

    invoke-virtual {v0}, Ljava/lang/Throwable;->getMessage()Ljava/lang/String;

    move-result-object v4

    if-nez v4, :cond_2

    const-string v0, "Local generation failed"

    goto :goto_2

    :cond_2
    invoke-virtual {v0}, Ljava/lang/Throwable;->getMessage()Ljava/lang/String;

    move-result-object v0

    :goto_2
    invoke-direct {v3, v0}, Ljava/lang/IllegalStateException;-><init>(Ljava/lang/String;)V

    throw v3

    :cond_3
    new-instance v0, Ljava/lang/IllegalStateException;

    const-string v3, "No local model loaded"

    invoke-direct {v0, v3}, Ljava/lang/IllegalStateException;-><init>(Ljava/lang/String;)V

    throw v0

    :goto_3
    monitor-exit v2
    :try_end_2
    .catchall {:try_start_2 .. :try_end_2} :catchall_0

    throw v0
.end method

.method public final heatReason()Ljava/lang/String;
    .locals 3

    iget-object v0, p0, Lcom/meridian/shell/llm/b;->c:Ljava/lang/String;

    if-eqz v0, :cond_0

    const/4 v1, 0x0

    iput-object v1, p0, Lcom/meridian/shell/llm/b;->c:Ljava/lang/String;

    return-object v0

    :cond_0
    new-instance v0, La/n;

    iget-object v1, p0, Lcom/meridian/shell/llm/b;->b:La/i;

    invoke-virtual {v1}, La/i;->c()F

    move-result v1

    iget-object v2, p0, Lcom/meridian/shell/llm/b;->a:Landroid/content/Context;

    invoke-direct {v0, v2, v1}, La/n;-><init>(Landroid/content/Context;F)V

    invoke-virtual {v0}, La/n;->a()Ljava/lang/String;

    move-result-object v0

    return-object v0
.end method

.method public final prepare(Lorg/json/JSONObject;Lcom/meridian/shell/agent/AgentEvents;)Ljava/lang/String;
    .locals 11

    iget-object p1, p0, Lcom/meridian/shell/llm/b;->b:La/i;

    invoke-virtual {p1}, La/i;->h()Ljava/lang/String;

    move-result-object p1

    invoke-virtual {p1}, Ljava/lang/String;->isEmpty()Z

    move-result p2

    if-nez p2, :cond_c

    sget-object p2, Lcom/meridian/shell/llm/a;->f:Lcom/meridian/shell/llm/a;

    iget-object v0, p0, Lcom/meridian/shell/llm/b;->a:Landroid/content/Context;

    iget-object v1, p0, Lcom/meridian/shell/llm/b;->b:La/i;

    invoke-virtual {v1}, La/i;->e()I

    move-result v1

    iget-object v2, p0, Lcom/meridian/shell/llm/b;->b:La/i;

    invoke-virtual {v2}, La/i;->f()I

    move-result v2

    invoke-virtual {p2}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    const-string v3, "/proc/self/fd/"

    const-string v4, "Local engine unavailable: "

    new-instance v5, Ljava/lang/StringBuilder;

    invoke-direct {v5}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v5, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string v6, "|"

    invoke-virtual {v5, v6}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v5, v1}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string v6, "|"

    invoke-virtual {v5, v6}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v5, v2}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    invoke-virtual {v5}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v5

    iget-object v6, p2, Lcom/meridian/shell/llm/a;->a:Ljava/lang/Object;

    monitor-enter v6

    :try_start_0
    iget-wide v7, p2, Lcom/meridian/shell/llm/a;->b:J

    const-wide/16 v9, 0x0

    cmp-long v7, v7, v9

    if-eqz v7, :cond_0

    iget-object v7, p2, Lcom/meridian/shell/llm/a;->c:Ljava/lang/String;

    invoke-virtual {v5, v7}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v7

    if-eqz v7, :cond_0

    monitor-exit v6

    goto/16 :goto_2

    :catchall_0
    move-exception p1

    goto/16 :goto_4

    :cond_0
    iget-wide v7, p2, Lcom/meridian/shell/llm/a;->b:J

    cmp-long v7, v7, v9

    if-eqz v7, :cond_1

    iget-wide v7, p2, Lcom/meridian/shell/llm/a;->b:J

    invoke-static {v7, v8}, Lcom/meridian/shell/llm/LlamaNative;->nativeFree(J)V

    iput-wide v9, p2, Lcom/meridian/shell/llm/a;->b:J

    :cond_1
    const-string v7, ""

    iput-object v7, p2, Lcom/meridian/shell/llm/a;->c:Ljava/lang/String;

    iput-object v7, p2, Lcom/meridian/shell/llm/a;->d:Ljava/lang/String;

    iget-object v7, p2, Lcom/meridian/shell/llm/a;->e:Landroid/os/ParcelFileDescriptor;
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    const/4 v8, 0x0

    if-eqz v7, :cond_2

    :try_start_1
    invoke-virtual {v7}, Landroid/os/ParcelFileDescriptor;->close()V
    :try_end_1
    .catch Ljava/lang/Exception; {:try_start_1 .. :try_end_1} :catch_0
    .catchall {:try_start_1 .. :try_end_1} :catchall_0

    :catch_0
    :try_start_2
    iput-object v8, p2, Lcom/meridian/shell/llm/a;->e:Landroid/os/ParcelFileDescriptor;

    :cond_2
    invoke-static {v0}, Lcom/meridian/shell/llm/a;->a(Landroid/content/Context;)Ljava/lang/String;

    move-result-object v7

    if-nez v7, :cond_b

    const-string v4, "file:"

    invoke-virtual {p1, v4}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v4

    if-eqz v4, :cond_4

    new-instance v0, Ljava/io/File;

    const/4 v3, 0x5

    invoke-virtual {p1, v3}, Ljava/lang/String;->substring(I)Ljava/lang/String;

    move-result-object p1

    invoke-direct {v0, p1}, Ljava/io/File;-><init>(Ljava/lang/String;)V

    invoke-virtual {v0}, Ljava/io/File;->canRead()Z

    move-result p1

    if-eqz p1, :cond_3

    invoke-virtual {v0}, Ljava/io/File;->getAbsolutePath()Ljava/lang/String;

    move-result-object p1

    goto :goto_0

    :cond_3
    new-instance p1, Ljava/lang/IllegalStateException;

    const-string p2, "Model file is missing; pick or download a model again"

    invoke-direct {p1, p2}, Ljava/lang/IllegalStateException;-><init>(Ljava/lang/String;)V

    throw p1

    :cond_4
    const-string v4, "content:"

    invoke-virtual {p1, v4}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v4

    if-eqz v4, :cond_a

    invoke-virtual {v0}, Landroid/content/Context;->getContentResolver()Landroid/content/ContentResolver;

    move-result-object v0

    invoke-static {p1}, Landroid/net/Uri;->parse(Ljava/lang/String;)Landroid/net/Uri;

    move-result-object p1

    const-string v4, "r"

    invoke-virtual {v0, p1, v4}, Landroid/content/ContentResolver;->openFileDescriptor(Landroid/net/Uri;Ljava/lang/String;)Landroid/os/ParcelFileDescriptor;

    move-result-object p1

    iput-object p1, p2, Lcom/meridian/shell/llm/a;->e:Landroid/os/ParcelFileDescriptor;

    if-eqz p1, :cond_9

    new-instance p1, Ljava/lang/StringBuilder;

    invoke-direct {p1, v3}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    iget-object v0, p2, Lcom/meridian/shell/llm/a;->e:Landroid/os/ParcelFileDescriptor;

    invoke-virtual {v0}, Landroid/os/ParcelFileDescriptor;->getFd()I

    move-result v0

    invoke-virtual {p1, v0}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    invoke-virtual {p1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p1
    :try_end_2
    .catchall {:try_start_2 .. :try_end_2} :catchall_0

    :goto_0
    :try_start_3
    sget-object v0, Ljava/nio/charset/StandardCharsets;->UTF_8:Ljava/nio/charset/Charset;

    invoke-virtual {p1, v0}, Ljava/lang/String;->getBytes(Ljava/nio/charset/Charset;)[B

    move-result-object p1

    invoke-static {p1, v1, v2}, Lcom/meridian/shell/llm/LlamaNative;->nativeLoad([BII)J

    move-result-wide v1

    iput-wide v1, p2, Lcom/meridian/shell/llm/a;->b:J
    :try_end_3
    .catchall {:try_start_3 .. :try_end_3} :catchall_1

    :try_start_4
    iput-object v5, p2, Lcom/meridian/shell/llm/a;->c:Ljava/lang/String;

    iget-wide v1, p2, Lcom/meridian/shell/llm/a;->b:J

    invoke-static {v1, v2}, Lcom/meridian/shell/llm/LlamaNative;->nativeDescribe(J)[B

    move-result-object p1

    if-nez p1, :cond_5

    const-string p1, ""

    goto :goto_1

    :cond_5
    new-instance v1, Ljava/lang/String;

    invoke-direct {v1, p1, v0}, Ljava/lang/String;-><init>([BLjava/nio/charset/Charset;)V

    move-object p1, v1

    :goto_1
    iput-object p1, p2, Lcom/meridian/shell/llm/a;->d:Ljava/lang/String;

    monitor-exit v6
    :try_end_4
    .catchall {:try_start_4 .. :try_end_4} :catchall_0

    :goto_2
    iget-object p1, p2, Lcom/meridian/shell/llm/a;->d:Ljava/lang/String;

    invoke-virtual {p1}, Ljava/lang/String;->isEmpty()Z

    move-result p2

    if-eqz p2, :cond_6

    iget-object p1, p0, Lcom/meridian/shell/llm/b;->b:La/i;

    const-string p2, "sourceName"

    const-string v0, ""

    iget-object p1, p1, La/i;->a:Landroid/content/SharedPreferences;

    invoke-interface {p1, p2, v0}, Landroid/content/SharedPreferences;->getString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object p1

    :cond_6
    return-object p1

    :catchall_1
    move-exception p1

    :try_start_5
    iget-object v0, p2, Lcom/meridian/shell/llm/a;->e:Landroid/os/ParcelFileDescriptor;
    :try_end_5
    .catchall {:try_start_5 .. :try_end_5} :catchall_0

    if-eqz v0, :cond_7

    :try_start_6
    invoke-virtual {v0}, Landroid/os/ParcelFileDescriptor;->close()V
    :try_end_6
    .catch Ljava/lang/Exception; {:try_start_6 .. :try_end_6} :catch_1
    .catchall {:try_start_6 .. :try_end_6} :catchall_0

    :catch_1
    :try_start_7
    iput-object v8, p2, Lcom/meridian/shell/llm/a;->e:Landroid/os/ParcelFileDescriptor;

    :cond_7
    new-instance p2, Ljava/lang/IllegalStateException;

    invoke-virtual {p1}, Ljava/lang/Throwable;->getMessage()Ljava/lang/String;

    move-result-object v0

    if-nez v0, :cond_8

    const-string p1, "Model load failed"

    goto :goto_3

    :cond_8
    invoke-virtual {p1}, Ljava/lang/Throwable;->getMessage()Ljava/lang/String;

    move-result-object p1

    :goto_3
    invoke-direct {p2, p1}, Ljava/lang/IllegalStateException;-><init>(Ljava/lang/String;)V

    throw p2

    :cond_9
    new-instance p1, Ljava/lang/IllegalStateException;

    const-string p2, "Cannot open the picked model file"

    invoke-direct {p1, p2}, Ljava/lang/IllegalStateException;-><init>(Ljava/lang/String;)V

    throw p1

    :cond_a
    new-instance p1, Ljava/lang/IllegalStateException;

    const-string p2, "No local model selected"

    invoke-direct {p1, p2}, Ljava/lang/IllegalStateException;-><init>(Ljava/lang/String;)V

    throw p1

    :cond_b
    new-instance p1, Ljava/lang/IllegalStateException;

    invoke-virtual {v4, v7}, Ljava/lang/String;->concat(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p2

    invoke-direct {p1, p2}, Ljava/lang/IllegalStateException;-><init>(Ljava/lang/String;)V

    throw p1

    :goto_4
    monitor-exit v6
    :try_end_7
    .catchall {:try_start_7 .. :try_end_7} :catchall_0

    throw p1

    :cond_c
    new-instance p1, Ljava/lang/IllegalStateException;

    const-string p2, "No local model yet. Open Settings \u2192 Local model to pick a GGUF file or download one."

    invoke-direct {p1, p2}, Ljava/lang/IllegalStateException;-><init>(Ljava/lang/String;)V

    throw p1
.end method
