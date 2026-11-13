.class public final Lcom/meridian/shell/CoreConn;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Landroid/content/ServiceConnection;


# direct methods
.method public constructor <init>()V
    .locals 0

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final onBindingDied(Landroid/content/ComponentName;)V
    .locals 1

    const/4 p1, 0x0

    sput-object p1, Lcom/meridian/shell/CoreBridge;->b:Landroid/os/IBinder;

    const/4 p1, 0x0

    sput-boolean p1, Lcom/meridian/shell/CoreBridge;->c:Z

    new-instance p1, Ljava/util/concurrent/CountDownLatch;

    const/4 v0, 0x1

    invoke-direct {p1, v0}, Ljava/util/concurrent/CountDownLatch;-><init>(I)V

    sput-object p1, Lcom/meridian/shell/CoreBridge;->d:Ljava/util/concurrent/CountDownLatch;

    return-void
.end method

.method public final onNullBinding(Landroid/content/ComponentName;)V
    .locals 0

    const/4 p1, 0x0

    sput-object p1, Lcom/meridian/shell/CoreBridge;->b:Landroid/os/IBinder;

    sget-object p1, Lcom/meridian/shell/CoreBridge;->d:Ljava/util/concurrent/CountDownLatch;

    invoke-virtual {p1}, Ljava/util/concurrent/CountDownLatch;->countDown()V

    return-void
.end method

.method public final onServiceConnected(Landroid/content/ComponentName;Landroid/os/IBinder;)V
    .locals 0

    sput-object p2, Lcom/meridian/shell/CoreBridge;->b:Landroid/os/IBinder;

    sget-object p1, Lcom/meridian/shell/CoreBridge;->d:Ljava/util/concurrent/CountDownLatch;

    invoke-virtual {p1}, Ljava/util/concurrent/CountDownLatch;->countDown()V

    return-void
.end method

.method public final onServiceDisconnected(Landroid/content/ComponentName;)V
    .locals 1

    const/4 p1, 0x0

    sput-object p1, Lcom/meridian/shell/CoreBridge;->b:Landroid/os/IBinder;

    new-instance p1, Ljava/util/concurrent/CountDownLatch;

    const/4 v0, 0x1

    invoke-direct {p1, v0}, Ljava/util/concurrent/CountDownLatch;-><init>(I)V

    sput-object p1, Lcom/meridian/shell/CoreBridge;->d:Ljava/util/concurrent/CountDownLatch;

    return-void
.end method
