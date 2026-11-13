.class public final synthetic Lcom/meridian/nullcloud/i;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Ljava/lang/Runnable;


# instance fields
.field public final synthetic a:Lcom/meridian/nullcloud/MainActivity;

.field public final synthetic b:Ljava/lang/String;

.field public final synthetic c:Ljava/lang/String;

.field public final synthetic d:Ljava/lang/String;

.field public final synthetic e:Ljava/lang/String;


# direct methods
.method public synthetic constructor <init>(Lcom/meridian/nullcloud/MainActivity;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
    .locals 0

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/meridian/nullcloud/i;->a:Lcom/meridian/nullcloud/MainActivity;

    iput-object p2, p0, Lcom/meridian/nullcloud/i;->b:Ljava/lang/String;

    iput-object p3, p0, Lcom/meridian/nullcloud/i;->c:Ljava/lang/String;

    iput-object p4, p0, Lcom/meridian/nullcloud/i;->d:Ljava/lang/String;

    iput-object p5, p0, Lcom/meridian/nullcloud/i;->e:Ljava/lang/String;

    return-void
.end method


# virtual methods
.method public final run()V
    .locals 6

    sget v0, Lcom/meridian/nullcloud/MainActivity;->g:I

    iget-object v0, p0, Lcom/meridian/nullcloud/i;->a:Lcom/meridian/nullcloud/MainActivity;

    invoke-virtual {v0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    new-instance v1, Lcom/meridian/nullcloud/j;

    iget-object v2, p0, Lcom/meridian/nullcloud/i;->e:Ljava/lang/String;

    invoke-direct {v1, v0, v2}, Lcom/meridian/nullcloud/j;-><init>(Lcom/meridian/nullcloud/MainActivity;Ljava/lang/String;)V

    iget-object v3, p0, Lcom/meridian/nullcloud/i;->b:Ljava/lang/String;

    iget-object v4, p0, Lcom/meridian/nullcloud/i;->c:Ljava/lang/String;

    iget-object v5, p0, Lcom/meridian/nullcloud/i;->d:Ljava/lang/String;

    invoke-static {v0, v3, v4, v5, v1}, Lcom/meridian/nullcloud/p;->a(Landroid/content/Context;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Lcom/meridian/nullcloud/o;)I

    move-result v1

    invoke-static {v2}, Lcom/meridian/nullcloud/MainActivity;->e(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v2

    invoke-static {v1}, Ljava/lang/String;->valueOf(I)Ljava/lang/String;

    move-result-object v1

    filled-new-array {v2, v1}, [Ljava/lang/String;

    move-result-object v1

    const-string v2, "ncDone"

    invoke-virtual {v0, v2, v1}, Lcom/meridian/nullcloud/MainActivity;->d(Ljava/lang/String;[Ljava/lang/String;)V

    return-void
.end method
