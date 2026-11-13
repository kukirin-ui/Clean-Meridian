.class public final Lcom/meridian/shell/B;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Ljava/lang/Runnable;


# instance fields
.field public final synthetic a:I

.field public final synthetic b:Lcom/meridian/shell/MainActivity;


# direct methods
.method public constructor <init>(Lcom/meridian/shell/MainActivity;I)V
    .locals 0

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/meridian/shell/B;->b:Lcom/meridian/shell/MainActivity;

    iput p2, p0, Lcom/meridian/shell/B;->a:I

    return-void
.end method


# virtual methods
.method public final run()V
    .locals 3

    iget v0, p0, Lcom/meridian/shell/B;->a:I

    sget v1, Lcom/meridian/shell/MainActivity;->S:I

    if-ne v0, v1, :cond_0

    const-string v0, "checking"

    sget-object v1, Lcom/meridian/shell/MainActivity;->Q:Ljava/lang/String;

    invoke-virtual {v0, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-eqz v0, :cond_0

    iget-object v0, p0, Lcom/meridian/shell/B;->b:Lcom/meridian/shell/MainActivity;

    const-string v1, "timeout"

    const-string v2, ""

    invoke-virtual {v0, v1, v2}, Lcom/meridian/shell/MainActivity;->N(Ljava/lang/String;Ljava/lang/String;)V

    :cond_0
    return-void
.end method
