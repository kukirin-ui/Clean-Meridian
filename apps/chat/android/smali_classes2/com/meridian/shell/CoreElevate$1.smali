.class Lcom/meridian/shell/CoreElevate$1;
.super Ljava/lang/Object;
.source "CoreElevate.java"

# interfaces
.implements Landroid/content/ServiceConnection;


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Lcom/meridian/shell/CoreElevate;->bind()V
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x0
    name = null
.end annotation


# instance fields
.field final synthetic this$0:Lcom/meridian/shell/CoreElevate;


# direct methods
.method constructor <init>(Lcom/meridian/shell/CoreElevate;)V
    .locals 0

    .prologue
    .line 34
    iput-object p1, p0, Lcom/meridian/shell/CoreElevate$1;->this$0:Lcom/meridian/shell/CoreElevate;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public onServiceConnected(Landroid/content/ComponentName;Landroid/os/IBinder;)V
    .locals 1

    .prologue
    .line 35
    iget-object v0, p0, Lcom/meridian/shell/CoreElevate$1;->this$0:Lcom/meridian/shell/CoreElevate;

    iput-object p2, v0, Lcom/meridian/shell/CoreElevate;->binder:Landroid/os/IBinder;

    return-void
.end method

.method public onServiceDisconnected(Landroid/content/ComponentName;)V
    .locals 2

    .prologue
    .line 36
    iget-object v0, p0, Lcom/meridian/shell/CoreElevate$1;->this$0:Lcom/meridian/shell/CoreElevate;

    const/4 v1, 0x0

    iput-object v1, v0, Lcom/meridian/shell/CoreElevate;->binder:Landroid/os/IBinder;

    iget-object v0, p0, Lcom/meridian/shell/CoreElevate$1;->this$0:Lcom/meridian/shell/CoreElevate;

    const/4 v1, 0x0

    iput-boolean v1, v0, Lcom/meridian/shell/CoreElevate;->bound:Z

    return-void
.end method
