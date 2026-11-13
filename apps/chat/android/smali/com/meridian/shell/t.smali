.class public final Lcom/meridian/shell/t;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Ljava/lang/Runnable;


# instance fields
.field public final synthetic a:I

.field public final synthetic b:Ljava/lang/Object;

.field public final synthetic c:Ljava/lang/Object;


# direct methods
.method public synthetic constructor <init>(Ljava/lang/Object;Ljava/lang/Object;I)V
    .locals 0

    iput p3, p0, Lcom/meridian/shell/t;->a:I

    iput-object p1, p0, Lcom/meridian/shell/t;->b:Ljava/lang/Object;

    iput-object p2, p0, Lcom/meridian/shell/t;->c:Ljava/lang/Object;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final run()V
    .locals 17

    move-object/from16 v1, p0

    const-string v2, "ok"

    const/4 v3, 0x1

    const/4 v4, 0x0

    iget v0, v1, Lcom/meridian/shell/t;->a:I

    packed-switch v0, :pswitch_data_0

    iget-object v0, v1, Lcom/meridian/shell/t;->b:Ljava/lang/Object;

    check-cast v0, Lcom/meridian/shell/w;

    iget-object v0, v0, Lcom/meridian/shell/w;->c:Lcom/meridian/shell/MainActivity;

    sget-object v2, Lcom/meridian/shell/MainActivity;->C:Ljava/lang/Object;

    iget-object v2, v1, Lcom/meridian/shell/t;->c:Ljava/lang/Object;

    check-cast v2, Ljava/lang/String;

    invoke-virtual {v0, v2}, Lcom/meridian/shell/MainActivity;->D(Ljava/lang/String;)V

    return-void

    :pswitch_0
    iget-object v0, v1, Lcom/meridian/shell/t;->c:Ljava/lang/Object;

    move-object v5, v0

    check-cast v5, Landroid/net/Uri;

    iget-object v0, v1, Lcom/meridian/shell/t;->b:Ljava/lang/Object;

    move-object v6, v0

    check-cast v6, Lcom/meridian/shell/MainActivity;

    const-string v7, "model.gguf"

    const-wide/16 v8, -0x1

    :try_start_0
    invoke-virtual {v6}, Landroid/content/Context;->getContentResolver()Landroid/content/ContentResolver;

    move-result-object v10

    iget-object v0, v1, Lcom/meridian/shell/t;->c:Ljava/lang/Object;

    move-object v11, v0

    check-cast v11, Landroid/net/Uri;

    const/4 v14, 0x0

    const/4 v15, 0x0

    const/4 v12, 0x0

    const/4 v13, 0x0

    invoke-virtual/range {v10 .. v15}, Landroid/content/ContentResolver;->query(Landroid/net/Uri;[Ljava/lang/String;Ljava/lang/String;[Ljava/lang/String;Ljava/lang/String;)Landroid/database/Cursor;

    move-result-object v10
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    if-eqz v10, :cond_1

    :try_start_1
    invoke-interface {v10}, Landroid/database/Cursor;->moveToFirst()Z

    move-result v0

    if-eqz v0, :cond_1

    const-string v0, "_display_name"

    invoke-interface {v10, v0}, Landroid/database/Cursor;->getColumnIndex(Ljava/lang/String;)I

    move-result v0

    const-string v11, "_size"

    invoke-interface {v10, v11}, Landroid/database/Cursor;->getColumnIndex(Ljava/lang/String;)I

    move-result v11

    if-ltz v0, :cond_0

    invoke-interface {v10, v0}, Landroid/database/Cursor;->getString(I)Ljava/lang/String;

    move-result-object v7

    goto :goto_0

    :catchall_0
    move-exception v0

    move-object v11, v0

    goto :goto_1

    :cond_0
    :goto_0
    if-ltz v11, :cond_1

    invoke-interface {v10, v11}, Landroid/database/Cursor;->isNull(I)Z

    move-result v0

    if-nez v0, :cond_1

    invoke-interface {v10, v11}, Landroid/database/Cursor;->getLong(I)J

    move-result-wide v8
    :try_end_1
    .catchall {:try_start_1 .. :try_end_1} :catchall_0

    goto :goto_3

    :goto_1
    :try_start_2
    invoke-interface {v10}, Landroid/database/Cursor;->close()V
    :try_end_2
    .catchall {:try_start_2 .. :try_end_2} :catchall_1

    goto :goto_2

    :catchall_1
    move-exception v0

    move-object v10, v0

    :try_start_3
    invoke-virtual {v11, v10}, Ljava/lang/Throwable;->addSuppressed(Ljava/lang/Throwable;)V

    :goto_2
    throw v11

    :cond_1
    :goto_3
    if-eqz v10, :cond_2

    invoke-interface {v10}, Landroid/database/Cursor;->close()V
    :try_end_3
    .catch Ljava/lang/Exception; {:try_start_3 .. :try_end_3} :catch_0

    :catch_0
    :cond_2
    move-object v13, v7

    const/4 v7, 0x4

    new-array v10, v7, [B

    :try_start_4
    invoke-virtual {v6}, Landroid/content/Context;->getContentResolver()Landroid/content/ContentResolver;

    move-result-object v0

    invoke-virtual {v0, v5}, Landroid/content/ContentResolver;->openInputStream(Landroid/net/Uri;)Ljava/io/InputStream;

    move-result-object v11
    :try_end_4
    .catch Ljava/lang/Exception; {:try_start_4 .. :try_end_4} :catch_1

    if-eqz v11, :cond_3

    :try_start_5
    invoke-virtual {v11, v10}, Ljava/io/InputStream;->read([B)I

    move-result v0
    :try_end_5
    .catchall {:try_start_5 .. :try_end_5} :catchall_2

    goto :goto_5

    :catchall_2
    move-exception v0

    move-object v12, v0

    :try_start_6
    invoke-virtual {v11}, Ljava/io/InputStream;->close()V
    :try_end_6
    .catchall {:try_start_6 .. :try_end_6} :catchall_3

    goto :goto_4

    :catchall_3
    move-exception v0

    move-object v11, v0

    :try_start_7
    invoke-virtual {v12, v11}, Ljava/lang/Throwable;->addSuppressed(Ljava/lang/Throwable;)V

    :goto_4
    throw v12
    :try_end_7
    .catch Ljava/lang/Exception; {:try_start_7 .. :try_end_7} :catch_1

    :catch_1
    move v0, v4

    goto :goto_6

    :cond_3
    move v0, v4

    :goto_5
    if-eqz v11, :cond_4

    :try_start_8
    invoke-virtual {v11}, Ljava/io/InputStream;->close()V
    :try_end_8
    .catch Ljava/lang/Exception; {:try_start_8 .. :try_end_8} :catch_2

    :catch_2
    :cond_4
    :goto_6
    const-string v15, "local-picked"

    if-ne v0, v7, :cond_5

    aget-byte v0, v10, v4

    const/16 v4, 0x47

    if-ne v0, v4, :cond_5

    aget-byte v0, v10, v3

    if-ne v0, v4, :cond_5

    const/4 v0, 0x2

    aget-byte v0, v10, v0

    const/16 v4, 0x55

    if-ne v0, v4, :cond_5

    const/4 v0, 0x3

    aget-byte v0, v10, v0

    const/16 v4, 0x46

    if-eq v0, v4, :cond_6

    :cond_5
    move-object v3, v15

    goto :goto_7

    :cond_6
    :try_start_9
    invoke-virtual {v6}, Landroid/content/Context;->getContentResolver()Landroid/content/ContentResolver;

    move-result-object v0

    invoke-virtual {v0, v5, v3}, Landroid/content/ContentResolver;->takePersistableUriPermission(Landroid/net/Uri;I)V
    :try_end_9
    .catch Ljava/lang/Exception; {:try_start_9 .. :try_end_9} :catch_3

    :catch_3
    sget-object v0, Lcom/meridian/shell/llm/a;->f:Lcom/meridian/shell/llm/a;

    invoke-virtual {v0}, Lcom/meridian/shell/llm/a;->b()V

    sget-object v0, Lcom/meridian/shell/MainActivity;->C:Ljava/lang/Object;

    invoke-virtual {v6}, Lcom/meridian/shell/MainActivity;->A()La/i;

    move-result-object v0

    invoke-virtual {v5}, Landroid/net/Uri;->toString()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v0, v2, v13}, La/i;->g(Ljava/lang/String;Ljava/lang/String;)V

    sget-object v11, Ljava/lang/Boolean;->TRUE:Ljava/lang/Boolean;

    invoke-static {v8, v9}, Ljava/lang/Long;->valueOf(J)Ljava/lang/Long;

    move-result-object v0

    const-string v10, "ok"

    const-string v12, "name"

    const-string v14, "bytes"

    move-object v3, v15

    move-object v15, v0

    filled-new-array/range {v10 .. v15}, [Ljava/lang/Object;

    move-result-object v0

    invoke-virtual {v6, v3, v0}, Lcom/meridian/shell/MainActivity;->t(Ljava/lang/String;[Ljava/lang/Object;)V

    goto :goto_8

    :goto_7
    sget-object v0, Ljava/lang/Boolean;->FALSE:Ljava/lang/Boolean;

    const-string v4, "message"

    const-string v5, "That file is not a GGUF model."

    filled-new-array {v2, v0, v4, v5}, [Ljava/lang/Object;

    move-result-object v0

    sget-object v2, Lcom/meridian/shell/MainActivity;->C:Ljava/lang/Object;

    invoke-virtual {v6, v3, v0}, Lcom/meridian/shell/MainActivity;->t(Ljava/lang/String;[Ljava/lang/Object;)V

    :goto_8
    return-void

    :pswitch_1
    iget-object v0, v1, Lcom/meridian/shell/t;->b:Ljava/lang/Object;

    check-cast v0, Lcom/meridian/shell/MainActivity;

    iget-object v5, v1, Lcom/meridian/shell/t;->c:Ljava/lang/Object;

    check-cast v5, Ljava/net/ServerSocket;

    sget-object v6, Lcom/meridian/shell/MainActivity;->C:Ljava/lang/Object;

    invoke-virtual {v0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    new-instance v0, Ljava/lang/StringBuilder;

    invoke-direct {v0}, Ljava/lang/StringBuilder;-><init>()V

    const-wide/16 v6, 0x0

    move v8, v4

    :catch_4
    :goto_9
    :try_start_a
    sget-object v9, Lcom/meridian/shell/MainActivity;->I:Ljava/net/ServerSocket;

    if-ne v9, v5, :cond_c

    invoke-virtual {v5}, Ljava/net/ServerSocket;->isClosed()Z

    move-result v9

    if-nez v9, :cond_c

    invoke-virtual {v5}, Ljava/net/ServerSocket;->accept()Ljava/net/Socket;

    move-result-object v9
    :try_end_a
    .catch Ljava/lang/Exception; {:try_start_a .. :try_end_a} :catch_8

    :try_start_b
    new-instance v10, Ljava/io/BufferedReader;

    new-instance v11, Ljava/io/InputStreamReader;

    invoke-virtual {v9}, Ljava/net/Socket;->getInputStream()Ljava/io/InputStream;

    move-result-object v12

    sget-object v13, Ljava/nio/charset/StandardCharsets;->UTF_8:Ljava/nio/charset/Charset;

    invoke-direct {v11, v12, v13}, Ljava/io/InputStreamReader;-><init>(Ljava/io/InputStream;Ljava/nio/charset/Charset;)V

    invoke-direct {v10, v11}, Ljava/io/BufferedReader;-><init>(Ljava/io/Reader;)V

    invoke-virtual {v10}, Ljava/io/BufferedReader;->readLine()Ljava/lang/String;

    move-result-object v11

    if-eqz v11, :cond_b

    sget-object v12, Lcom/meridian/shell/MainActivity;->J:Ljava/lang/String;

    invoke-virtual {v11, v12}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v11

    if-nez v11, :cond_7

    goto :goto_b

    :cond_7
    sput-boolean v3, Lcom/meridian/shell/MainActivity;->K:Z

    sget-object v11, Lcom/meridian/shell/MainActivity;->L:Ljava/lang/String;

    invoke-virtual {v2, v11}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v11

    if-nez v11, :cond_8

    sput-object v2, Lcom/meridian/shell/MainActivity;->L:Ljava/lang/String;

    goto :goto_a

    :catchall_4
    move-exception v0

    goto :goto_c

    :cond_8
    :goto_a
    invoke-virtual {v10}, Ljava/io/BufferedReader;->readLine()Ljava/lang/String;

    move-result-object v11

    if-eqz v11, :cond_a

    invoke-virtual {v0, v11}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const/16 v11, 0xa

    invoke-virtual {v0, v11}, Ljava/lang/StringBuilder;->append(C)Ljava/lang/StringBuilder;

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->length()I

    move-result v11

    const/16 v12, 0x5dc0

    if-le v11, v12, :cond_9

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->length()I

    move-result v11

    add-int/lit16 v11, v11, -0x5da0

    invoke-virtual {v0, v4, v11}, Ljava/lang/StringBuilder;->delete(II)Ljava/lang/StringBuilder;

    move v8, v3

    :cond_9
    invoke-static {}, Landroid/os/SystemClock;->uptimeMillis()J

    move-result-wide v11
    :try_end_b
    .catch Ljava/lang/Exception; {:try_start_b .. :try_end_b} :catch_6
    .catchall {:try_start_b .. :try_end_b} :catchall_4

    sub-long v13, v11, v6

    const-wide/16 v15, 0xfa

    cmp-long v13, v13, v15

    if-ltz v13, :cond_8

    :try_start_c
    invoke-static {v0, v8}, Lcom/meridian/shell/MainActivity;->G(Ljava/lang/StringBuilder;Z)V
    :try_end_c
    .catch Ljava/lang/Exception; {:try_start_c .. :try_end_c} :catch_5
    .catchall {:try_start_c .. :try_end_c} :catchall_4

    move-wide v6, v11

    goto :goto_a

    :catch_5
    move-wide v6, v11

    goto :goto_b

    :cond_a
    :try_start_d
    invoke-static {v0, v8}, Lcom/meridian/shell/MainActivity;->G(Ljava/lang/StringBuilder;Z)V
    :try_end_d
    .catch Ljava/lang/Exception; {:try_start_d .. :try_end_d} :catch_6
    .catchall {:try_start_d .. :try_end_d} :catchall_4

    :catch_6
    :cond_b
    :goto_b
    :try_start_e
    invoke-virtual {v9}, Ljava/net/Socket;->close()V
    :try_end_e
    .catch Ljava/lang/Exception; {:try_start_e .. :try_end_e} :catch_4

    goto :goto_9

    :goto_c
    :try_start_f
    invoke-virtual {v9}, Ljava/net/Socket;->close()V
    :try_end_f
    .catch Ljava/lang/Exception; {:try_start_f .. :try_end_f} :catch_7

    :catch_7
    :try_start_10
    throw v0
    :try_end_10
    .catch Ljava/lang/Exception; {:try_start_10 .. :try_end_10} :catch_8

    :catch_8
    :cond_c
    return-void

    :pswitch_data_0
    .packed-switch 0x0
        :pswitch_1
        :pswitch_0
    .end packed-switch
.end method
