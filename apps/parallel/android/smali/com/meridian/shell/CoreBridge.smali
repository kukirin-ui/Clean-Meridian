.class public abstract Lcom/meridian/shell/CoreBridge;
.super Ljava/lang/Object;
.source "SourceFile"


# static fields
.field public static volatile a:Landroid/content/Context;

.field public static volatile b:Landroid/os/IBinder;

.field public static volatile c:Z

.field public static volatile d:Ljava/util/concurrent/CountDownLatch;

.field public static final e:Lcom/meridian/shell/CoreConn;

.field public static volatile f:Ljava/lang/String;


# direct methods
.method static constructor <clinit>()V
    .locals 2

    new-instance v0, Ljava/util/concurrent/CountDownLatch;

    const/4 v1, 0x1

    invoke-direct {v0, v1}, Ljava/util/concurrent/CountDownLatch;-><init>(I)V

    sput-object v0, Lcom/meridian/shell/CoreBridge;->d:Ljava/util/concurrent/CountDownLatch;

    new-instance v0, Lcom/meridian/shell/CoreConn;

    invoke-direct {v0}, Lcom/meridian/shell/CoreConn;-><init>()V

    sput-object v0, Lcom/meridian/shell/CoreBridge;->e:Lcom/meridian/shell/CoreConn;

    return-void
.end method

.method public static declared-synchronized a()V
    .locals 6

    const-class v0, Lcom/meridian/shell/CoreBridge;

    monitor-enter v0

    :try_start_0
    sget-object v1, Lcom/meridian/shell/CoreBridge;->a:Landroid/content/Context;

    if-eqz v1, :cond_1

    sget-boolean v2, Lcom/meridian/shell/CoreBridge;->c:Z

    if-nez v2, :cond_1

    sget-object v2, Lcom/meridian/shell/CoreBridge;->a:Landroid/content/Context;
    :try_end_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    if-nez v2, :cond_0

    goto :goto_1

    :cond_0
    :try_start_1
    invoke-virtual {v2}, Landroid/content/Context;->getPackageManager()Landroid/content/pm/PackageManager;

    move-result-object v2

    const-string v3, "com.meridian.core"

    const/4 v4, 0x0

    invoke-virtual {v2, v3, v4}, Landroid/content/pm/PackageManager;->getPackageInfo(Ljava/lang/String;I)Landroid/content/pm/PackageInfo;
    :try_end_1
    .catch Ljava/lang/Exception; {:try_start_1 .. :try_end_1} :catch_2
    .catchall {:try_start_1 .. :try_end_1} :catchall_0

    :try_start_2
    new-instance v2, Landroid/content/Intent;

    const-string v3, "com.meridian.core.elevation.BIND"

    invoke-direct {v2, v3}, Landroid/content/Intent;-><init>(Ljava/lang/String;)V

    const-string v3, "com.meridian.core"

    invoke-virtual {v2, v3}, Landroid/content/Intent;->setPackage(Ljava/lang/String;)Landroid/content/Intent;

    move-result-object v2

    new-instance v3, Ljava/util/concurrent/CountDownLatch;

    const/4 v5, 0x1

    invoke-direct {v3, v5}, Ljava/util/concurrent/CountDownLatch;-><init>(I)V

    sput-object v3, Lcom/meridian/shell/CoreBridge;->d:Ljava/util/concurrent/CountDownLatch;

    sget-object v3, Lcom/meridian/shell/CoreBridge;->e:Lcom/meridian/shell/CoreConn;

    invoke-virtual {v1, v2, v3, v5}, Landroid/content/Context;->bindService(Landroid/content/Intent;Landroid/content/ServiceConnection;I)Z

    move-result v1

    sput-boolean v1, Lcom/meridian/shell/CoreBridge;->c:Z
    :try_end_2
    .catch Ljava/lang/SecurityException; {:try_start_2 .. :try_end_2} :catch_1
    .catch Ljava/lang/Exception; {:try_start_2 .. :try_end_2} :catch_0
    .catchall {:try_start_2 .. :try_end_2} :catchall_0

    goto :goto_0

    :catchall_0
    move-exception v1

    goto :goto_2

    :catch_0
    :try_start_3
    sput-boolean v4, Lcom/meridian/shell/CoreBridge;->c:Z

    goto :goto_0

    :catch_1
    sput-boolean v4, Lcom/meridian/shell/CoreBridge;->c:Z
    :try_end_3
    .catchall {:try_start_3 .. :try_end_3} :catchall_0

    :goto_0
    monitor-exit v0

    return-void

    :catch_2
    :cond_1
    :goto_1
    monitor-exit v0

    return-void

    :goto_2
    :try_start_4
    monitor-exit v0
    :try_end_4
    .catchall {:try_start_4 .. :try_end_4} :catchall_0

    throw v1
