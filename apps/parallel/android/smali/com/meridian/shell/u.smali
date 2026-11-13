.class public final Lcom/meridian/shell/u;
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

    iput p3, p0, Lcom/meridian/shell/u;->a:I

    iput-object p1, p0, Lcom/meridian/shell/u;->c:Ljava/lang/Object;

    iput-object p2, p0, Lcom/meridian/shell/u;->b:Ljava/lang/Object;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final run()V
    .locals 17

    move-object/from16 v1, p0

    iget v0, v1, Lcom/meridian/shell/u;->a:I

    packed-switch v0, :pswitch_data_0

    iget-object v0, v1, Lcom/meridian/shell/u;->c:Ljava/lang/Object;

    check-cast v0, Lcom/meridian/shell/MainActivity;

    iget-object v0, v0, Lcom/meridian/shell/MainActivity;->c:Landroid/webkit/WebView;

    if-eqz v0, :cond_0

    iget-object v2, v1, Lcom/meridian/shell/u;->b:Ljava/lang/Object;

    check-cast v2, Ljava/lang/String;

    const/4 v3, 0x0

    invoke-virtual {v0, v2, v3}, Landroid/webkit/WebView;->evaluateJavascript(Ljava/lang/String;Landroid/webkit/ValueCallback;)V

    :cond_0
    return-void

    :pswitch_0
    iget-object v0, v1, Lcom/meridian/shell/u;->c:Ljava/lang/Object;

    check-cast v0, Lcom/meridian/shell/w;

    iget-object v0, v0, Lcom/meridian/shell/w;->c:Lcom/meridian/shell/MainActivity;

    sget-object v2, Lcom/meridian/shell/MainActivity;->u:Ljava/lang/Object;

    iget-object v2, v1, Lcom/meridian/shell/u;->b:Ljava/lang/Object;

    check-cast v2, Ljava/lang/String;

    invoke-virtual {v0, v2}, Lcom/meridian/shell/MainActivity;->y(Ljava/lang/String;)V

    return-void

    :pswitch_1
    iget-object v0, v1, Lcom/meridian/shell/u;->c:Ljava/lang/Object;

    check-cast v0, Lcom/meridian/shell/MainActivity;

    iget-object v2, v1, Lcom/meridian/shell/u;->b:Ljava/lang/Object;

    check-cast v2, Ljava/net/ServerSocket;

    sget-object v3, Lcom/meridian/shell/MainActivity;->u:Ljava/lang/Object;

    invoke-virtual {v0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    const-string v0, "ok"

    new-instance v3, Ljava/lang/StringBuilder;

    invoke-direct {v3}, Ljava/lang/StringBuilder;-><init>()V

    const/4 v4, 0x0

    const-wide/16 v5, 0x0

    move v7, v4

    :catch_0
    :goto_0
    :try_start_0
    sget-object v8, Lcom/meridian/shell/MainActivity;->A:Ljava/net/ServerSocket;

    if-ne v8, v2, :cond_6

    invoke-virtual {v2}, Ljava/net/ServerSocket;->isClosed()Z

    move-result v8

    if-nez v8, :cond_6

    invoke-virtual {v2}, Ljava/net/ServerSocket;->accept()Ljava/net/Socket;

    move-result-object v8
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_4

    :try_start_1
    new-instance v9, Ljava/io/BufferedReader;

    new-instance v10, Ljava/io/InputStreamReader;

    invoke-virtual {v8}, Ljava/net/Socket;->getInputStream()Ljava/io/InputStream;

    move-result-object v11

    sget-object v12, Ljava/nio/charset/StandardCharsets;->UTF_8:Ljava/nio/charset/Charset;

    invoke-direct {v10, v11, v12}, Ljava/io/InputStreamReader;-><init>(Ljava/io/InputStream;Ljava/nio/charset/Charset;)V

    invoke-direct {v9, v10}, Ljava/io/BufferedReader;-><init>(Ljava/io/Reader;)V

    invoke-virtual {v9}, Ljava/io/BufferedReader;->readLine()Ljava/lang/String;

    move-result-object v10

    if-eqz v10, :cond_5

    sget-object v11, Lcom/meridian/shell/MainActivity;->B:Ljava/lang/String;

    invoke-virtual {v10, v11}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v10

    if-nez v10, :cond_1

    goto :goto_2

    :cond_1
    const/4 v10, 0x1

    sput-boolean v10, Lcom/meridian/shell/MainActivity;->C:Z

    sget-object v11, Lcom/meridian/shell/MainActivity;->D:Ljava/lang/String;

    invoke-virtual {v0, v11}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v11

    if-nez v11, :cond_2

    sput-object v0, Lcom/meridian/shell/MainActivity;->D:Ljava/lang/String;

    goto :goto_1

    :catchall_0
    move-exception v0

    goto :goto_3

    :cond_2
    :goto_1
    invoke-virtual {v9}, Ljava/io/BufferedReader;->readLine()Ljava/lang/String;

    move-result-object v11

    if-eqz v11, :cond_4

    invoke-virtual {v3, v11}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const/16 v11, 0xa

    invoke-virtual {v3, v11}, Ljava/lang/StringBuilder;->append(C)Ljava/lang/StringBuilder;

    invoke-virtual {v3}, Ljava/lang/StringBuilder;->length()I

    move-result v11

    const/16 v12, 0x5dc0

    if-le v11, v12, :cond_3

    invoke-virtual {v3}, Ljava/lang/StringBuilder;->length()I

    move-result v11

    add-int/lit16 v11, v11, -0x5da0

    invoke-virtual {v3, v4, v11}, Ljava/lang/StringBuilder;->delete(II)Ljava/lang/StringBuilder;

    move v7, v10

    :cond_3
    invoke-static {}, Landroid/os/SystemClock;->uptimeMillis()J

    move-result-wide v11
    :try_end_1
    .catch Ljava/lang/Exception; {:try_start_1 .. :try_end_1} :catch_2
    .catchall {:try_start_1 .. :try_end_1} :catchall_0

    sub-long v13, v11, v5

    const-wide/16 v15, 0xfa

    cmp-long v13, v13, v15

    if-ltz v13, :cond_2

    :try_start_2
    invoke-static {v3, v7}, Lcom/meridian/shell/MainActivity;->B(Ljava/lang/StringBuilder;Z)V
    :try_end_2
    .catch Ljava/lang/Exception; {:try_start_2 .. :try_end_2} :catch_1
    .catchall {:try_start_2 .. :try_end_2} :catchall_0

    move-wide v5, v11

    goto :goto_1

    :catch_1
    move-wide v5, v11

    goto :goto_2

    :cond_4
    :try_start_3
    invoke-static {v3, v7}, Lcom/meridian/shell/MainActivity;->B(Ljava/lang/StringBuilder;Z)V
    :try_end_3
    .catch Ljava/lang/Exception; {:try_start_3 .. :try_end_3} :catch_2
    .catchall {:try_start_3 .. :try_end_3} :catchall_0

    :catch_2
    :cond_5
    :goto_2
    :try_start_4
    invoke-virtual {v8}, Ljava/net/Socket;->close()V
    :try_end_4
    .catch Ljava/lang/Exception; {:try_start_4 .. :try_end_4} :catch_0

    goto :goto_0

    :goto_3
    :try_start_5
    invoke-virtual {v8}, Ljava/net/Socket;->close()V
    :try_end_5
    .catch Ljava/lang/Exception; {:try_start_5 .. :try_end_5} :catch_3

    :catch_3
    :try_start_6
    throw v0
    :try_end_6
    .catch Ljava/lang/Exception; {:try_start_6 .. :try_end_6} :catch_4

    :catch_4
    :cond_6
    return-void

    :pswitch_data_0
    .packed-switch 0x0
        :pswitch_1
        :pswitch_0
    .end packed-switch
.end method
