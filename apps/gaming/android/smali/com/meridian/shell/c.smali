.class public final Lcom/meridian/shell/c;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Ljava/lang/Runnable;


# instance fields
.field public final synthetic a:I

.field public final synthetic b:J

.field public final synthetic c:Lcom/meridian/shell/D;

.field public final synthetic d:[Ljava/util/concurrent/atomic/AtomicLong;

.field public final synthetic e:Ljava/util/concurrent/CountDownLatch;

.field public final synthetic f:Lcom/meridian/shell/d;


# direct methods
.method public constructor <init>(Lcom/meridian/shell/d;IJLcom/meridian/shell/D;[Ljava/util/concurrent/atomic/AtomicLong;Ljava/util/concurrent/CountDownLatch;)V
    .locals 0

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/meridian/shell/c;->f:Lcom/meridian/shell/d;

    iput p2, p0, Lcom/meridian/shell/c;->a:I

    iput-wide p3, p0, Lcom/meridian/shell/c;->b:J

    iput-object p5, p0, Lcom/meridian/shell/c;->c:Lcom/meridian/shell/D;

    iput-object p6, p0, Lcom/meridian/shell/c;->d:[Ljava/util/concurrent/atomic/AtomicLong;

    iput-object p7, p0, Lcom/meridian/shell/c;->e:Ljava/util/concurrent/CountDownLatch;

    return-void
.end method


# virtual methods
.method public final run()V
    .locals 18

    move-object/from16 v1, p0

    iget-object v2, v1, Lcom/meridian/shell/c;->e:Ljava/util/concurrent/CountDownLatch;

    iget-object v0, v1, Lcom/meridian/shell/c;->f:Lcom/meridian/shell/d;

    iget v3, v1, Lcom/meridian/shell/c;->a:I

    mul-int/lit8 v4, v3, 0x11

    const/4 v5, 0x1

    add-int/2addr v4, v5

    int-to-double v6, v3

    const-wide v8, 0x3f1a36e2eb1c432dL    # 1.0E-4

    mul-double/2addr v6, v8

    const-wide v8, 0x3ff000001ad7f29bL    # 1.0000001

    add-double/2addr v6, v8

    const-wide/16 v10, 0x0

    move-wide v12, v10

    :goto_0
    :try_start_0
    iget-object v14, v0, Lcom/meridian/shell/d;->a:Ljava/util/concurrent/atomic/AtomicBoolean;

    invoke-virtual {v14}, Ljava/util/concurrent/atomic/AtomicBoolean;->get()Z

    move-result v14

    if-nez v14, :cond_3

    invoke-static {}, Ljava/lang/System;->nanoTime()J

    move-result-wide v14

    iget-wide v8, v1, Lcom/meridian/shell/c;->b:J

    cmp-long v8, v14, v8

    if-gez v8, :cond_3

    iget-object v8, v1, Lcom/meridian/shell/c;->c:Lcom/meridian/shell/D;

    const-wide/16 v14, 0x3fff

    and-long/2addr v14, v12

    cmp-long v9, v14, v10

    if-nez v9, :cond_0

    invoke-virtual {v8}, Lcom/meridian/shell/D;->a()Z

    move-result v8

    if-eqz v8, :cond_0

    iget-object v0, v0, Lcom/meridian/shell/d;->a:Ljava/util/concurrent/atomic/AtomicBoolean;

    invoke-virtual {v0, v5}, Ljava/util/concurrent/atomic/AtomicBoolean;->set(Z)V

    goto :goto_3

    :catchall_0
    move-exception v0

    goto :goto_4

    :cond_0
    const/4 v8, 0x0

    :goto_1
    const/16 v9, 0x100

    if-ge v8, v9, :cond_2

    const v9, 0x19660d

    mul-int/2addr v4, v9

    const v9, 0x3c6ef35f

    add-int/2addr v4, v9

    const-wide v14, 0x3ff000001ad7f29bL    # 1.0000001

    mul-double/2addr v6, v14

    and-int/lit16 v9, v4, 0xff

    int-to-double v10, v9

    const-wide v16, 0x3eb0c6f7a0b5ed8dL    # 1.0E-6

    mul-double v10, v10, v16

    add-double/2addr v10, v6

    const-wide v6, 0x41cdcd6500000000L    # 1.0E9

    cmpl-double v6, v10, v6

    if-lez v6, :cond_1

    move-wide v6, v14

    goto :goto_2

    :cond_1
    move-wide v6, v10

    :goto_2
    add-int/lit8 v8, v8, 0x1

    const-wide/16 v10, 0x0

    goto :goto_1

    :cond_2
    const-wide v14, 0x3ff000001ad7f29bL    # 1.0000001

    const-wide/16 v8, 0x100

    add-long/2addr v12, v8

    move-wide v8, v14

    const-wide/16 v10, 0x0

    goto :goto_0

    :cond_3
    :goto_3
    iget-object v0, v1, Lcom/meridian/shell/c;->d:[Ljava/util/concurrent/atomic/AtomicLong;

    aget-object v0, v0, v3

    and-int/lit8 v3, v4, 0x1

    int-to-long v3, v3

    add-long/2addr v12, v3

    const-wide/high16 v3, 0x4000000000000000L    # 2.0

    rem-double/2addr v6, v3

    double-to-long v3, v6

    add-long/2addr v12, v3

    invoke-virtual {v0, v12, v13}, Ljava/util/concurrent/atomic/AtomicLong;->set(J)V
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    invoke-virtual {v2}, Ljava/util/concurrent/CountDownLatch;->countDown()V

    return-void

    :goto_4
    invoke-virtual {v2}, Ljava/util/concurrent/CountDownLatch;->countDown()V

    throw v0
.end method