.end method

.method public static b()Landroid/os/IBinder;
    .locals 5

    sget-object v0, Lcom/meridian/shell/CoreBridge;->b:Landroid/os/IBinder;

    if-eqz v0, :cond_0

    invoke-interface {v0}, Landroid/os/IBinder;->isBinderAlive()Z

    move-result v1

    if-eqz v1, :cond_0

    return-object v0

    :cond_0
    invoke-static {}, Lcom/meridian/shell/CoreBridge;->a()V

    invoke-static {}, Landroid/os/Looper;->myLooper()Landroid/os/Looper;

    move-result-object v0

    invoke-static {}, Landroid/os/Looper;->getMainLooper()Landroid/os/Looper;

    move-result-object v1

    const/4 v2, 0x0

    if-ne v0, v1, :cond_1

    return-object v2

    :cond_1
    :try_start_0
    sget-object v0, Lcom/meridian/shell/CoreBridge;->d:Ljava/util/concurrent/CountDownLatch;

    sget-object v1, Ljava/util/concurrent/TimeUnit;->MILLISECONDS:Ljava/util/concurrent/TimeUnit;

    const-wide/16 v3, 0xbb8

    invoke-virtual {v0, v3, v4, v1}, Ljava/util/concurrent/CountDownLatch;->await(JLjava/util/concurrent/TimeUnit;)Z
    :try_end_0
    .catch Ljava/lang/InterruptedException; {:try_start_0 .. :try_end_0} :catch_0

    :catch_0
    sget-object v0, Lcom/meridian/shell/CoreBridge;->b:Landroid/os/IBinder;

    if-eqz v0, :cond_2

    invoke-interface {v0}, Landroid/os/IBinder;->isBinderAlive()Z

    move-result v1

    if-eqz v1, :cond_2

    move-object v2, v0

    :cond_2
    return-object v2
.end method

.method public static c(ILjava/lang/String;)Lcom/meridian/shell/CoreRes;
    .locals 6

    const-string v0, ""

    invoke-static {}, Lcom/meridian/shell/CoreBridge;->d()I

    move-result v1

    const/4 v2, 0x1

    const/4 v3, 0x0

    if-eq v1, v2, :cond_0

    return-object v3

    :cond_0
    invoke-static {}, Lcom/meridian/shell/CoreBridge;->b()Landroid/os/IBinder;

    move-result-object v1

    if-nez v1, :cond_1

    return-object v3

    :cond_1
    invoke-static {}, Landroid/os/Parcel;->obtain()Landroid/os/Parcel;

    move-result-object v2

    invoke-static {}, Landroid/os/Parcel;->obtain()Landroid/os/Parcel;

    move-result-object v4

    :try_start_0
    const-string v5, "com.meridian.core.elevation.IElevationService"

    invoke-virtual {v2, v5}, Landroid/os/Parcel;->writeInterfaceToken(Ljava/lang/String;)V

    invoke-virtual {v2, p1}, Landroid/os/Parcel;->writeString(Ljava/lang/String;)V

    const/4 p1, 0x0

    invoke-interface {v1, p0, v2, v4, p1}, Landroid/os/IBinder;->transact(ILandroid/os/Parcel;Landroid/os/Parcel;I)Z

    invoke-virtual {v4}, Landroid/os/Parcel;->readException()V

    invoke-virtual {v4}, Landroid/os/Parcel;->readInt()I

    move-result p0
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    if-nez p0, :cond_2

    :catch_0
    invoke-virtual {v2}, Landroid/os/Parcel;->recycle()V

    invoke-virtual {v4}, Landroid/os/Parcel;->recycle()V

    return-object v3

    :cond_2
    :try_start_1
    new-instance p0, Lcom/meridian/shell/CoreRes;

    invoke-direct {p0}, Lcom/meridian/shell/CoreRes;-><init>()V

    iput-object v0, p0, Lcom/meridian/shell/CoreRes;->b:Ljava/lang/String;

    iput-object v0, p0, Lcom/meridian/shell/CoreRes;->c:Ljava/lang/String;

    invoke-virtual {v4}, Landroid/os/Parcel;->readInt()I

    move-result p1

    iput p1, p0, Lcom/meridian/shell/CoreRes;->a:I

    invoke-virtual {v4}, Landroid/os/Parcel;->readString()Ljava/lang/String;

    move-result-object p1

    invoke-virtual {v4}, Landroid/os/Parcel;->readString()Ljava/lang/String;

    move-result-object v1

    if-nez p1, :cond_3

    move-object p1, v0

    :cond_3
    iput-object p1, p0, Lcom/meridian/shell/CoreRes;->b:Ljava/lang/String;

    if-nez v1, :cond_4

    goto :goto_0

    :cond_4
    move-object v0, v1

    :goto_0
    iput-object v0, p0, Lcom/meridian/shell/CoreRes;->c:Ljava/lang/String;
    :try_end_1
    .catch Ljava/lang/Exception; {:try_start_1 .. :try_end_1} :catch_0
    .catchall {:try_start_1 .. :try_end_1} :catchall_0

    invoke-virtual {v2}, Landroid/os/Parcel;->recycle()V

    invoke-virtual {v4}, Landroid/os/Parcel;->recycle()V

    return-object p0

    :catchall_0
    move-exception p0

    invoke-virtual {v2}, Landroid/os/Parcel;->recycle()V

    invoke-virtual {v4}, Landroid/os/Parcel;->recycle()V

    throw p0
