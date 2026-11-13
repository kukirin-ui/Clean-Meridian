.class public final synthetic Lcom/meridian/shell/agent/d;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Ljava/lang/Runnable;


# instance fields
.field public final synthetic a:Landroid/app/Activity;

.field public final synthetic b:Ljava/lang/String;

.field public final synthetic c:Ljava/lang/String;

.field public final synthetic d:Ljava/util/concurrent/atomic/AtomicBoolean;

.field public final synthetic e:Ljava/util/concurrent/CountDownLatch;


# direct methods
.method public synthetic constructor <init>(Landroid/app/Activity;Ljava/lang/String;Ljava/lang/String;Ljava/util/concurrent/atomic/AtomicBoolean;Ljava/util/concurrent/CountDownLatch;)V
    .locals 0

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/meridian/shell/agent/d;->a:Landroid/app/Activity;

    iput-object p2, p0, Lcom/meridian/shell/agent/d;->b:Ljava/lang/String;

    iput-object p3, p0, Lcom/meridian/shell/agent/d;->c:Ljava/lang/String;

    iput-object p4, p0, Lcom/meridian/shell/agent/d;->d:Ljava/util/concurrent/atomic/AtomicBoolean;

    iput-object p5, p0, Lcom/meridian/shell/agent/d;->e:Ljava/util/concurrent/CountDownLatch;

    return-void
.end method


# virtual methods
.method public final run()V
    .locals 5

    iget-object v0, p0, Lcom/meridian/shell/agent/d;->d:Ljava/util/concurrent/atomic/AtomicBoolean;

    iget-object v1, p0, Lcom/meridian/shell/agent/d;->e:Ljava/util/concurrent/CountDownLatch;

    iget-object v2, p0, Lcom/meridian/shell/agent/d;->b:Ljava/lang/String;

    iget-object v3, p0, Lcom/meridian/shell/agent/d;->c:Ljava/lang/String;

    iget-object v4, p0, Lcom/meridian/shell/agent/d;->a:Landroid/app/Activity;

    invoke-static {v4, v2, v3, v0, v1}, Lcom/meridian/shell/agent/FamilyTools;->d(Landroid/app/Activity;Ljava/lang/String;Ljava/lang/String;Ljava/util/concurrent/atomic/AtomicBoolean;Ljava/util/concurrent/CountDownLatch;)V

    return-void
.end method
