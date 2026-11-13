.class public final Lcom/meridian/shell/S;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Ljava/lang/Runnable;


# instance fields
.field public final synthetic a:Ljava/lang/String;

.field public final synthetic b:Ljava/lang/String;

.field public final synthetic c:Ljava/lang/String;

.field public final synthetic d:Ljava/lang/String;

.field public final synthetic e:Ljava/lang/String;

.field public final synthetic f:Lcom/meridian/shell/MainActivity$Deck;


# direct methods
.method public constructor <init>(Lcom/meridian/shell/MainActivity$Deck;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
    .locals 0

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/meridian/shell/S;->f:Lcom/meridian/shell/MainActivity$Deck;

    iput-object p2, p0, Lcom/meridian/shell/S;->a:Ljava/lang/String;

    iput-object p3, p0, Lcom/meridian/shell/S;->b:Ljava/lang/String;

    iput-object p4, p0, Lcom/meridian/shell/S;->c:Ljava/lang/String;

    iput-object p5, p0, Lcom/meridian/shell/S;->d:Ljava/lang/String;

    iput-object p6, p0, Lcom/meridian/shell/S;->e:Ljava/lang/String;

    return-void
.end method


# virtual methods
.method public final run()V
    .locals 5

    iget-object v0, p0, Lcom/meridian/shell/S;->a:Ljava/lang/String;

    iget-object v1, p0, Lcom/meridian/shell/S;->b:Ljava/lang/String;

    iget-object v2, p0, Lcom/meridian/shell/S;->f:Lcom/meridian/shell/MainActivity$Deck;

    iget-object v3, p0, Lcom/meridian/shell/S;->c:Ljava/lang/String;

    iget-object v4, p0, Lcom/meridian/shell/S;->d:Ljava/lang/String;

    invoke-virtual {v2, v0, v1, v3, v4}, Lcom/meridian/shell/MainActivity$Deck;->askNet(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    iget-object v1, v2, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    new-instance v2, Lcom/meridian/shell/Q;

    invoke-direct {v2, p0, v0}, Lcom/meridian/shell/Q;-><init>(Lcom/meridian/shell/S;Ljava/lang/String;)V

    invoke-virtual {v1, v2}, Landroid/app/Activity;->runOnUiThread(Ljava/lang/Runnable;)V

    return-void
.end method
