.class public final Lcom/meridian/shell/l;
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

    iput p3, p0, Lcom/meridian/shell/l;->a:I

    iput-object p1, p0, Lcom/meridian/shell/l;->c:Ljava/lang/Object;

    iput-object p2, p0, Lcom/meridian/shell/l;->b:Ljava/lang/Object;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final run()V
    .locals 17

    move-object/from16 v1, p0

    const/16 v0, 0xc

    const/4 v2, 0x1

    const/4 v3, 0x0

    const/4 v4, 0x0

    iget v5, v1, Lcom/meridian/shell/l;->a:I

    packed-switch v5, :pswitch_data_0

    iget-object v0, v1, Lcom/meridian/shell/l;->c:Ljava/lang/Object;

    check-cast v0, Lcom/meridian/shell/MainActivity;

    iget-object v0, v0, Lcom/meridian/shell/MainActivity;->b:Landroid/webkit/WebView;

    if-eqz v0, :cond_0

    iget-object v2, v1, Lcom/meridian/shell/l;->b:Ljava/lang/Object;

    check-cast v2, Ljava/lang/String;

    invoke-virtual {v0, v2, v4}, Landroid/webkit/WebView;->evaluateJavascript(Ljava/lang/String;Landroid/webkit/ValueCallback;)V

    :cond_0
    return-void

    :pswitch_0
    iget-object v0, v1, Lcom/meridian/shell/l;->c:Ljava/lang/Object;

    check-cast v0, Lcom/meridian/shell/z;

    iget-object v0, v0, Lcom/meridian/shell/z;->c:Lcom/meridian/shell/MainActivity;

    iget-object v0, v0, Lcom/meridian/shell/MainActivity;->b:Landroid/webkit/WebView;

    if-eqz v0, :cond_1

    new-instance v2, Ljava/lang/StringBuilder;

    const-string v3, "window.onBenchSaved&&window.onBenchSaved("

    invoke-direct {v2, v3}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    iget-object v3, v1, Lcom/meridian/shell/l;->b:Ljava/lang/Object;

    check-cast v3, Ljava/lang/String;

    invoke-static {v3}, Lorg/json/JSONObject;->quote(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v3

    invoke-virtual {v2, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string v3, ")"

    invoke-virtual {v2, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v0, v2, v4}, Landroid/webkit/WebView;->evaluateJavascript(Ljava/lang/String;Landroid/webkit/ValueCallback;)V

    :cond_1
    return-void

    :pswitch_1
    iget-object v0, v1, Lcom/meridian/shell/l;->c:Ljava/lang/Object;

    check-cast v0, Lcom/meridian/shell/MainActivity;

    iget-object v4, v1, Lcom/meridian/shell/l;->b:Ljava/lang/Object;

    check-cast v4, Ljava/net/ServerSocket;

    sget-object v5, Lcom/meridian/shell/MainActivity;->H:Ljava/lang/Object;

    invoke-virtual {v0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    const-string v0, "ok"

    new-instance v5, Ljava/lang/StringBuilder;

    invoke-direct {v5}, Ljava/lang/StringBuilder;-><init>()V

    const-wide/16 v6, 0x0

    move v8, v3

    :catch_0
    :goto_0
    :try_start_0
    sget-object v9, Lcom/meridian/shell/MainActivity;->N:Ljava/net/ServerSocket;

    if-ne v9, v4, :cond_7

    invoke-virtual {v4}, Ljava/net/ServerSocket;->isClosed()Z

    move-result v9

    if-nez v9, :cond_7

    invoke-virtual {v4}, Ljava/net/ServerSocket;->accept()Ljava/net/Socket;

    move-result-object v9
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_4

    :try_start_1
    new-instance v10, Ljava/io/BufferedReader;

    new-instance v11, Ljava/io/InputStreamReader;

    invoke-virtual {v9}, Ljava/net/Socket;->getInputStream()Ljava/io/InputStream;

    move-result-object v12

    sget-object v13, Ljava/nio/charset/StandardCharsets;->UTF_8:Ljava/nio/charset/Charset;

    invoke-direct {v11, v12, v13}, Ljava/io/InputStreamReader;-><init>(Ljava/io/InputStream;Ljava/nio/charset/Charset;)V

    invoke-direct {v10, v11}, Ljava/io/BufferedReader;-><init>(Ljava/io/Reader;)V

    invoke-virtual {v10}, Ljava/io/BufferedReader;->readLine()Ljava/lang/String;

    move-result-object v11

    if-eqz v11, :cond_6

    sget-object v12, Lcom/meridian/shell/MainActivity;->O:Ljava/lang/String;

    invoke-virtual {v11, v12}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v11

    if-nez v11, :cond_2

    goto :goto_2

    :cond_2
    sput-boolean v2, Lcom/meridian/shell/MainActivity;->P:Z

    sget-object v11, Lcom/meridian/shell/MainActivity;->Q:Ljava/lang/String;

    invoke-virtual {v0, v11}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v11

    if-nez v11, :cond_3

    sput-object v0, Lcom/meridian/shell/MainActivity;->Q:Ljava/lang/String;

    goto :goto_1

    :catchall_0
    move-exception v0

    goto :goto_3

    :cond_3
    :goto_1
    invoke-virtual {v10}, Ljava/io/BufferedReader;->readLine()Ljava/lang/String;

    move-result-object v11

    if-eqz v11, :cond_5

    invoke-virtual {v5, v11}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const/16 v11, 0xa

    invoke-virtual {v5, v11}, Ljava/lang/StringBuilder;->append(C)Ljava/lang/StringBuilder;

    invoke-virtual {v5}, Ljava/lang/StringBuilder;->length()I

    move-result v11

    const/16 v12, 0x5dc0

    if-le v11, v12, :cond_4

    invoke-virtual {v5}, Ljava/lang/StringBuilder;->length()I

    move-result v11

    add-int/lit16 v11, v11, -0x5da0

    invoke-virtual {v5, v3, v11}, Ljava/lang/StringBuilder;->delete(II)Ljava/lang/StringBuilder;

    move v8, v2

    :cond_4
    invoke-static {}, Landroid/os/SystemClock;->uptimeMillis()J

    move-result-wide v11
    :try_end_1
    .catch Ljava/lang/Exception; {:try_start_1 .. :try_end_1} :catch_2
    .catchall {:try_start_1 .. :try_end_1} :catchall_0

    sub-long v13, v11, v6

    const-wide/16 v15, 0xfa

    cmp-long v13, v13, v15

    if-ltz v13, :cond_3

    :try_start_2
    invoke-static {v5, v8}, Lcom/meridian/shell/MainActivity;->F(Ljava/lang/StringBuilder;Z)V
    :try_end_2
    .catch Ljava/lang/Exception; {:try_start_2 .. :try_end_2} :catch_1
    .catchall {:try_start_2 .. :try_end_2} :catchall_0

    move-wide v6, v11

    goto :goto_1

    :catch_1
    move-wide v6, v11

    goto :goto_2

    :cond_5
    :try_start_3
    invoke-static {v5, v8}, Lcom/meridian/shell/MainActivity;->F(Ljava/lang/StringBuilder;Z)V
    :try_end_3
    .catch Ljava/lang/Exception; {:try_start_3 .. :try_end_3} :catch_2
    .catchall {:try_start_3 .. :try_end_3} :catchall_0

    :catch_2
    :cond_6
    :goto_2
    :try_start_4
    invoke-virtual {v9}, Ljava/net/Socket;->close()V
    :try_end_4
    .catch Ljava/lang/Exception; {:try_start_4 .. :try_end_4} :catch_0

    goto :goto_0

    :goto_3
    :try_start_5
    invoke-virtual {v9}, Ljava/net/Socket;->close()V
    :try_end_5
    .catch Ljava/lang/Exception; {:try_start_5 .. :try_end_5} :catch_3

    :catch_3
    :try_start_6
    throw v0
    :try_end_6
    .catch Ljava/lang/Exception; {:try_start_6 .. :try_end_6} :catch_4

    :catch_4
    :cond_7
    return-void

    :pswitch_2
    iget-object v5, v1, Lcom/meridian/shell/l;->c:Ljava/lang/Object;

    check-cast v5, Lcom/meridian/shell/m;

    iget-object v6, v5, Lcom/meridian/shell/m;->b:Ljava/lang/Object;

    check-cast v6, Lcom/meridian/shell/GameBubbleService;

    invoke-static {}, Lcom/meridian/shell/b;->a()Z

    move-result v7

    if-eqz v7, :cond_1a

    iget-object v6, v1, Lcom/meridian/shell/l;->b:Ljava/lang/Object;

    check-cast v6, Ljava/lang/String;

    if-eqz v6, :cond_18

    sget-object v7, Lcom/meridian/shell/Y;->b:Ljava/util/regex/Pattern;

    invoke-virtual {v7, v6}, Ljava/util/regex/Pattern;->matcher(Ljava/lang/CharSequence;)Ljava/util/regex/Matcher;

    move-result-object v7

    invoke-virtual {v7}, Ljava/util/regex/Matcher;->matches()Z

    move-result v7

    if-nez v7, :cond_8

    goto/16 :goto_a

    :cond_8
    invoke-static {}, Lcom/meridian/shell/b;->a()Z

    move-result v7

    if-nez v7, :cond_9

    goto/16 :goto_a

    :cond_9
    new-instance v7, Ljava/lang/StringBuilder;

    const-string v8, "dumpsys gfxinfo "

    invoke-direct {v7, v8}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v7, v6}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string v9, " framestats"

    invoke-virtual {v7, v9}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v7}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v7

    const/4 v9, 0x4

    invoke-static {v9, v7}, Lcom/meridian/shell/b;->d(ILjava/lang/String;)Ljava/lang/String;

    move-result-object v7

    if-eqz v7, :cond_b

    invoke-virtual {v7}, Ljava/lang/String;->length()I

    move-result v10

    if-nez v10, :cond_a

    goto :goto_4

    :cond_a
    const-string v10, "---PROFILEDATA---"

    invoke-virtual {v7, v10}, Ljava/lang/String;->indexOf(Ljava/lang/String;)I

    move-result v10

    if-gez v10, :cond_c

    :cond_b
    :goto_4
    move-object v0, v4

    goto/16 :goto_7

    :cond_c
    invoke-virtual {v7, v10}, Ljava/lang/String;->substring(I)Ljava/lang/String;

    move-result-object v7

    const-string v10, "\n"

    invoke-virtual {v7, v10}, Ljava/lang/String;->split(Ljava/lang/String;)[Ljava/lang/String;

    move-result-object v7

    new-instance v10, Ljava/util/ArrayList;

    invoke-direct {v10}, Ljava/util/ArrayList;-><init>()V

    array-length v11, v7

    move v12, v3

    :goto_5
    if-ge v12, v11, :cond_10

    aget-object v13, v7, v12

    const-string v14, "---"

    invoke-virtual {v13, v14}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v14

    if-nez v14, :cond_f

    const-string v14, "Flags"

    invoke-virtual {v13, v14}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v14

    if-eqz v14, :cond_d

    goto :goto_6

    :cond_d
    const-string v14, ","

    invoke-virtual {v13, v14}, Ljava/lang/String;->split(Ljava/lang/String;)[Ljava/lang/String;

    move-result-object v13

    array-length v14, v13

    const/16 v15, 0xd

    if-ge v14, v15, :cond_e

    goto :goto_6

    :cond_e
    :try_start_7
    array-length v14, v13

    sub-int/2addr v14, v2

    invoke-static {v0, v14}, Ljava/lang/Math;->min(II)I

    move-result v14

    aget-object v13, v13, v14

    invoke-virtual {v13}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v13

    invoke-static {v13}, Ljava/lang/Long;->parseLong(Ljava/lang/String;)J

    move-result-wide v13

    const-wide/32 v15, 0xf4240

    cmp-long v15, v13, v15

    if-lez v15, :cond_f

    invoke-static {v13, v14}, Ljava/lang/Long;->valueOf(J)Ljava/lang/Long;

    move-result-object v13

    invoke-virtual {v10, v13}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z
    :try_end_7
    .catch Ljava/lang/Exception; {:try_start_7 .. :try_end_7} :catch_5

    :catch_5
    :cond_f
    :goto_6
    add-int/2addr v12, v2

    goto :goto_5

    :cond_10
    invoke-virtual {v10}, Ljava/util/ArrayList;->size()I

    move-result v0

    if-ge v0, v9, :cond_11

    goto :goto_4

    :cond_11
    invoke-virtual {v10}, Ljava/util/ArrayList;->size()I

    move-result v0

    const/16 v7, 0x78

    invoke-static {v0, v7}, Ljava/lang/Math;->min(II)I

    move-result v0

    invoke-virtual {v10}, Ljava/util/ArrayList;->size()I

    move-result v7

    sub-int/2addr v7, v0

    invoke-virtual {v10, v7}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object v7

    check-cast v7, Ljava/lang/Long;

    invoke-virtual {v7}, Ljava/lang/Long;->longValue()J

    move-result-wide v11

    invoke-virtual {v10}, Ljava/util/ArrayList;->size()I

    move-result v7

    sub-int/2addr v7, v2

    invoke-virtual {v10, v7}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object v7

    check-cast v7, Ljava/lang/Long;

    invoke-virtual {v7}, Ljava/lang/Long;->longValue()J

    move-result-wide v13

    sub-long/2addr v13, v11

    long-to-double v10, v13

    const-wide v12, 0x41cdcd6500000000L    # 1.0E9

    div-double/2addr v10, v12

    const-wide v12, 0x3fa999999999999aL    # 0.05

    cmpg-double v7, v10, v12

    if-gez v7, :cond_12

    goto/16 :goto_4

    :cond_12
    sub-int/2addr v0, v2

    int-to-double v12, v0

    div-double/2addr v12, v10

    invoke-static {v12, v13}, Ljava/lang/Double;->valueOf(D)Ljava/lang/Double;

    move-result-object v0

    :goto_7
    if-eqz v0, :cond_13

    :goto_8
    move-object v4, v0

    goto :goto_a

    :cond_13
    invoke-virtual {v8, v6}, Ljava/lang/String;->concat(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    invoke-static {v9, v0}, Lcom/meridian/shell/b;->d(ILjava/lang/String;)Ljava/lang/String;

    move-result-object v0

    if-nez v0, :cond_15

    :catch_6
    :cond_14
    move-object v0, v4

    goto :goto_9

    :cond_15
    const-string v7, "([0-9]+(?:\\.[0-9]+)?)\\s*frames/s"

    invoke-static {v7}, Ljava/util/regex/Pattern;->compile(Ljava/lang/String;)Ljava/util/regex/Pattern;

    move-result-object v7

    invoke-virtual {v7, v0}, Ljava/util/regex/Pattern;->matcher(Ljava/lang/CharSequence;)Ljava/util/regex/Matcher;

    move-result-object v0

    invoke-virtual {v0}, Ljava/util/regex/Matcher;->find()Z

    move-result v7

    if-eqz v7, :cond_14

    :try_start_8
    invoke-virtual {v0, v2}, Ljava/util/regex/Matcher;->group(I)Ljava/lang/String;

    move-result-object v0

    invoke-static {v0}, Ljava/lang/Double;->parseDouble(Ljava/lang/String;)D

    move-result-wide v7

    invoke-static {v7, v8}, Ljava/lang/Double;->valueOf(D)Ljava/lang/Double;

    move-result-object v0
    :try_end_8
    .catch Ljava/lang/Exception; {:try_start_8 .. :try_end_8} :catch_6

    :goto_9
    if-eqz v0, :cond_16

    goto :goto_8

    :cond_16
    const-string v0, "dumpsys SurfaceFlinger --timestats"

    const/4 v7, 0x5

    invoke-static {v7, v0}, Lcom/meridian/shell/b;->d(ILjava/lang/String;)Ljava/lang/String;

    move-result-object v0

    if-eqz v0, :cond_18

    invoke-virtual {v0, v6}, Ljava/lang/String;->indexOf(Ljava/lang/String;)I

    move-result v6

    if-gez v6, :cond_17

    move v6, v3

    :cond_17
    invoke-virtual {v0}, Ljava/lang/String;->length()I

    move-result v7

    add-int/lit16 v8, v6, 0xfa0

    invoke-static {v7, v8}, Ljava/lang/Math;->min(II)I

    move-result v7

    invoke-virtual {v0, v6, v7}, Ljava/lang/String;->substring(II)Ljava/lang/String;

    move-result-object v0

    const-string v6, "(?i)Average\\s*FPS\\s*[:=]\\s*([0-9]+(?:\\.[0-9]+)?)"

    invoke-static {v6}, Ljava/util/regex/Pattern;->compile(Ljava/lang/String;)Ljava/util/regex/Pattern;

    move-result-object v6

    invoke-virtual {v6, v0}, Ljava/util/regex/Pattern;->matcher(Ljava/lang/CharSequence;)Ljava/util/regex/Matcher;

    move-result-object v0

    invoke-virtual {v0}, Ljava/util/regex/Matcher;->find()Z

    move-result v6

    if-eqz v6, :cond_18

    :try_start_9
    invoke-virtual {v0, v2}, Ljava/util/regex/Matcher;->group(I)Ljava/lang/String;

    move-result-object v0

    invoke-static {v0}, Ljava/lang/Double;->parseDouble(Ljava/lang/String;)D

    move-result-wide v6

    invoke-static {v6, v7}, Ljava/lang/Double;->valueOf(D)Ljava/lang/Double;

    move-result-object v4
    :try_end_9
    .catch Ljava/lang/Exception; {:try_start_9 .. :try_end_9} :catch_7

    :catch_7
    :cond_18
    :goto_a
    if-eqz v4, :cond_19

    invoke-virtual {v4}, Ljava/lang/Double;->isNaN()Z

    move-result v0

    if-nez v0, :cond_19

    invoke-virtual {v4}, Ljava/lang/Double;->doubleValue()D

    move-result-wide v6

    const-wide/16 v8, 0x0

    cmpl-double v0, v6, v8

    if-lez v0, :cond_19

    sget-object v0, Ljava/util/Locale;->US:Ljava/util/Locale;

    const-string v2, "FPS %.0f"

    filled-new-array {v4}, [Ljava/lang/Object;

    move-result-object v4

    invoke-static {v0, v2, v4}, Ljava/lang/String;->format(Ljava/util/Locale;Ljava/lang/String;[Ljava/lang/Object;)Ljava/lang/String;

    move-result-object v0

    goto :goto_c

    :cond_19
    const-string v0, "FPS \u2014"

    goto :goto_c

    :cond_1a
    const/4 v0, 0x0

    :try_start_a
    const-string v2, "display"

    invoke-virtual {v6, v2}, Landroid/content/Context;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object v2

    check-cast v2, Landroid/hardware/display/DisplayManager;

    if-eqz v2, :cond_1b

    invoke-virtual {v2, v3}, Landroid/hardware/display/DisplayManager;->getDisplay(I)Landroid/view/Display;

    move-result-object v4

    :cond_1b
    if-nez v4, :cond_1c

    :catch_8
    move v2, v0

    goto :goto_b

    :cond_1c
    invoke-virtual {v4}, Landroid/view/Display;->getMode()Landroid/view/Display$Mode;

    move-result-object v2

    if-eqz v2, :cond_1d

    invoke-virtual {v2}, Landroid/view/Display$Mode;->getRefreshRate()F

    move-result v2

    goto :goto_b

    :cond_1d
    invoke-virtual {v4}, Landroid/view/Display;->getRefreshRate()F

    move-result v2
    :try_end_a
    .catch Ljava/lang/Exception; {:try_start_a .. :try_end_a} :catch_8

    :goto_b
    cmpl-float v0, v2, v0

    if-lez v0, :cond_1e

    sget-object v0, Ljava/util/Locale;->US:Ljava/util/Locale;

    invoke-static {v2}, Ljava/lang/Float;->valueOf(F)Ljava/lang/Float;

    move-result-object v2

    filled-new-array {v2}, [Ljava/lang/Object;

    move-result-object v2

    const-string v4, "Display %.0f Hz"

    invoke-static {v0, v4, v2}, Ljava/lang/String;->format(Ljava/util/Locale;Ljava/lang/String;[Ljava/lang/Object;)Ljava/lang/String;

    move-result-object v0

    goto :goto_c

    :cond_1e
    const-string v0, "FPS needs Core or Shizuku"

    :goto_c
    iget-object v2, v5, Lcom/meridian/shell/m;->b:Ljava/lang/Object;

    check-cast v2, Lcom/meridian/shell/GameBubbleService;

    iget-object v2, v2, Lcom/meridian/shell/GameBubbleService;->f:Landroid/os/Handler;

    new-instance v4, Lcom/meridian/shell/l;

    invoke-direct {v4, v1, v0, v3}, Lcom/meridian/shell/l;-><init>(Ljava/lang/Object;Ljava/lang/Object;I)V

    invoke-virtual {v2, v4}, Landroid/os/Handler;->post(Ljava/lang/Runnable;)Z

    return-void

    :pswitch_3
    iget-object v2, v1, Lcom/meridian/shell/l;->c:Ljava/lang/Object;

    check-cast v2, Lcom/meridian/shell/l;

    iget-object v3, v2, Lcom/meridian/shell/l;->c:Ljava/lang/Object;

    check-cast v3, Lcom/meridian/shell/m;

    iget-object v3, v3, Lcom/meridian/shell/m;->b:Ljava/lang/Object;

    check-cast v3, Lcom/meridian/shell/GameBubbleService;

    iget-object v4, v1, Lcom/meridian/shell/l;->b:Ljava/lang/Object;

    check-cast v4, Ljava/lang/String;

    iput-object v4, v3, Lcom/meridian/shell/GameBubbleService;->e:Ljava/lang/String;

    iget-object v3, v3, Lcom/meridian/shell/GameBubbleService;->b:Landroid/widget/Button;

    if-eqz v3, :cond_20

    const-string v5, "FPS "

    invoke-virtual {v4, v5}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v6

    if-eqz v6, :cond_1f

    invoke-virtual {v4}, Ljava/lang/String;->length()I

    move-result v6

    if-ge v6, v0, :cond_1f

    const-string v0, "M\u00b7"

    invoke-virtual {v4, v5, v0}, Ljava/lang/String;->replace(Ljava/lang/CharSequence;Ljava/lang/CharSequence;)Ljava/lang/String;

    move-result-object v0

    goto :goto_d

    :cond_1f
    const-string v0, "M"

    :goto_d
    invoke-virtual {v3, v0}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    :cond_20
    iget-object v0, v2, Lcom/meridian/shell/l;->c:Ljava/lang/Object;

    check-cast v0, Lcom/meridian/shell/m;

    iget-object v2, v0, Lcom/meridian/shell/m;->b:Ljava/lang/Object;

    check-cast v2, Lcom/meridian/shell/GameBubbleService;

    iget-object v2, v2, Lcom/meridian/shell/GameBubbleService;->c:Landroid/widget/LinearLayout;

    if-eqz v2, :cond_21

    invoke-virtual {v2}, Landroid/view/View;->getParent()Landroid/view/ViewParent;

    move-result-object v2

    if-eqz v2, :cond_21

    iget-object v0, v0, Lcom/meridian/shell/m;->b:Ljava/lang/Object;

    check-cast v0, Lcom/meridian/shell/GameBubbleService;

    invoke-virtual {v0}, Lcom/meridian/shell/GameBubbleService;->c()V

    :cond_21
    return-void

    nop

    :pswitch_data_0
    .packed-switch 0x0
        :pswitch_3
        :pswitch_2
        :pswitch_1
        :pswitch_0
    .end packed-switch
.end method
