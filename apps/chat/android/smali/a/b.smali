.class public final La/b;
.super Ljava/lang/Object;
.source "SourceFile"


# instance fields
.field public final a:J

.field public final b:I

.field public final c:I

.field public final d:I

.field public final e:I

.field public final f:Ljava/lang/String;


# direct methods
.method public constructor <init>(JII)V
    .locals 2

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-wide p1, p0, La/b;->a:J

    iput p3, p0, La/b;->b:I

    iput p4, p0, La/b;->c:I

    const/4 v0, 0x2

    if-lez p4, :cond_0

    goto :goto_0

    :cond_0
    div-int/lit8 p4, p3, 0x2

    :goto_0
    const/4 p3, 0x6

    invoke-static {p3, p4}, Ljava/lang/Math;->min(II)I

    move-result p3

    invoke-static {v0, p3}, Ljava/lang/Math;->max(II)I

    move-result p3

    iput p3, p0, La/b;->d:I

    const-wide/32 p3, 0x40000000

    div-long/2addr p1, p3

    const-wide/16 p3, 0x5

    cmp-long p3, p1, p3

    const-wide/16 v0, 0x9

    if-gez p3, :cond_1

    const/16 p4, 0x800

    goto :goto_1

    :cond_1
    cmp-long p4, p1, v0

    if-gez p4, :cond_2

    const/16 p4, 0x1000

    goto :goto_1

    :cond_2
    const/16 p4, 0x2000

    :goto_1
    iput p4, p0, La/b;->e:I

    if-gez p3, :cond_3

    const-string p1, "qwen2.5-0.5b-instruct-q4_k_m"

    goto :goto_2

    :cond_3
    cmp-long p1, p1, v0

    if-gez p1, :cond_4

    const-string p1, "qwen2.5-1.5b-instruct-q4_k_m"

    goto :goto_2

    :cond_4
    const-string p1, "qwen2.5-3b-instruct-q4_k_m"

    :goto_2
    iput-object p1, p0, La/b;->f:Ljava/lang/String;

    return-void
.end method

.method public static a(Lcom/meridian/shell/MainActivity;)La/b;
    .locals 16

    const-string v0, "activity"

    move-object/from16 v1, p0

    invoke-virtual {v1, v0}, Landroid/content/Context;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Landroid/app/ActivityManager;

    new-instance v1, Landroid/app/ActivityManager$MemoryInfo;

    invoke-direct {v1}, Landroid/app/ActivityManager$MemoryInfo;-><init>()V

    if-eqz v0, :cond_0

    invoke-virtual {v0, v1}, Landroid/app/ActivityManager;->getMemoryInfo(Landroid/app/ActivityManager$MemoryInfo;)V

    :cond_0
    invoke-static {}, Ljava/lang/Runtime;->getRuntime()Ljava/lang/Runtime;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/Runtime;->availableProcessors()I

    move-result v0

    const/4 v2, 0x1

    invoke-static {v2, v0}, Ljava/lang/Math;->max(II)I

    move-result v2

    new-instance v3, La/b;

    iget-wide v4, v1, Landroid/app/ActivityManager$MemoryInfo;->totalMem:J

    new-array v1, v2, [J

    const-wide/16 v6, 0x0

    const/4 v8, 0x0

    move-wide v10, v6

    move v9, v8

    :goto_0
    if-ge v9, v2, :cond_3

    new-instance v0, Ljava/lang/StringBuilder;

    const-string v12, "/sys/devices/system/cpu/cpu"

    invoke-direct {v0, v12}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v0, v9}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string v12, "/cpufreq/cpuinfo_max_freq"

    invoke-virtual {v0, v12}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    new-instance v12, Ljava/io/File;

    invoke-direct {v12, v0}, Ljava/io/File;-><init>(Ljava/lang/String;)V

    invoke-virtual {v12}, Ljava/io/File;->canRead()Z

    move-result v0

    if-nez v0, :cond_1

    :catch_0
    move-wide v14, v6

    goto :goto_3

    :cond_1
    :try_start_0
    new-instance v13, Ljava/io/BufferedReader;

    new-instance v0, Ljava/io/FileReader;

    invoke-direct {v0, v12}, Ljava/io/FileReader;-><init>(Ljava/io/File;)V

    invoke-direct {v13, v0}, Ljava/io/BufferedReader;-><init>(Ljava/io/Reader;)V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    :try_start_1
    invoke-virtual {v13}, Ljava/io/BufferedReader;->readLine()Ljava/lang/String;

    move-result-object v0

    if-nez v0, :cond_2

    move-wide v14, v6

    goto :goto_1

    :cond_2
    invoke-virtual {v0}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v0

    invoke-static {v0}, Ljava/lang/Long;->parseLong(Ljava/lang/String;)J

    move-result-wide v14
    :try_end_1
    .catchall {:try_start_1 .. :try_end_1} :catchall_0

    :goto_1
    :try_start_2
    invoke-virtual {v13}, Ljava/io/BufferedReader;->close()V
    :try_end_2
    .catch Ljava/lang/Exception; {:try_start_2 .. :try_end_2} :catch_0

    goto :goto_3

    :catchall_0
    move-exception v0

    move-object v12, v0

    :try_start_3
    invoke-virtual {v13}, Ljava/io/BufferedReader;->close()V
    :try_end_3
    .catchall {:try_start_3 .. :try_end_3} :catchall_1

    goto :goto_2

    :catchall_1
    move-exception v0

    move-object v13, v0

    :try_start_4
    invoke-virtual {v12, v13}, Ljava/lang/Throwable;->addSuppressed(Ljava/lang/Throwable;)V

    :goto_2
    throw v12
    :try_end_4
    .catch Ljava/lang/Exception; {:try_start_4 .. :try_end_4} :catch_0

    :goto_3
    aput-wide v14, v1, v9

    invoke-static {v10, v11, v14, v15}, Ljava/lang/Math;->max(JJ)J

    move-result-wide v10

    add-int/lit8 v9, v9, 0x1

    goto :goto_0

    :cond_3
    cmp-long v0, v10, v6

    if-gtz v0, :cond_4

    goto :goto_5

    :cond_4
    move v0, v8

    :goto_4
    if-ge v8, v2, :cond_6

    aget-wide v6, v1, v8

    const-wide/16 v12, 0x8

    mul-long/2addr v12, v10

    const-wide/16 v14, 0xa

    div-long/2addr v12, v14

    cmp-long v6, v6, v12

    if-ltz v6, :cond_5

    add-int/lit8 v0, v0, 0x1

    :cond_5
    add-int/lit8 v8, v8, 0x1

    goto :goto_4

    :cond_6
    move v8, v0

    :goto_5
    invoke-direct {v3, v4, v5, v2, v8}, La/b;-><init>(JII)V

    return-object v3
.end method
