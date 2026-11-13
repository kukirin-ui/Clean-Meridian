.class public final Lcom/meridian/shell/y;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Ljava/lang/Runnable;


# instance fields
.field public final synthetic a:Lcom/meridian/shell/MainActivity$Deck;


# direct methods
.method public constructor <init>(Lcom/meridian/shell/MainActivity$Deck;)V
    .locals 0

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/meridian/shell/y;->a:Lcom/meridian/shell/MainActivity$Deck;

    return-void
.end method


# virtual methods
.method public final run()V
    .locals 3

    iget-object v0, p0, Lcom/meridian/shell/y;->a:Lcom/meridian/shell/MainActivity$Deck;

    iget-object v0, v0, Lcom/meridian/shell/MainActivity$Deck;->this$0:Lcom/meridian/shell/MainActivity;

    const/4 v1, 0x0

    iput-boolean v1, v0, Lcom/meridian/shell/MainActivity;->k:Z

    iput-boolean v1, v0, Lcom/meridian/shell/MainActivity;->n:Z

    iget v2, v0, Lcom/meridian/shell/MainActivity;->o:I

    add-int/lit8 v2, v2, 0x1

    iput v2, v0, Lcom/meridian/shell/MainActivity;->o:I

    iput-boolean v1, v0, Lcom/meridian/shell/MainActivity;->l:Z

    iget-object v0, v0, Lcom/meridian/shell/MainActivity;->e:Landroid/speech/SpeechRecognizer;

    if-nez v0, :cond_0

    goto :goto_0

    :cond_0
    :try_start_0
    invoke-virtual {v0}, Landroid/speech/SpeechRecognizer;->cancel()V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    :catch_0
    :goto_0
    return-void
.end method
