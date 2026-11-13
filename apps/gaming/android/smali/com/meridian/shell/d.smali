.class public final Lcom/meridian/shell/d;
.super Ljava/lang/Object;
.source "SourceFile"


# instance fields
.field public final a:Ljava/util/concurrent/atomic/AtomicBoolean;

.field public volatile b:Ljava/lang/String;

.field public volatile c:Lorg/json/JSONObject;


# direct methods
.method public constructor <init>()V
    .locals 2

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    new-instance v0, Ljava/util/concurrent/atomic/AtomicBoolean;

    const/4 v1, 0x0

    invoke-direct {v0, v1}, Ljava/util/concurrent/atomic/AtomicBoolean;-><init>(Z)V

    iput-object v0, p0, Lcom/meridian/shell/d;->a:Ljava/util/concurrent/atomic/AtomicBoolean;

    const-string v0, "idle"

    iput-object v0, p0, Lcom/meridian/shell/d;->b:Ljava/lang/String;

    return-void
.end method


# virtual methods
.method public final a(Ljava/lang/String;JLcom/meridian/shell/D;)V
    .locals 31

    move-object/from16 v0, p0

    move-object/from16 v1, p1

    move-wide/from16 v2, p2

    move-object/from16 v4, p4

    iget-object v5, v0, Lcom/meridian/shell/d;->a:Ljava/util/concurrent/atomic/AtomicBoolean;

    const/4 v6, 0x0

    invoke-virtual {v5, v6}, Ljava/util/concurrent/atomic/AtomicBoolean;->set(Z)V

    const-string v5, "running:"

    invoke-virtual {v5, v1}, Ljava/lang/String;->concat(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v5

    iput-object v5, v0, Lcom/meridian/shell/d;->b:Ljava/lang/String;

    const/4 v5, 0x0

    iput-object v5, v0, Lcom/meridian/shell/d;->c:Lorg/json/JSONObject;

    const-string v5, "cpu1"

    invoke-virtual {v5, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v5

    const-string v7, "aborted"

    const/4 v8, 0x1

    if-eqz v5, :cond_0

    invoke-virtual {v0, v8, v2, v3, v4}, Lcom/meridian/shell/d;->b(IJLcom/meridian/shell/D;)Lorg/json/JSONObject;

    move-result-object v1

    :goto_0
    move-object v3, v7

    goto/16 :goto_6

    :cond_0
    const-string v5, "cpuN"

    invoke-virtual {v5, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v5

    if-eqz v5, :cond_1

    invoke-static {}, Ljava/lang/Runtime;->getRuntime()Ljava/lang/Runtime;

    move-result-object v1

    invoke-virtual {v1}, Ljava/lang/Runtime;->availableProcessors()I

    move-result v1

    invoke-virtual {v0, v1, v2, v3, v4}, Lcom/meridian/shell/d;->b(IJLcom/meridian/shell/D;)Lorg/json/JSONObject;

    move-result-object v1

    goto :goto_0

    :cond_1
    const-string v5, "ram"

    invoke-virtual {v5, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    const-string v9, "kind"

    if-eqz v1, :cond_9

    const/high16 v1, 0x200000

    new-array v10, v1, [J

    new-array v11, v1, [J

    move v12, v6

    :goto_1
    if-ge v12, v1, :cond_2

    int-to-long v13, v12

    const-wide v15, -0x61c8864680b583ebL

    mul-long/2addr v13, v15

    aput-wide v13, v10, v12

    add-int/lit8 v12, v12, 0x1

    goto :goto_1

    :cond_2
    new-instance v12, Ljava/util/concurrent/atomic/AtomicLong;

    invoke-direct {v12}, Ljava/util/concurrent/atomic/AtomicLong;-><init>()V

    new-instance v13, Ljava/util/concurrent/atomic/AtomicLong;

    invoke-direct {v13}, Ljava/util/concurrent/atomic/AtomicLong;-><init>()V

    new-instance v14, Ljava/util/concurrent/atomic/AtomicLong;

    invoke-direct {v14}, Ljava/util/concurrent/atomic/AtomicLong;-><init>()V

    iget-object v15, v0, Lcom/meridian/shell/d;->a:Ljava/util/concurrent/atomic/AtomicBoolean;

    invoke-virtual {v15, v6}, Ljava/util/concurrent/atomic/AtomicBoolean;->set(Z)V

    invoke-static {}, Ljava/lang/System;->nanoTime()J

    move-result-wide v16

    const-wide/32 v18, 0xf4240

    mul-long v18, v18, v2

    add-long v18, v18, v16

    const-wide/16 v16, 0x1

    move-wide/from16 v20, v16

    :goto_2
    invoke-virtual {v15}, Ljava/util/concurrent/atomic/AtomicBoolean;->get()Z

    move-result v22

    const-wide/16 v23, 0x0

    if-nez v22, :cond_3

    invoke-static {}, Ljava/lang/System;->nanoTime()J

    move-result-wide v25

    cmp-long v22, v25, v18

    if-gez v22, :cond_3

    invoke-virtual/range {p4 .. p4}, Lcom/meridian/shell/D;->a()Z

    move-result v22

    if-eqz v22, :cond_4

    invoke-virtual {v15, v8}, Ljava/util/concurrent/atomic/AtomicBoolean;->set(Z)V

    :cond_3
    move-object/from16 v22, v7

    move-object/from16 v30, v9

    goto :goto_4

    :cond_4
    invoke-static {v10, v6, v11, v6, v1}, Ljava/lang/System;->arraycopy(Ljava/lang/Object;ILjava/lang/Object;II)V

    move-object/from16 v22, v7

    const-wide/32 v6, 0x2000000

    invoke-virtual {v12, v6, v7}, Ljava/util/concurrent/atomic/AtomicLong;->addAndGet(J)J

    invoke-static {}, Ljava/lang/System;->nanoTime()J

    move-result-wide v6

    const/4 v1, 0x0

    :goto_3
    const/16 v8, 0x1000

    if-ge v1, v8, :cond_5

    const-wide/32 v27, 0x19660d

    mul-long v20, v20, v27

    const-wide/32 v27, 0x3c6ef35f

    add-long v20, v20, v27

    const/4 v8, 0x1

    ushr-long v26, v20, v8

    const-wide/32 v28, 0x1fffff

    move-object/from16 v30, v9

    and-long v8, v26, v28

    long-to-int v8, v8

    aget-wide v8, v11, v8

    xor-long v20, v20, v8

    add-int/lit8 v1, v1, 0x1

    move-object/from16 v9, v30

    goto :goto_3

    :cond_5
    move-object/from16 v30, v9

    invoke-static {}, Ljava/lang/System;->nanoTime()J

    move-result-wide v8

    sub-long/2addr v8, v6

    invoke-virtual {v13, v8, v9}, Ljava/util/concurrent/atomic/AtomicLong;->addAndGet(J)J

    const-wide/16 v6, 0x1000

    invoke-virtual {v14, v6, v7}, Ljava/util/concurrent/atomic/AtomicLong;->addAndGet(J)J

    cmp-long v1, v20, v23

    if-nez v1, :cond_6

    move-wide/from16 v20, v16

    :cond_6
    move-object/from16 v7, v22

    move-object/from16 v9, v30

    const/high16 v1, 0x200000

    const/4 v6, 0x0

    const/4 v8, 0x1

    goto :goto_2

    :goto_4
    long-to-double v6, v2

    const-wide v8, 0x408f400000000000L    # 1000.0

    div-double/2addr v6, v8

    const-wide v8, 0x3f50624dd2f1a9fcL    # 0.001

    invoke-static {v8, v9, v6, v7}, Ljava/lang/Math;->max(DD)D

    move-result-wide v6

    invoke-virtual {v12}, Ljava/util/concurrent/atomic/AtomicLong;->get()J

    move-result-wide v8

    long-to-double v8, v8

    div-double/2addr v8, v6

    const-wide/high16 v6, 0x4130000000000000L    # 1048576.0

    div-double/2addr v8, v6

    invoke-virtual {v14}, Ljava/util/concurrent/atomic/AtomicLong;->get()J

    move-result-wide v6

    cmp-long v1, v6, v23

    if-lez v1, :cond_7

    invoke-virtual {v13}, Ljava/util/concurrent/atomic/AtomicLong;->get()J

    move-result-wide v6

    long-to-double v6, v6

    invoke-virtual {v14}, Ljava/util/concurrent/atomic/AtomicLong;->get()J

    move-result-wide v10

    long-to-double v10, v10

    div-double/2addr v6, v10

    goto :goto_5

    :cond_7
    const-wide/16 v6, 0x0

    :goto_5
    new-instance v1, Lorg/json/JSONObject;

    invoke-direct {v1}, Lorg/json/JSONObject;-><init>()V

    move-object/from16 v4, v30

    invoke-virtual {v1, v4, v5}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const-wide/high16 v4, 0x4024000000000000L    # 10.0

    mul-double/2addr v8, v4

    invoke-static {v8, v9}, Ljava/lang/Math;->round(D)J

    move-result-wide v10

    long-to-double v10, v10

    div-double/2addr v10, v4

    const-string v12, "score"

    invoke-virtual {v1, v12, v10, v11}, Lorg/json/JSONObject;->put(Ljava/lang/String;D)Lorg/json/JSONObject;

    invoke-static {v8, v9}, Ljava/lang/Math;->round(D)J

    move-result-wide v8

    long-to-double v8, v8

    div-double/2addr v8, v4

    const-string v10, "bandwidthMBs"

    invoke-virtual {v1, v10, v8, v9}, Lorg/json/JSONObject;->put(Ljava/lang/String;D)Lorg/json/JSONObject;

    mul-double/2addr v6, v4

    invoke-static {v6, v7}, Ljava/lang/Math;->round(D)J

    move-result-wide v6

    long-to-double v6, v6

    div-double/2addr v6, v4

    const-string v4, "latencyNs"

    invoke-virtual {v1, v4, v6, v7}, Lorg/json/JSONObject;->put(Ljava/lang/String;D)Lorg/json/JSONObject;

    const-string v4, "durationMs"

    invoke-virtual {v1, v4, v2, v3}, Lorg/json/JSONObject;->put(Ljava/lang/String;J)Lorg/json/JSONObject;

    invoke-virtual {v15}, Ljava/util/concurrent/atomic/AtomicBoolean;->get()Z

    move-result v2

    move-object/from16 v3, v22

    invoke-virtual {v1, v3, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Z)Lorg/json/JSONObject;

    :goto_6
    iput-object v1, v0, Lcom/meridian/shell/d;->c:Lorg/json/JSONObject;

    iget-object v1, v0, Lcom/meridian/shell/d;->a:Ljava/util/concurrent/atomic/AtomicBoolean;

    invoke-virtual {v1}, Ljava/util/concurrent/atomic/AtomicBoolean;->get()Z

    move-result v1

    if-eqz v1, :cond_8

    move-object v7, v3

    goto :goto_7

    :cond_8
    const-string v7, "done"

    :goto_7
    iput-object v7, v0, Lcom/meridian/shell/d;->b:Ljava/lang/String;

    return-void

    :cond_9
    move-object v4, v9

    new-instance v1, Ljava/lang/IllegalArgumentException;

    invoke-direct {v1, v4}, Ljava/lang/IllegalArgumentException;-><init>(Ljava/lang/String;)V

    throw v1
.end method

.method public final b(IJLcom/meridian/shell/D;)Lorg/json/JSONObject;
    .locals 22

    move-wide/from16 v0, p2

    const/4 v2, 0x1

    move/from16 v3, p1

    invoke-static {v2, v3}, Ljava/lang/Math;->max(II)I

    move-result v3

    new-array v12, v3, [Ljava/util/concurrent/atomic/AtomicLong;

    const/4 v4, 0x0

    :goto_0
    if-ge v4, v3, :cond_0

    new-instance v5, Ljava/util/concurrent/atomic/AtomicLong;

    invoke-direct {v5}, Ljava/util/concurrent/atomic/AtomicLong;-><init>()V

    aput-object v5, v12, v4

    add-int/lit8 v4, v4, 0x1

    goto :goto_0

    :cond_0
    new-instance v14, Ljava/util/concurrent/CountDownLatch;

    invoke-direct {v14, v3}, Ljava/util/concurrent/CountDownLatch;-><init>(I)V

    invoke-static {}, Ljava/lang/System;->nanoTime()J

    move-result-wide v4

    const-wide/32 v6, 0xf4240

    mul-long/2addr v6, v0

    add-long v15, v6, v4

    new-array v11, v3, [Ljava/lang/Thread;

    const/4 v10, 0x0

    :goto_1
    if-ge v10, v3, :cond_1

    new-instance v9, Ljava/lang/Thread;

    new-instance v7, Lcom/meridian/shell/c;

    move-object v4, v7

    move-object/from16 v5, p0

    move v6, v10

    move-object v13, v7

    move-wide v7, v15

    move-object v2, v9

    move-object/from16 v9, p4

    move-wide/from16 v17, v15

    move v15, v10

    move-object v10, v12

    move-object/from16 v16, v11

    move-object v11, v14

    invoke-direct/range {v4 .. v11}, Lcom/meridian/shell/c;-><init>(Lcom/meridian/shell/d;IJLcom/meridian/shell/D;[Ljava/util/concurrent/atomic/AtomicLong;Ljava/util/concurrent/CountDownLatch;)V

    new-instance v4, Ljava/lang/StringBuilder;

    const-string v5, "bench-cpu-"

    invoke-direct {v4, v5}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v4, v15}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    invoke-virtual {v4}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v4

    invoke-direct {v2, v13, v4}, Ljava/lang/Thread;-><init>(Ljava/lang/Runnable;Ljava/lang/String;)V

    aput-object v2, v16, v15

    const/4 v4, 0x5

    invoke-virtual {v2, v4}, Ljava/lang/Thread;->setPriority(I)V

    aget-object v2, v16, v15

    invoke-virtual {v2}, Ljava/lang/Thread;->start()V

    add-int/lit8 v10, v15, 0x1

    move-object/from16 v11, v16

    move-wide/from16 v15, v17

    const/4 v2, 0x1

    goto :goto_1

    :cond_1
    move-object/from16 v16, v11

    :cond_2
    const-wide/16 v4, 0xc8

    sget-object v2, Ljava/util/concurrent/TimeUnit;->MILLISECONDS:Ljava/util/concurrent/TimeUnit;

    invoke-virtual {v14, v4, v5, v2}, Ljava/util/concurrent/CountDownLatch;->await(JLjava/util/concurrent/TimeUnit;)Z

    move-result v2

    move-object/from16 v4, p0

    iget-object v5, v4, Lcom/meridian/shell/d;->a:Ljava/util/concurrent/atomic/AtomicBoolean;

    if-nez v2, :cond_4

    invoke-virtual/range {p4 .. p4}, Lcom/meridian/shell/D;->a()Z

    move-result v2

    if-eqz v2, :cond_3

    const/4 v2, 0x1

    invoke-virtual {v5, v2}, Ljava/util/concurrent/atomic/AtomicBoolean;->set(Z)V

    :cond_3
    invoke-virtual {v5}, Ljava/util/concurrent/atomic/AtomicBoolean;->get()Z

    move-result v2

    if-eqz v2, :cond_2

    const/4 v2, 0x0

    :goto_2
    if-ge v2, v3, :cond_2

    aget-object v5, v16, v2

    invoke-virtual {v5}, Ljava/lang/Thread;->interrupt()V

    add-int/lit8 v2, v2, 0x1

    goto :goto_2

    :cond_4
    new-instance v2, Lorg/json/JSONArray;

    invoke-direct {v2}, Lorg/json/JSONArray;-><init>()V

    long-to-double v6, v0

    const-wide v8, 0x408f400000000000L    # 1000.0

    div-double/2addr v6, v8

    const-wide v10, 0x3f50624dd2f1a9fcL    # 0.001

    invoke-static {v10, v11, v6, v7}, Ljava/lang/Math;->max(DD)D

    move-result-wide v6

    const-wide/16 v10, 0x0

    const/4 v13, 0x0

    :goto_3
    const-string v14, "score"

    if-ge v13, v3, :cond_5

    aget-object v15, v12, v13

    invoke-virtual {v15}, Ljava/util/concurrent/atomic/AtomicLong;->get()J

    move-result-wide v8

    add-long/2addr v10, v8

    move-wide v15, v10

    long-to-double v10, v8

    div-double/2addr v10, v6

    const-wide v19, 0x408f400000000000L    # 1000.0

    div-double v10, v10, v19

    new-instance v4, Lorg/json/JSONObject;

    invoke-direct {v4}, Lorg/json/JSONObject;-><init>()V

    move-object/from16 v21, v12

    const-string v12, "core"

    invoke-virtual {v4, v12, v13}, Lorg/json/JSONObject;->put(Ljava/lang/String;I)Lorg/json/JSONObject;

    const-string v12, "ops"

    invoke-virtual {v4, v12, v8, v9}, Lorg/json/JSONObject;->put(Ljava/lang/String;J)Lorg/json/JSONObject;

    const-wide/high16 v8, 0x4024000000000000L    # 10.0

    mul-double/2addr v10, v8

    invoke-static {v10, v11}, Ljava/lang/Math;->round(D)J

    move-result-wide v10

    long-to-double v10, v10

    div-double/2addr v10, v8

    invoke-virtual {v4, v14, v10, v11}, Lorg/json/JSONObject;->put(Ljava/lang/String;D)Lorg/json/JSONObject;

    invoke-virtual {v2, v4}, Lorg/json/JSONArray;->put(Ljava/lang/Object;)Lorg/json/JSONArray;

    add-int/lit8 v13, v13, 0x1

    move-object/from16 v4, p0

    move-wide v10, v15

    move-object/from16 v12, v21

    const-wide v8, 0x408f400000000000L    # 1000.0

    goto :goto_3

    :cond_5
    long-to-double v8, v10

    div-double/2addr v8, v6

    const-wide v6, 0x408f400000000000L    # 1000.0

    div-double/2addr v8, v6

    const/4 v4, 0x0

    invoke-virtual {v2, v4}, Lorg/json/JSONArray;->optJSONObject(I)Lorg/json/JSONObject;

    move-result-object v6

    const-wide/16 v10, 0x0

    if-eqz v6, :cond_6

    invoke-virtual {v2, v4}, Lorg/json/JSONArray;->getJSONObject(I)Lorg/json/JSONObject;

    move-result-object v6

    invoke-virtual {v6, v14, v10, v11}, Lorg/json/JSONObject;->optDouble(Ljava/lang/String;D)D

    :cond_6
    move v13, v4

    move-wide v6, v10

    :goto_4
    invoke-virtual {v2}, Lorg/json/JSONArray;->length()I

    move-result v4

    if-ge v13, v4, :cond_7

    invoke-virtual {v2, v13}, Lorg/json/JSONArray;->getJSONObject(I)Lorg/json/JSONObject;

    move-result-object v4

    invoke-virtual {v4, v14, v10, v11}, Lorg/json/JSONObject;->optDouble(Ljava/lang/String;D)D

    move-result-wide v15

    add-double/2addr v6, v15

    add-int/lit8 v13, v13, 0x1

    goto :goto_4

    :cond_7
    invoke-virtual {v2}, Lorg/json/JSONArray;->length()I

    move-result v4

    if-lez v4, :cond_8

    invoke-virtual {v2}, Lorg/json/JSONArray;->length()I

    move-result v4

    int-to-double v12, v4

    div-double/2addr v6, v12

    :goto_5
    const/4 v4, 0x1

    goto :goto_6

    :cond_8
    move-wide v6, v10

    goto :goto_5

    :goto_6
    if-ne v3, v4, :cond_9

    const-wide/high16 v10, 0x3ff0000000000000L    # 1.0

    goto :goto_7

    :cond_9
    cmpl-double v12, v6, v10

    if-lez v12, :cond_a

    div-double v10, v8, v6

    :cond_a
    :goto_7
    new-instance v6, Lorg/json/JSONObject;

    invoke-direct {v6}, Lorg/json/JSONObject;-><init>()V

    if-ne v3, v4, :cond_b

    const-string v4, "cpu1"

    goto :goto_8

    :cond_b
    const-string v4, "cpuN"

    :goto_8
    const-string v7, "kind"

    invoke-virtual {v6, v7, v4}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const-string v4, "threads"

    invoke-virtual {v6, v4, v3}, Lorg/json/JSONObject;->put(Ljava/lang/String;I)Lorg/json/JSONObject;

    invoke-static {}, Ljava/lang/Runtime;->getRuntime()Ljava/lang/Runtime;

    move-result-object v3

    invoke-virtual {v3}, Ljava/lang/Runtime;->availableProcessors()I

    move-result v3

    const-string v4, "cores"

    invoke-virtual {v6, v4, v3}, Lorg/json/JSONObject;->put(Ljava/lang/String;I)Lorg/json/JSONObject;

    const-wide/high16 v3, 0x4024000000000000L    # 10.0

    mul-double/2addr v8, v3

    invoke-static {v8, v9}, Ljava/lang/Math;->round(D)J

    move-result-wide v7

    long-to-double v7, v7

    div-double/2addr v7, v3

    invoke-virtual {v6, v14, v7, v8}, Lorg/json/JSONObject;->put(Ljava/lang/String;D)Lorg/json/JSONObject;

    const-string v3, "perCore"

    invoke-virtual {v6, v3, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const-wide/high16 v2, 0x4059000000000000L    # 100.0

    mul-double/2addr v10, v2

    invoke-static {v10, v11}, Ljava/lang/Math;->round(D)J

    move-result-wide v7

    long-to-double v7, v7

    div-double/2addr v7, v2

    const-string v2, "scaling"

    invoke-virtual {v6, v2, v7, v8}, Lorg/json/JSONObject;->put(Ljava/lang/String;D)Lorg/json/JSONObject;

    const-string v2, "durationMs"

    invoke-virtual {v6, v2, v0, v1}, Lorg/json/JSONObject;->put(Ljava/lang/String;J)Lorg/json/JSONObject;

    invoke-virtual {v5}, Ljava/util/concurrent/atomic/AtomicBoolean;->get()Z

    move-result v0

    const-string v1, "aborted"

    invoke-virtual {v6, v1, v0}, Lorg/json/JSONObject;->put(Ljava/lang/String;Z)Lorg/json/JSONObject;

    return-object v6
.end method
