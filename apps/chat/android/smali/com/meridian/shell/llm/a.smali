.class public final Lcom/meridian/shell/llm/a;
.super Ljava/lang/Object;
.source "SourceFile"


# static fields
.field public static final f:Lcom/meridian/shell/llm/a;


# instance fields
.field public final a:Ljava/lang/Object;

.field public volatile b:J

.field public c:Ljava/lang/String;

.field public d:Ljava/lang/String;

.field public e:Landroid/os/ParcelFileDescriptor;


# direct methods
.method static constructor <clinit>()V
    .locals 1

    new-instance v0, Lcom/meridian/shell/llm/a;

    invoke-direct {v0}, Lcom/meridian/shell/llm/a;-><init>()V

    sput-object v0, Lcom/meridian/shell/llm/a;->f:Lcom/meridian/shell/llm/a;

    return-void
.end method

.method public constructor <init>()V
    .locals 1

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    new-instance v0, Ljava/lang/Object;

    invoke-direct {v0}, Ljava/lang/Object;-><init>()V

    iput-object v0, p0, Lcom/meridian/shell/llm/a;->a:Ljava/lang/Object;

    const-string v0, ""

    iput-object v0, p0, Lcom/meridian/shell/llm/a;->c:Ljava/lang/String;

    iput-object v0, p0, Lcom/meridian/shell/llm/a;->d:Ljava/lang/String;

    return-void
.end method

.method public static a(Landroid/content/Context;)Ljava/lang/String;
    .locals 6

    const-string v0, "arm64-v8a"

    sget-object v1, Landroid/os/Build;->SUPPORTED_ABIS:[Ljava/lang/String;

    array-length v2, v1

    const/4 v3, 0x0

    if-lez v2, :cond_0

    aget-object v2, v1, v3

    goto :goto_0

    :cond_0
    const-string v2, ""

    :goto_0
    invoke-virtual {v0, v2}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-nez v0, :cond_2

    array-length v0, v1

    move v2, v3

    :goto_1
    if-ge v3, v0, :cond_1

    aget-object v4, v1, v3

    const-string v5, "arm64-v8a"

    invoke-virtual {v5, v4}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v4

    or-int/2addr v2, v4

    add-int/lit8 v3, v3, 0x1

    goto :goto_1

    :cond_1
    if-nez v2, :cond_2

    const-string p0, "this device is not arm64-v8a"

    return-object p0

    :cond_2
    invoke-virtual {p0}, Landroid/content/Context;->getApplicationInfo()Landroid/content/pm/ApplicationInfo;

    move-result-object p0

    iget-object p0, p0, Landroid/content/pm/ApplicationInfo;->nativeLibraryDir:Ljava/lang/String;

    const-class v0, Lcom/meridian/shell/llm/LlamaNative;

    monitor-enter v0

    :try_start_0
    sget-boolean v1, Lcom/meridian/shell/llm/LlamaNative;->b:Z
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    const/4 v2, 0x0

    if-eqz v1, :cond_3

    monitor-exit v0

    goto :goto_4

    :cond_3
    :try_start_1
    sget-object v1, Lcom/meridian/shell/llm/LlamaNative;->a:Ljava/lang/Throwable;

    if-eqz v1, :cond_4

    sget-object p0, Lcom/meridian/shell/llm/LlamaNative;->a:Ljava/lang/Throwable;

    invoke-virtual {p0}, Ljava/lang/Throwable;->getMessage()Ljava/lang/String;

    move-result-object v2
    :try_end_1
    .catchall {:try_start_1 .. :try_end_1} :catchall_0

    monitor-exit v0

    goto :goto_4

    :catchall_0
    move-exception p0

    goto :goto_5

    :cond_4
    :try_start_2
    const-string v1, "meridian_llm"

    invoke-static {v1}, Ljava/lang/System;->loadLibrary(Ljava/lang/String;)V

    invoke-static {p0}, Lcom/meridian/shell/llm/LlamaNative;->nativeInit(Ljava/lang/String;)V

    const/4 p0, 0x1

    sput-boolean p0, Lcom/meridian/shell/llm/LlamaNative;->b:Z
    :try_end_2
    .catchall {:try_start_2 .. :try_end_2} :catchall_1

    monitor-exit v0

    goto :goto_4

    :catchall_1
    move-exception p0

    :try_start_3
    sput-object p0, Lcom/meridian/shell/llm/LlamaNative;->a:Ljava/lang/Throwable;

    invoke-virtual {p0}, Ljava/lang/Throwable;->getMessage()Ljava/lang/String;

    move-result-object v1

    if-nez v1, :cond_5

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    move-result-object p0

    invoke-virtual {p0}, Ljava/lang/Class;->getSimpleName()Ljava/lang/String;

    move-result-object p0

    :goto_2
    move-object v2, p0

    goto :goto_3

    :cond_5
    invoke-virtual {p0}, Ljava/lang/Throwable;->getMessage()Ljava/lang/String;

    move-result-object p0
    :try_end_3
    .catchall {:try_start_3 .. :try_end_3} :catchall_0

    goto :goto_2

    :goto_3
    monitor-exit v0

    :goto_4
    return-object v2

    :goto_5
    :try_start_4
    monitor-exit v0
    :try_end_4
    .catchall {:try_start_4 .. :try_end_4} :catchall_0

    throw p0
.end method


# virtual methods
.method public final b()V
    .locals 6

    iget-wide v0, p0, Lcom/meridian/shell/llm/a;->b:J

    const-wide/16 v2, 0x0

    cmp-long v4, v0, v2

    if-eqz v4, :cond_0

    invoke-static {v0, v1}, Lcom/meridian/shell/llm/LlamaNative;->nativeCancel(J)V

    :cond_0
    iget-object v0, p0, Lcom/meridian/shell/llm/a;->a:Ljava/lang/Object;

    monitor-enter v0

    :try_start_0
    iget-wide v4, p0, Lcom/meridian/shell/llm/a;->b:J

    cmp-long v1, v4, v2

    if-eqz v1, :cond_1

    iget-wide v4, p0, Lcom/meridian/shell/llm/a;->b:J

    invoke-static {v4, v5}, Lcom/meridian/shell/llm/LlamaNative;->nativeFree(J)V

    iput-wide v2, p0, Lcom/meridian/shell/llm/a;->b:J

    :cond_1
    const-string v1, ""

    iput-object v1, p0, Lcom/meridian/shell/llm/a;->c:Ljava/lang/String;

    iput-object v1, p0, Lcom/meridian/shell/llm/a;->d:Ljava/lang/String;

    iget-object v1, p0, Lcom/meridian/shell/llm/a;->e:Landroid/os/ParcelFileDescriptor;
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    if-eqz v1, :cond_2

    :try_start_1
    invoke-virtual {v1}, Landroid/os/ParcelFileDescriptor;->close()V
    :try_end_1
    .catch Ljava/lang/Exception; {:try_start_1 .. :try_end_1} :catch_0
    .catchall {:try_start_1 .. :try_end_1} :catchall_0

    :catch_0
    const/4 v1, 0x0

    :try_start_2
    iput-object v1, p0, Lcom/meridian/shell/llm/a;->e:Landroid/os/ParcelFileDescriptor;

    :cond_2
    monitor-exit v0

    return-void

    :catchall_0
    move-exception v1

    monitor-exit v0
    :try_end_2
    .catchall {:try_start_2 .. :try_end_2} :catchall_0

    throw v1
.end method