.end method

.method public static d()I
    .locals 6

    invoke-static {}, Lcom/meridian/shell/CoreBridge;->b()Landroid/os/IBinder;

    move-result-object v0

    const/4 v1, -0x1

    if-nez v0, :cond_0

    const-string v0, "no binder: Core not installed, not running, or bind refused"

    sput-object v0, Lcom/meridian/shell/CoreBridge;->f:Ljava/lang/String;

    return v1

    :cond_0
    const/4 v0, 0x0

    sput-object v0, Lcom/meridian/shell/CoreBridge;->f:Ljava/lang/String;

    invoke-static {}, Lcom/meridian/shell/CoreBridge;->b()Landroid/os/IBinder;

    move-result-object v0

    invoke-static {}, Landroid/os/Parcel;->obtain()Landroid/os/Parcel;

    move-result-object v2

    invoke-static {}, Landroid/os/Parcel;->obtain()Landroid/os/Parcel;

    move-result-object v3

    :try_start_0
    const-string v4, "com.meridian.core.elevation.IElevationService"

    invoke-virtual {v2, v4}, Landroid/os/Parcel;->writeInterfaceToken(Ljava/lang/String;)V

    const/4 v4, 0x1

    const/4 v5, 0x0

    invoke-interface {v0, v4, v2, v3, v5}, Landroid/os/IBinder;->transact(ILandroid/os/Parcel;Landroid/os/Parcel;I)Z

    invoke-virtual {v3}, Landroid/os/Parcel;->readException()V

    invoke-virtual {v3}, Landroid/os/Parcel;->readInt()I

    move-result v0
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0
    .catchall {:try_start_0 .. :try_end_0} :catchall_0

    invoke-virtual {v2}, Landroid/os/Parcel;->recycle()V

    invoke-virtual {v3}, Landroid/os/Parcel;->recycle()V

    return v0

    :catchall_0
    move-exception v0

    invoke-virtual {v2}, Landroid/os/Parcel;->recycle()V

    invoke-virtual {v3}, Landroid/os/Parcel;->recycle()V

    throw v0

    :catch_0
    move-exception v0

    invoke-virtual {v0}, Ljava/lang/Throwable;->toString()Ljava/lang/String;

    move-result-object v0

    sput-object v0, Lcom/meridian/shell/CoreBridge;->f:Ljava/lang/String;

    invoke-virtual {v2}, Landroid/os/Parcel;->recycle()V

    invoke-virtual {v3}, Landroid/os/Parcel;->recycle()V

    return v1
.end method
