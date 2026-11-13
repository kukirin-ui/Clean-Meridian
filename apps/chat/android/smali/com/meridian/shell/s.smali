.class public final Lcom/meridian/shell/s;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Ljava/lang/Runnable;


# instance fields
.field public final synthetic a:I


# direct methods
.method public constructor <init>(I)V
    .locals 0

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput p1, p0, Lcom/meridian/shell/s;->a:I

    return-void
.end method


# virtual methods
.method public final run()V
    .locals 3

    sget-object v0, Lcom/meridian/shell/MainActivity;->C:Ljava/lang/Object;

    monitor-enter v0

    :try_start_0
    iget v1, p0, Lcom/meridian/shell/s;->a:I

    sget v2, Lcom/meridian/shell/MainActivity;->E:I

    if-ne v1, v2, :cond_1

    sget-boolean v1, Lcom/meridian/shell/MainActivity;->G:Z

    if-nez v1, :cond_1

    sget-boolean v1, Lcom/meridian/shell/MainActivity;->K:Z

    if-eqz v1, :cond_0

    goto :goto_0

    :cond_0
    const-string v1, "Termux blocked Parallel: the command never started. Tap Fix Termux connection, then run this again."

    sput-object v1, Lcom/meridian/shell/MainActivity;->D:Ljava/lang/String;

    const/4 v1, 0x1

    sput v1, Lcom/meridian/shell/MainActivity;->F:I

    sput-boolean v1, Lcom/meridian/shell/MainActivity;->G:Z

    sget v2, Lcom/meridian/shell/MainActivity;->E:I

    add-int/2addr v2, v1

    sput v2, Lcom/meridian/shell/MainActivity;->E:I

    invoke-virtual {v0}, Ljava/lang/Object;->notifyAll()V

    monitor-exit v0
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    const-string v0, "timeout"

    const-string v1, ""

    invoke-static {v0, v1}, Lcom/meridian/shell/MainActivity;->B(Ljava/lang/String;Ljava/lang/String;)V

    return-void

    :catchall_0
    move-exception v1

    goto :goto_1

    :cond_1
    :goto_0
    :try_start_1
    monitor-exit v0

    return-void

    :goto_1
    monitor-exit v0
    :try_end_1
    .catchall {:try_start_1 .. :try_end_1} :catchall_0

    throw v1
.end method
